<!--
 * @Author: chenxin559
 * @Date: 2025-08-12
 * @Description: 文件管理
-->
<template>
  <div class="file-manage">
    <el-card class="table-card">
      <template #header>
        <div class="card-header">
          <span>文件列表</span>
          <el-button type="primary" @click="handleUpload">上传文件</el-button>
        </div>
      </template>

      <!-- 文件列表 -->
      <el-table :data="fileList" v-loading="loading" stripe>
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="filename" label="文件名" min-width="200" />
        <el-table-column prop="originalName" label="原始文件名" min-width="200" />
        <el-table-column prop="size" label="大小" width="120">
          <template #default="{ row }">
            {{ formatSize(row.size) }}
          </template>
        </el-table-column>
        <el-table-column prop="mimeType" label="类型" width="120" />
        <el-table-column prop="path" label="路径" min-width="200" show-overflow-tooltip />
        <el-table-column prop="createdAt" label="上传时间" width="180">
          <template #default="{ row }">
            {{ formatDate(row.createdAt) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link @click="handleDownload(row)">下载</el-button>
            <el-button type="danger" link @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-wrap">
        <el-pagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.pageSize"
          :total="pagination.total"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="fetchData"
          @current-change="fetchData"
        />
      </div>
    </el-card>

    <!-- 上传对话框 -->
    <el-dialog v-model="uploadDialogVisible" title="上传文件" width="500px">
      <el-upload
        ref="uploadRef"
        class="upload-demo"
        :action="uploadUrl"
        :headers="uploadHeaders"
        :on-success="handleUploadSuccess"
        :on-error="handleUploadError"
        :auto-upload="false"
        drag
        multiple
      >
        <el-icon class="el-icon--upload"><upload-filled /></el-icon>
        <div class="el-upload__text">将文件拖到此处，或<em>点击上传</em></div>
        <template #tip>
          <div class="el-upload__tip">支持任意文件类型，单个文件不超过10MB</div>
        </template>
      </el-upload>
      <template #footer>
        <el-button @click="uploadDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitUpload">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts" name="FileManage">
import { ElMessage, ElMessageBox } from 'element-plus';
import { UploadFilled } from '@element-plus/icons-vue';
import { getAllFiles, deleteFile } from 'api/modules/file';

interface FileItem {
  id: number;
  filename: string;
  originalName: string;
  size: number;
  mimeType: string;
  path: string;
  createdAt: string;
}

// 文件列表数据
const fileList = ref<FileItem[]>([]);
const loading = ref(false);
const uploadDialogVisible = ref(false);
const uploadRef = ref();

// 分页配置
const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0,
});

// 上传配置
const uploadUrl = '/api/file/upload';
const uploadHeaders = {
  Authorization: `Bearer ${JSON.parse(localStorage.getItem('GlobalState') || '{}').token || ''}`,
};

// 格式化文件大小
const formatSize = (size: number) => {
  if (size < 1024) return size + ' B';
  if (size < 1024 * 1024) return (size / 1024).toFixed(2) + ' KB';
  if (size < 1024 * 1024 * 1024) return (size / (1024 * 1024)).toFixed(2) + ' MB';
  return (size / (1024 * 1024 * 1024)).toFixed(2) + ' GB';
};

// 格式化日期
const formatDate = (date: string) => {
  if (!date) return '-';
  return new Date(date).toLocaleString('zh-CN');
};

// 获取文件列表
const fetchData = async () => {
  loading.value = true;
  try {
    const res = await getAllFiles({
      page: pagination.page,
      pageSize: pagination.pageSize,
    });
    if (res.data) {
      fileList.value = res.data.list || [];
      pagination.total = res.data.total || 0;
    }
  } catch (error) {
    console.error('获取文件列表失败:', error);
  } finally {
    loading.value = false;
  }
};

// 上传文件
const handleUpload = () => {
  uploadDialogVisible.value = true;
};

const submitUpload = () => {
  uploadRef.value?.submit();
};

const handleUploadSuccess = (response: any) => {
  ElMessage.success('上传成功');
  uploadDialogVisible.value = false;
  fetchData();
};

const handleUploadError = (error: any) => {
  ElMessage.error('上传失败: ' + (error.message || '未知错误'));
};

// 下载文件
const handleDownload = (row: FileItem) => {
  window.open(`/api/file/download/${row.filename}`, '_blank');
};

// 删除文件
const handleDelete = async (row: FileItem) => {
  try {
    await ElMessageBox.confirm(`确定要删除文件 "${row.originalName}" 吗？`, '提示', {
      type: 'warning',
    });
    await deleteFile(row.id);
    ElMessage.success('删除成功');
    fetchData();
  } catch (error) {
    // 用户取消
  }
};

onMounted(() => {
  fetchData();
});
</script>

<style lang="less" scoped>
.file-manage {
  padding: 20px;

  .table-card {
    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
  }

  .pagination-wrap {
    margin-top: 20px;
    display: flex;
    justify-content: flex-end;
  }
}
</style>
