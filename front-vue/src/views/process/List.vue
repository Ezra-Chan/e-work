<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import {
  Plus,
  Edit,
  Delete,
  Document,
  Refresh,
  Search,
} from '@element-plus/icons-vue';
import {
  processApi,
  ProcessApplicationType,
  ProcessApplicationStatus,
} from '@/api/modules/process';
import type {
  ProcessApplication,
  QueryProcessApplicationDto,
} from '@/api/modules/process';

// 页面数据
const loading = ref(false);
const applications = ref<ProcessApplication[]>([]);
const total = ref(0);
const currentPage = ref(1);
const pageSize = ref(10);

// 查询条件
const queryForm = reactive<QueryProcessApplicationDto>({
  type: undefined,
  status: undefined,
  title: '',
  startTime: '',
  endTime: '',
});

// 申请类型选项
const typeOptions = [
  { label: '费用报销', value: ProcessApplicationType.EXPENSE },
  { label: '加班申请', value: ProcessApplicationType.OVERTIME },
  { label: '请假申请', value: ProcessApplicationType.LEAVE },
  { label: '出差申请', value: ProcessApplicationType.BUSINESS_TRIP },
  { label: '转正申请', value: ProcessApplicationType.REGULARIZATION },
  { label: '离职申请', value: ProcessApplicationType.RESIGNATION },
];

// 申请状态选项
const statusOptions = [
  { label: '待审批', value: ProcessApplicationStatus.PENDING },
  { label: '已批准', value: ProcessApplicationStatus.APPROVED },
  { label: '已驳回', value: ProcessApplicationStatus.REJECTED },
  { label: '已完成', value: ProcessApplicationStatus.COMPLETED },
];

// 获取申请列表
const getApplications = async () => {
  loading.value = true;
  try {
    const params = {
      ...queryForm,
      page: currentPage.value,
      size: pageSize.value,
    };
    const res = await processApi.getApplications(params);
    applications.value = res.data.data;
    total.value = res.data.total;
  } catch (error) {
    ElMessage.error('获取申请列表失败');
  } finally {
    loading.value = false;
  }
};

// 查询
const handleSearch = () => {
  currentPage.value = 1;
  getApplications();
};

// 重置查询
const handleReset = () => {
  queryForm.type = undefined;
  queryForm.status = undefined;
  queryForm.title = '';
  queryForm.startTime = '';
  queryForm.endTime = '';
  currentPage.value = 1;
  getApplications();
};

// 删除申请
const handleDelete = async (id: number) => {
  try {
    await ElMessageBox.confirm('确定要删除这个申请吗？', '提示', {
      type: 'warning',
    });
    await processApi.deleteApplication(id);
    ElMessage.success('删除成功');
    getApplications();
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败');
    }
  }
};

// 获取状态标签样式
const getStatusTagType = (status: ProcessApplicationStatus) => {
  switch (status) {
    case ProcessApplicationStatus.PENDING:
      return 'warning';
    case ProcessApplicationStatus.APPROVED:
      return 'success';
    case ProcessApplicationStatus.REJECTED:
      return 'danger';
    case ProcessApplicationStatus.COMPLETED:
      return 'info';
    default:
      return 'info';
  }
};

// 获取状态文本
const getStatusText = (status: ProcessApplicationStatus) => {
  switch (status) {
    case ProcessApplicationStatus.PENDING:
      return '待审批';
    case ProcessApplicationStatus.APPROVED:
      return '已批准';
    case ProcessApplicationStatus.REJECTED:
      return '已驳回';
    case ProcessApplicationStatus.COMPLETED:
      return '已完成';
    default:
      return '未知';
  }
};

// 获取类型文本
const getTypeText = (type: ProcessApplicationType) => {
  const option = typeOptions.find(item => item.value === type);
  return option?.label || '未知类型';
};

// 页面初始化
onMounted(() => {
  getApplications();
});
</script>

<template>
  <div class="process-list">
    <!-- 查询条件 -->
    <el-card class="mb-4">
      <el-form :model="queryForm" label-width="80px" inline>
        <el-form-item label="申请类型">
          <el-select
            v-model="queryForm.type"
            placeholder="请选择申请类型"
            clearable
          >
            <el-option
              v-for="item in typeOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="申请状态">
          <el-select
            v-model="queryForm.status"
            placeholder="请选择申请状态"
            clearable
          >
            <el-option
              v-for="item in statusOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="申请标题">
          <el-input
            v-model="queryForm.title"
            placeholder="请输入申请标题"
            clearable
          />
        </el-form-item>

        <el-form-item label="申请时间">
          <el-date-picker
            v-model="queryForm.startTime"
            type="date"
            placeholder="开始时间"
            value-format="YYYY-MM-DD"
            style="width: 130px"
          />
          <span class="mx-2">-</span>
          <el-date-picker
            v-model="queryForm.endTime"
            type="date"
            placeholder="结束时间"
            value-format="YYYY-MM-DD"
            style="width: 130px"
          />
        </el-form-item>

        <el-form-item>
          <el-button type="primary" :icon="Search" @click="handleSearch">
            查询
          </el-button>
          <el-button :icon="Refresh" @click="handleReset"> 重置 </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 申请列表 -->
    <el-card>
      <template #header>
        <div class="flex justify-between items-center">
          <span class="text-lg font-medium">流程申请列表</span>
          <router-link to="/process/create">
            <el-button type="primary" :icon="Plus"> 新建申请 </el-button>
          </router-link>
        </div>
      </template>

      <el-table
        :data="applications"
        v-loading="loading"
        stripe
        border
        style="width: 100%"
      >
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column
          prop="title"
          label="申请标题"
          min-width="200"
          show-overflow-tooltip
        />
        <el-table-column prop="type" label="申请类型" width="120">
          <template #default="{ row }">
            {{ getTypeText(row.type) }}
          </template>
        </el-table-column>
        <el-table-column prop="status" label="申请状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusTagType(row.status)">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="applicant.realName" label="申请人" width="100" />
        <el-table-column prop="approver.realName" label="审批人" width="100">
          <template #default="{ row }">
            {{ row.approver?.realName || '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="applyTime" label="申请时间" width="180">
          <template #default="{ row }">
            {{ row.applyTime }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <router-link :to="`/process/detail/${row.id}`">
              <el-button type="primary" :icon="Document" size="small" circle />
            </router-link>
            <el-button
              v-if="row.status === ProcessApplicationStatus.PENDING"
              type="danger"
              :icon="Delete"
              size="small"
              circle
              @click="handleDelete(row.id)"
            />
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="flex justify-end mt-4">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="getApplications"
          @current-change="getApplications"
        />
      </div>
    </el-card>
  </div>
</template>

<style scoped>
.mb-4 {
  margin-bottom: 1rem;
}

.mx-2 {
  margin-left: 0.5rem;
  margin-right: 0.5rem;
}

.flex {
  display: flex;
}

.justify-between {
  justify-content: space-between;
}

.justify-end {
  justify-content: flex-end;
}

.items-center {
  align-items: center;
}

.mt-4 {
  margin-top: 1rem;
}

.text-lg {
  font-size: 1.125rem;
}

.font-medium {
  font-weight: 500;
}
</style>
