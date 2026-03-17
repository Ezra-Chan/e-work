<template>
  <div class="task-container">
    <!-- 页面头部 -->
    <div class="task-header">
      <h2 class="page-title">任务管理</h2>
      <div class="header-actions">
        <el-button type="primary" @click="openCreateDialog">
          <el-icon><Plus /></el-icon>
          新建任务
        </el-button>
      </div>
    </div>

    <!-- 统计卡片 -->
    <el-row :gutter="20" class="stats-cards">
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-number">{{ stats.totalTasks }}</div>
            <div class="stat-label">总任务数</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-number completed">{{ stats.completedTasks }}</div>
            <div class="stat-label">已完成</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-number pending">{{ stats.pendingTasks }}</div>
            <div class="stat-label">进行中</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-number rate">{{ stats.completionRate }}%</div>
            <div class="stat-label">完成率</div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 任务列表 -->
    <el-card class="task-list-card">
      <template #header>
        <div class="card-header">
          <span>任务列表</span>
          <div class="filter-actions">
            <el-select
              v-model="filters.status"
              placeholder="状态筛选"
              clearable
              style="width: 120px; margin-right: 10px"
            >
              <el-option label="待办" value="todo" />
              <el-option label="进行中" value="in_progress" />
              <el-option label="待审核" value="review" />
              <el-option label="已完成" value="done" />
              <el-option label="已取消" value="cancelled" />
            </el-select>
            <el-select
              v-model="filters.priority"
              placeholder="优先级"
              clearable
              style="width: 120px; margin-right: 10px"
            >
              <el-option label="紧急" value="urgent" />
              <el-option label="高" value="high" />
              <el-option label="中" value="medium" />
              <el-option label="低" value="low" />
            </el-select>
            <el-input
              v-model="filters.keyword"
              placeholder="搜索任务标题或描述"
              style="width: 200px"
              clearable
            >
              <template #suffix>
                <el-icon><Search /></el-icon>
              </template>
            </el-input>
          </div>
        </div>
      </template>

      <el-table
        :data="taskList"
        stripe
        style="width: 100%"
        v-loading="loading"
        @sort-change="handleSortChange"
      >
        <el-table-column prop="title" label="任务标题" min-width="200">
          <template #default="{ row }">
            <div class="task-title-cell">
              <el-tag
                :type="getPriorityTagType(row.priority)"
                size="small"
                effect="plain"
              >
                {{ getPriorityText(row.priority) }}
              </el-tag>
              <span class="task-title">{{ row.title }}</span>
            </div>
          </template>
        </el-table-column>

        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusTagType(row.status)">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>

        <el-table-column prop="assignee.realName" label="执行人" width="120" />
        <el-table-column
          prop="plannedEndTime"
          label="截止时间"
          width="180"
          sortable="custom"
        >
          <template #default="{ row }">
            <span :class="{ overdue: isOverdue(row.plannedEndTime) }">
              {{ formatDate(row.plannedEndTime) }}
            </span>
          </template>
        </el-table-column>

        <el-table-column
          prop="createTime"
          label="创建时间"
          width="180"
          sortable="custom"
        >
          <template #default="{ row }">
            {{ formatDate(row.createTime) }}
          </template>
        </el-table-column>

        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" size="small" @click="viewTask(row)">
              查看
            </el-button>
            <el-button link type="primary" size="small" @click="editTask(row)">
              编辑
            </el-button>
            <el-popconfirm
              title="确定要删除这个任务吗？"
              @confirm="deleteTask(row.id)"
            >
              <template #reference>
                <el-button link type="danger" size="small"> 删除 </el-button>
              </template>
            </el-popconfirm>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-container">
        <el-pagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="pagination.total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>

    <!-- 任务创建/编辑对话框 -->
    <TaskDialog
      v-model:visible="dialogVisible"
      :task-data="currentTask"
      @success="handleTaskSuccess"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, watch } from 'vue';
import { ElMessage } from 'element-plus';
import { Plus, Search } from '@element-plus/icons-vue';
import {
  getTaskList,
  getUserTaskStats,
  deleteTask as apiDeleteTask,
} from '@/api/modules/task';
import TaskDialog from './components/TaskDialog.vue';

// 类型定义
interface Task {
  id: number;
  title: string;
  description: string;
  priority: string;
  status: string;
  plannedStartTime: string;
  plannedEndTime: string;
  actualStartTime: string;
  actualEndTime: string;
  estimatedHours: number;
  actualHours: number;
  creatorId: number;
  assigneeId: number;
  reviewerId: number;
  departmentId: number;
  tags: string;
  createTime: string;
  updateTime: string;
  creator: any;
  assignee: any;
  reviewer: any;
}

// 响应式数据
const loading = ref(false);
const taskList = ref<Task[]>([]);
const dialogVisible = ref(false);
const currentTask = ref<Task | null>(null);

// 统计数据
const stats = reactive({
  totalTasks: 0,
  completedTasks: 0,
  pendingTasks: 0,
  completionRate: 0,
});

// 筛选条件
const filters = reactive({
  status: '',
  priority: '',
  keyword: '',
});

// 分页
const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0,
});

// 排序
const sort = reactive({
  prop: '',
  order: '',
});

// 方法
const loadTaskList = async () => {
  loading.value = true;
  try {
    const params = {
      ...filters,
      page: pagination.page,
      pageSize: pagination.pageSize,
      sortBy: sort.prop,
      sortOrder: sort.order,
    };

    const response = await getTaskList(params);
    taskList.value = response.data.list || [];
    pagination.total = response.data.total || 0;
  } catch (error) {
    ElMessage.error('加载任务列表失败');
    console.error(error);
  } finally {
    loading.value = false;
  }
};

const loadStats = async () => {
  try {
    const response = await getUserTaskStats();
    Object.assign(stats, response.data);
  } catch (error) {
    console.error('加载统计数据失败', error);
  }
};

const openCreateDialog = () => {
  currentTask.value = null;
  dialogVisible.value = true;
};

const viewTask = (task: Task) => {
  currentTask.value = { ...task };
  dialogVisible.value = true;
};

const editTask = (task: Task) => {
  currentTask.value = { ...task };
  dialogVisible.value = true;
};

const handleTaskSuccess = () => {
  dialogVisible.value = false;
  loadTaskList();
  loadStats();
};

const deleteTask = async (id: number) => {
  try {
    await apiDeleteTask(id);
    ElMessage.success('删除成功');
    loadTaskList();
    loadStats();
  } catch (error) {
    ElMessage.error('删除失败');
    console.error(error);
  }
};

const handleSortChange = ({ prop, order }: { prop: string; order: string }) => {
  sort.prop = prop;
  sort.order = order;
  loadTaskList();
};

const handleSizeChange = (val: number) => {
  pagination.pageSize = val;
  pagination.page = 1;
  loadTaskList();
};

const handleCurrentChange = (val: number) => {
  pagination.page = val;
  loadTaskList();
};

// 工具方法
const getPriorityTagType = (priority: string) => {
  const types: Record<string, any> = {
    urgent: 'danger',
    high: 'warning',
    medium: 'primary',
    low: 'info',
  };
  return types[priority] || 'info';
};

const getPriorityText = (priority: string) => {
  const texts: Record<string, string> = {
    urgent: '紧急',
    high: '高',
    medium: '中',
    low: '低',
  };
  return texts[priority] || priority;
};

const getStatusTagType = (status: string) => {
  const types: Record<string, any> = {
    todo: 'info',
    in_progress: 'primary',
    review: 'warning',
    done: 'success',
    cancelled: 'danger',
  };
  return types[status] || 'info';
};

const getStatusText = (status: string) => {
  const texts: Record<string, string> = {
    todo: '待办',
    in_progress: '进行中',
    review: '待审核',
    done: '已完成',
    cancelled: '已取消',
  };
  return texts[status] || status;
};

const formatDate = (dateString: string) => {
  if (!dateString) return '-';
  return new Date(dateString).toLocaleString('zh-CN');
};

const isOverdue = (dateString: string) => {
  if (!dateString) return false;
  return new Date(dateString) < new Date();
};

// 监听筛选条件变化
watch(
  [() => filters.status, () => filters.priority, () => filters.keyword],
  () => {
    pagination.page = 1;
    loadTaskList();
  }
);

// 组件挂载
onMounted(() => {
  loadTaskList();
  loadStats();
});
</script>

<style scoped lang="scss">
.task-container {
  padding: 20px;
}

.task-header {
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

.stats-cards {
  margin-bottom: 20px;

  .stat-card {
    .stat-content {
      text-align: center;

      .stat-number {
        font-size: 32px;
        font-weight: bold;
        margin-bottom: 8px;

        &.completed {
          color: #67c23a;
        }

        &.pending {
          color: #409eff;
        }

        &.rate {
          color: #e6a23c;
        }
      }

      .stat-label {
        font-size: 14px;
        color: #606266;
      }
    }
  }
}

.task-list-card {
  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;

    .filter-actions {
      display: flex;
      align-items: center;
    }
  }
}

.task-title-cell {
  display: flex;
  align-items: center;
  gap: 8px;

  .task-title {
    flex: 1;
  }
}

.overdue {
  color: #f56c6c;
  font-weight: bold;
}

.pagination-container {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}
</style>
