<template>
  <div class="notice-container">
    <!-- 页面头部 -->
    <div class="notice-header">
      <h2 class="page-title">公告管理</h2>
      <div class="header-actions">
        <el-button type="primary" @click="openCreateDialog">
          <el-icon><Plus /></el-icon>
          发布公告
        </el-button>
        <el-button @click="refreshList">
          <el-icon><Refresh /></el-icon>
          刷新
        </el-button>
      </div>
    </div>

    <!-- 筛选条件 -->
    <el-card class="filter-card">
      <el-form :model="filters" inline>
        <el-form-item label="紧急程度">
          <el-select v-model="filters.statusId" placeholder="请选择" clearable>
            <el-option label="一般" :value="1" />
            <el-option label="重要" :value="2" />
            <el-option label="紧急" :value="3" />
          </el-select>
        </el-form-item>
        <el-form-item label="置顶状态">
          <el-select v-model="filters.isTop" placeholder="请选择" clearable>
            <el-option label="全部" :value="undefined" />
            <el-option label="置顶" :value="1" />
            <el-option label="非置顶" :value="0" />
          </el-select>
        </el-form-item>
        <el-form-item label="搜索">
          <el-input
            v-model="filters.keyword"
            placeholder="搜索标题或内容"
            clearable
            @keyup.enter="handleSearch"
          >
            <template #append>
              <el-button @click="handleSearch">
                <el-icon><Search /></el-icon>
              </el-button>
            </template>
          </el-input>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 公告列表 -->
    <el-card class="notice-list-card">
      <el-table
        :data="noticeList"
        v-loading="loading"
        stripe
        style="width: 100%"
      >
        <el-table-column prop="title" label="标题" min-width="200">
          <template #default="{ row }">
            <div class="notice-title">
              <el-tag v-if="row.isTop" type="danger" size="small" effect="dark"
                >置顶</el-tag
              >
              <span class="title-text">{{ row.title }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="statusId" label="紧急程度" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.statusId)" size="small">
              {{ getStatusText(row.statusId) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="noticeTime" label="发布时间" width="180">
          <template #default="{ row }">
            {{ formatDate(row.noticeTime) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link @click="viewNotice(row)"
              >查看</el-button
            >
            <el-button type="success" link @click="editNotice(row)"
              >编辑</el-button
            >
            <el-button type="danger" link @click="deleteNotice(row)"
              >删除</el-button
            >
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-container">
        <el-pagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.limit"
          :page-sizes="[10, 20, 50, 100]"
          :total="pagination.total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>

    <!-- 公告详情对话框 -->
    <el-dialog
      v-model="detailDialogVisible"
      :title="currentNotice?.title"
      width="600px"
      destroy-on-close
    >
      <div v-if="currentNotice" class="notice-detail">
        <div class="notice-meta">
          <el-tag :type="getStatusType(currentNotice.statusId)" size="small">
            {{ getStatusText(currentNotice.statusId) }}
          </el-tag>
          <span class="publish-time">
            发布时间：{{ formatDate(currentNotice.noticeTime) }}
          </span>
        </div>
        <div class="notice-content" v-html="currentNotice.content"></div>
      </div>
    </el-dialog>

    <!-- 公告编辑对话框 -->
    <el-dialog
      v-model="editDialogVisible"
      :title="isEditing ? '编辑公告' : '发布公告'"
      width="600px"
      destroy-on-close
    >
      <el-form
        :model="noticeForm"
        :rules="rules"
        ref="noticeFormRef"
        label-width="80px"
      >
        <el-form-item label="标题" prop="title">
          <el-input v-model="noticeForm.title" placeholder="请输入公告标题" />
        </el-form-item>
        <el-form-item label="紧急程度" prop="statusId">
          <el-select v-model="noticeForm.statusId" placeholder="请选择紧急程度">
            <el-option label="一般" :value="1" />
            <el-option label="重要" :value="2" />
            <el-option label="紧急" :value="3" />
          </el-select>
        </el-form-item>
        <el-form-item label="置顶" prop="isTop">
          <el-switch
            v-model="noticeForm.isTop"
            :active-value="1"
            :inactive-value="0"
          />
        </el-form-item>
        <el-form-item label="内容" prop="content">
          <el-input
            v-model="noticeForm.content"
            type="textarea"
            :rows="8"
            placeholder="请输入公告内容"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="editDialogVisible = false">取消</el-button>
        <el-button
          type="primary"
          @click="submitNotice"
          :loading="submitLoading"
        >
          {{ isEditing ? '更新' : '发布' }}
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, watch } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { Plus, Refresh, Search } from '@element-plus/icons-vue';
import {
  getNoticeList,
  createNotice,
  updateNotice,
  deleteNotice,
  searchNotice,
  getNoticeDetail,
} from '@/api/modules/notice';

// 响应式数据
const loading = ref(false);
const submitLoading = ref(false);
const detailDialogVisible = ref(false);
const editDialogVisible = ref(false);
const isEditing = ref(false);
const noticeList = ref<any[]>([]);
const currentNotice = ref<any>(null);

// 表单引用
const noticeFormRef = ref();

// 筛选条件
const filters = reactive({
  statusId: undefined,
  isTop: undefined,
  keyword: '',
});

// 分页
const pagination = reactive({
  page: 1,
  limit: 10,
  total: 0,
});

// 公告表单
const noticeForm = reactive({
  title: '',
  content: '',
  statusId: 1,
  isTop: 0,
});

// 表单验证规则
const rules = {
  title: [{ required: true, message: '请输入公告标题', trigger: 'blur' }],
  content: [{ required: true, message: '请输入公告内容', trigger: 'blur' }],
  statusId: [{ required: true, message: '请选择紧急程度', trigger: 'change' }],
};

// 获取状态文本
const getStatusText = (statusId: number) => {
  const statusMap: Record<number, string> = {
    1: '一般',
    2: '重要',
    3: '紧急',
  };
  return statusMap[statusId] || '未知';
};

// 获取状态样式
const getStatusType = (statusId: number) => {
  const typeMap: Record<number, string> = {
    1: 'info',
    2: 'warning',
    3: 'danger',
  };
  return typeMap[statusId] || 'info';
};

// 格式化日期
const formatDate = (dateString: string) => {
  if (!dateString) return '-';
  return new Date(dateString).toLocaleString('zh-CN');
};

// 加载公告列表
const loadNoticeList = async () => {
  loading.value = true;
  try {
    const params = {
      page: pagination.page,
      limit: pagination.limit,
      statusId: filters.statusId,
      isTop: filters.isTop,
    };

    const response = await getNoticeList(params);
    noticeList.value = response.data?.[0] || [];
    pagination.total = response.data?.[1] || 0;
  } catch (error: any) {
    ElMessage.error(error.message || '获取公告列表失败');
  } finally {
    loading.value = false;
  }
};

// 搜索公告
const handleSearch = async () => {
  if (!filters.keyword.trim()) {
    loadNoticeList();
    return;
  }

  loading.value = true;
  try {
    const params = {
      page: pagination.page,
      limit: pagination.limit,
    };

    const response = await searchNotice(filters.keyword, params);
    noticeList.value = response.data?.[0] || [];
    pagination.total = response.data?.[1] || 0;
  } catch (error: any) {
    ElMessage.error(error.message || '搜索公告失败');
  } finally {
    loading.value = false;
  }
};

// 刷新列表
const refreshList = () => {
  pagination.page = 1;
  loadNoticeList();
};

// 查看公告详情
const viewNotice = async (notice: any) => {
  try {
    const response = await getNoticeDetail(notice.id);
    currentNotice.value = response.data;
    detailDialogVisible.value = true;
  } catch (error: any) {
    ElMessage.error(error.message || '获取公告详情失败');
  }
};

// 打开创建对话框
const openCreateDialog = () => {
  isEditing.value = false;
  Object.assign(noticeForm, {
    title: '',
    content: '',
    statusId: 1,
    isTop: 0,
  });
  editDialogVisible.value = true;
};

// 编辑公告
const editNotice = async (notice: any) => {
  try {
    const response = await getNoticeDetail(notice.id);
    const detail = response.data;
    isEditing.value = true;
    Object.assign(noticeForm, {
      title: detail.title,
      content: detail.content,
      statusId: detail.statusId,
      isTop: detail.isTop,
    });
    currentNotice.value = detail;
    editDialogVisible.value = true;
  } catch (error: any) {
    ElMessage.error(error.message || '获取公告详情失败');
  }
};

// 删除公告
const deleteNoticeConfirm = async (notice: any) => {
  try {
    await ElMessageBox.confirm(`确定要删除公告"${notice.title}"吗？`, '提示', {
      type: 'warning',
    });

    await deleteNotice(notice.id);
    ElMessage.success('删除成功');
    loadNoticeList();
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error(error.message || '删除失败');
    }
  }
};

// 提交公告
const submitNotice = async () => {
  if (!noticeFormRef.value) return;

  await noticeFormRef.value.validate(async (valid: boolean) => {
    if (valid) {
      submitLoading.value = true;
      try {
        if (isEditing.value && currentNotice.value) {
          await updateNotice(currentNotice.value.id, noticeForm);
          ElMessage.success('更新成功');
        } else {
          await createNotice(noticeForm);
          ElMessage.success('发布成功');
        }
        editDialogVisible.value = false;
        loadNoticeList();
      } catch (error: any) {
        ElMessage.error(error.message || '操作失败');
      } finally {
        submitLoading.value = false;
      }
    }
  });
};

// 分页处理
const handleSizeChange = (val: number) => {
  pagination.limit = val;
  pagination.page = 1;
  loadNoticeList();
};

const handleCurrentChange = (val: number) => {
  pagination.page = val;
  loadNoticeList();
};

// 监听筛选条件变化
watch([() => filters.statusId, () => filters.isTop], () => {
  pagination.page = 1;
  if (filters.keyword) {
    handleSearch();
  } else {
    loadNoticeList();
  }
});

// 组件挂载
onMounted(() => {
  loadNoticeList();
});
</script>

<style scoped lang="scss">
.notice-container {
  padding: 20px;
}

.notice-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;

  .page-title {
    margin: 0;
    font-size: 24px;
    font-weight: 600;
  }
}

.filter-card {
  margin-bottom: 20px;

  :deep(.el-card__body) {
    padding: 15px;
  }
}

.notice-list-card {
  :deep(.el-card__body) {
    padding: 0;
  }
}

.notice-title {
  display: flex;
  align-items: center;
  gap: 8px;

  .title-text {
    flex: 1;
  }
}

.pagination-container {
  display: flex;
  justify-content: flex-end;
  padding: 20px;
  border-top: 1px solid var(--el-border-color-light);
}

.notice-detail {
  .notice-meta {
    display: flex;
    align-items: center;
    gap: 15px;
    margin-bottom: 20px;
    padding-bottom: 15px;
    border-bottom: 1px solid var(--el-border-color-light);

    .publish-time {
      color: var(--el-text-color-secondary);
      font-size: 14px;
    }
  }

  .notice-content {
    line-height: 1.8;
    white-space: pre-wrap;
  }
}
</style>
