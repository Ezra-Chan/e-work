<template>
  <div class="attendance-container">
    <!-- 页面头部 -->
    <div class="attendance-header">
      <h2 class="page-title">考勤管理</h2>
      <div class="header-actions">
        <el-button type="primary" @click="handleClockIn">
          <el-icon><Check /></el-icon>
          上班打卡
        </el-button>
        <el-button @click="handleClockOut">
          <el-icon><Close /></el-icon>
          下班打卡
        </el-button>
        <el-button @click="showLeaveDialog = true">
          <el-icon><Document /></el-icon>
          请假申请
        </el-button>
        <el-button @click="refreshData">
          <el-icon><Refresh /></el-icon>
          刷新
        </el-button>
      </div>
    </div>

    <!-- 统计概览 -->
    <el-row :gutter="20" class="stats-overview">
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-value">{{ stats.todayAttendance }}</div>
            <div class="stat-label">今日出勤</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-value">{{ stats.lateCount }}</div>
            <div class="stat-label">本月迟到</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-value">
              {{ stats.leaveBalance?.annualRemaining || 0 }}
            </div>
            <div class="stat-label">剩余年假</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-value">{{ stats.avgWorkHours }}</div>
            <div class="stat-label">平均工时</div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 考勤记录表格 -->
    <el-card class="attendance-table-card">
      <template #header>
        <div class="card-header">
          <span>考勤记录</span>
          <div class="table-actions">
            <el-date-picker
              v-model="dateRange"
              type="daterange"
              range-separator="至"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              value-format="YYYY-MM-DD"
              @change="loadAttendanceData"
              style="width: 240px; margin-right: 10px"
            />
            <el-select
              v-model="statusFilter"
              placeholder="状态筛选"
              clearable
              @change="loadAttendanceData"
              style="width: 120px"
            >
              <el-option label="正常" value="normal" />
              <el-option label="迟到" value="late" />
              <el-option label="早退" value="early" />
              <el-option label="缺勤" value="absent" />
            </el-select>
          </div>
        </div>
      </template>

      <el-table
        :data="attendanceList"
        v-loading="loading"
        stripe
        style="width: 100%"
      >
        <el-table-column prop="attendanceDate" label="日期" width="120" />
        <el-table-column prop="clockTime" label="打卡时间" width="180">
          <template #default="{ row }">
            {{ formatDateTime(row.clockTime) }}
          </template>
        </el-table-column>
        <el-table-column prop="attendanceType" label="类型" width="100">
          <template #default="{ row }">
            <el-tag :type="getTypeTagType(row.attendanceType)">
              {{ getTypeLabel(row.attendanceType) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusTagType(row.status)">
              {{ getStatusLabel(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="workDuration" label="工作时长" width="120">
          <template #default="{ row }">
            {{ formatWorkDuration(row.workDuration) }}
          </template>
        </el-table-column>
        <el-table-column prop="location" label="地点" width="150" />
        <el-table-column prop="remark" label="备注" show-overflow-tooltip />
      </el-table>

      <div class="pagination-container">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>

    <!-- 请假申请对话框 -->
    <el-dialog
      v-model="showLeaveDialog"
      title="请假申请"
      width="600px"
      @close="resetLeaveForm"
    >
      <el-form
        ref="leaveFormRef"
        :model="leaveForm"
        :rules="leaveRules"
        label-width="100px"
      >
        <el-form-item label="请假类型" prop="leaveType">
          <el-select
            v-model="leaveForm.leaveType"
            placeholder="请选择请假类型"
            style="width: 100%"
          >
            <el-option label="年假" value="annual" />
            <el-option label="病假" value="sick" />
            <el-option label="事假" value="personal" />
            <el-option label="婚假" value="marriage" />
            <el-option label="产假" value="maternity" />
            <el-option label="陪产假" value="paternity" />
            <el-option label="丧假" value="funeral" />
            <el-option label="其他" value="other" />
          </el-select>
        </el-form-item>

        <el-form-item label="请假时间" prop="dateRange">
          <el-date-picker
            v-model="leaveForm.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="YYYY-MM-DD"
            style="width: 100%"
          />
        </el-form-item>

        <el-form-item label="请假天数" prop="leaveDays">
          <el-input-number
            v-model="leaveForm.leaveDays"
            :min="0.5"
            :step="0.5"
            controls-position="right"
            style="width: 100%"
          />
        </el-form-item>

        <el-form-item label="请假原因" prop="reason">
          <el-input
            v-model="leaveForm.reason"
            type="textarea"
            :rows="3"
            placeholder="请输入请假原因"
          />
        </el-form-item>

        <el-form-item label="紧急联系人" prop="emergencyContact">
          <el-input
            v-model="leaveForm.emergencyContact"
            placeholder="请输入紧急联系人"
          />
        </el-form-item>

        <el-form-item label="联系电话" prop="emergencyPhone">
          <el-input
            v-model="leaveForm.emergencyPhone"
            placeholder="请输入联系电话"
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <span class="dialog-footer">
          <el-button @click="showLeaveDialog = false">取消</el-button>
          <el-button type="primary" @click="submitLeave" :loading="submitting"
            >提交</el-button
          >
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { Check, Close, Document, Refresh } from '@element-plus/icons-vue';
import {
  clockIn,
  getAttendanceList,
  getUserLeaveBalance,
  createLeave,
} from '@/api/modules/attendance';

// 响应式数据
const loading = ref(false);
const submitting = ref(false);
const showLeaveDialog = ref(false);
const currentPage = ref(1);
const pageSize = ref(10);
const total = ref(0);
const dateRange = ref<[string, string]>([
  new Date(new Date().setDate(new Date().getDate() - 30))
    .toISOString()
    .split('T')[0],
  new Date().toISOString().split('T')[0],
]);
const statusFilter = ref('');

// 表单引用
const leaveFormRef = ref();

// 数据列表
const attendanceList = ref<any[]>([]);
const stats = reactive({
  todayAttendance: 0,
  lateCount: 0,
  leaveBalance: null as any,
  avgWorkHours: '0h',
});

// 请假表单
const leaveForm = reactive({
  leaveType: '',
  dateRange: [] as string[],
  leaveDays: 1,
  reason: '',
  emergencyContact: '',
  emergencyPhone: '',
});

// 表单验证规则
const leaveRules = {
  leaveType: [{ required: true, message: '请选择请假类型', trigger: 'change' }],
  dateRange: [{ required: true, message: '请选择请假时间', trigger: 'change' }],
  leaveDays: [{ required: true, message: '请输入请假天数', trigger: 'blur' }],
  reason: [{ required: true, message: '请输入请假原因', trigger: 'blur' }],
};

// 方法
const loadAttendanceData = async () => {
  loading.value = true;
  try {
    const params: any = {
      page: currentPage.value,
      limit: pageSize.value,
    };

    if (dateRange.value) {
      params.startDate = dateRange.value[0];
      params.endDate = dateRange.value[1];
    }

    if (statusFilter.value) {
      params.status = statusFilter.value;
    }

    const response = await getAttendanceList(params);
    attendanceList.value = response.data.items;
    total.value = response.data.total;
  } catch (error) {
    ElMessage.error('加载考勤数据失败');
    console.error(error);
  } finally {
    loading.value = false;
  }
};

const loadStats = async () => {
  try {
    // 获取假期余额
    const balanceResponse = await getUserLeaveBalance();
    stats.leaveBalance = balanceResponse.data;
  } catch (error) {
    console.error('加载统计数据失败:', error);
  }
};

const handleClockIn = async () => {
  try {
    await ElMessageBox.confirm('确认上班打卡吗？', '打卡确认', {
      type: 'info',
    });

    const response = await clockIn({
      type: 'clock_in',
      location: '办公室',
      remark: '正常上班',
    });

    ElMessage.success('上班打卡成功！');
    loadAttendanceData();
    loadStats();
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error(error.message || '打卡失败');
    }
  }
};

const handleClockOut = async () => {
  try {
    await ElMessageBox.confirm('确认下班打卡吗？', '打卡确认', {
      type: 'info',
    });

    const response = await clockIn({
      type: 'clock_out',
      location: '办公室',
      remark: '正常下班',
    });

    ElMessage.success('下班打卡成功！');
    loadAttendanceData();
    loadStats();
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error(error.message || '打卡失败');
    }
  }
};

const submitLeave = async () => {
  if (!leaveFormRef.value) return;

  try {
    await leaveFormRef.value.validate();

    submitting.value = true;
    const response = await createLeave({
      leaveType: leaveForm.leaveType,
      startDate: leaveForm.dateRange[0],
      endDate: leaveForm.dateRange[1],
      leaveDays: leaveForm.leaveDays,
      reason: leaveForm.reason,
      emergencyContact: leaveForm.emergencyContact,
      emergencyPhone: leaveForm.emergencyPhone,
    });

    ElMessage.success('请假申请提交成功！');
    showLeaveDialog.value = false;
    resetLeaveForm();
    loadAttendanceData();
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error(error.message || '提交失败');
    }
  } finally {
    submitting.value = false;
  }
};

const resetLeaveForm = () => {
  leaveFormRef.value?.resetFields();
  Object.assign(leaveForm, {
    leaveType: '',
    dateRange: [],
    leaveDays: 1,
    reason: '',
    emergencyContact: '',
    emergencyPhone: '',
  });
};

const refreshData = () => {
  loadAttendanceData();
  loadStats();
};

const handleSizeChange = (val: number) => {
  pageSize.value = val;
  currentPage.value = 1;
  loadAttendanceData();
};

const handleCurrentChange = (val: number) => {
  currentPage.value = val;
  loadAttendanceData();
};

// 工具函数
const formatDateTime = (dateTime: string) => {
  if (!dateTime) return '-';
  return new Date(dateTime).toLocaleString('zh-CN');
};

const formatWorkDuration = (minutes: number) => {
  if (!minutes) return '-';
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return `${hours}h${mins > 0 ? mins + 'm' : ''}`;
};

const getTypeLabel = (type: string) => {
  const typeMap: Record<string, string> = {
    clock_in: '上班',
    clock_out: '下班',
    late: '迟到',
    early_leave: '早退',
  };
  return typeMap[type] || type;
};

const getStatusLabel = (status: string) => {
  const statusMap: Record<string, string> = {
    normal: '正常',
    late: '迟到',
    early: '早退',
    absent: '缺勤',
  };
  return statusMap[status] || status;
};

const getTypeTagType = (type: string) => {
  const typeColorMap: Record<string, any> = {
    clock_in: 'success',
    clock_out: 'warning',
    late: 'danger',
    early_leave: 'warning',
  };
  return typeColorMap[type] || '';
};

const getStatusTagType = (status: string) => {
  const statusColorMap: Record<string, any> = {
    normal: 'success',
    late: 'danger',
    early: 'warning',
    absent: 'info',
  };
  return statusColorMap[status] || '';
};

// 组件挂载
onMounted(() => {
  loadAttendanceData();
  loadStats();
});
</script>

<style scoped lang="scss">
.attendance-container {
  padding: 20px;
  height: calc(100vh - 120px);
  overflow-y: auto;
}

.attendance-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;

  .page-title {
    margin: 0;
    font-size: 24px;
    font-weight: 600;
  }

  .header-actions {
    display: flex;
    gap: 10px;
  }
}

.stats-overview {
  margin-bottom: 20px;

  .stat-card {
    :deep(.el-card__body) {
      padding: 20px;
    }

    .stat-content {
      text-align: center;

      .stat-value {
        font-size: 28px;
        font-weight: bold;
        color: var(--el-color-primary);
        margin-bottom: 5px;
      }

      .stat-label {
        font-size: 14px;
        color: var(--el-text-color-secondary);
      }
    }
  }
}

.attendance-table-card {
  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;

    .table-actions {
      display: flex;
      align-items: center;
    }
  }

  .pagination-container {
    margin-top: 20px;
    display: flex;
    justify-content: flex-end;
  }
}
</style>
