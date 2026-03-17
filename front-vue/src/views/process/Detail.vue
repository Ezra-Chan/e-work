<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ElMessage, ElMessageBox } from 'element-plus';
import { ArrowLeft, Edit, Delete } from '@element-plus/icons-vue';
import {
  processApi,
  ProcessApplicationType,
  ProcessApplicationStatus,
} from '@/api/modules/process';
import type {
  ProcessApplication,
  ApproveProcessApplicationDto,
} from '@/api/modules/process';

const route = useRoute();
const router = useRouter();

// 页面数据
const loading = ref(false);
const application = ref<ProcessApplication | null>(null);
const approvalDialogVisible = ref(false);
const approvalForm = ref({
  decision: 'approved' as 'approved' | 'rejected',
  remark: '',
});

// 申请ID
const applicationId = route.params.id as string;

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
  switch (type) {
    case ProcessApplicationType.EXPENSE:
      return '费用报销';
    case ProcessApplicationType.OVERTIME:
      return '加班申请';
    case ProcessApplicationType.LEAVE:
      return '请假申请';
    case ProcessApplicationType.BUSINESS_TRIP:
      return '出差申请';
    case ProcessApplicationType.REGULARIZATION:
      return '转正申请';
    case ProcessApplicationType.RESIGNATION:
      return '离职申请';
    default:
      return '未知类型';
  }
};

// 获取申请详情
const getApplicationDetail = async () => {
  loading.value = true;
  try {
    const res = await processApi.getApplication(Number(applicationId));
    application.value = res.data;
  } catch (error) {
    ElMessage.error('获取申请详情失败');
  } finally {
    loading.value = false;
  }
};

// 编辑申请
const handleEdit = () => {
  router.push(`/process/edit/${applicationId}`);
};

// 删除申请
const handleDelete = async () => {
  try {
    await ElMessageBox.confirm('确定要删除这个申请吗？', '提示', {
      type: 'warning',
    });
    await processApi.deleteApplication(Number(applicationId));
    ElMessage.success('删除成功');
    router.push('/process/list');
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败');
    }
  }
};

// 显示审批对话框
const showApprovalDialog = () => {
  approvalDialogVisible.value = true;
  approvalForm.value = {
    decision: 'approved',
    remark: '',
  };
};

// 提交审批
const submitApproval = async () => {
  try {
    const data: ApproveProcessApplicationDto = {
      decision: approvalForm.value.decision,
      remark: approvalForm.value.remark,
    };
    await processApi.approveApplication(Number(applicationId), data);
    ElMessage.success('审批成功');
    approvalDialogVisible.value = false;
    getApplicationDetail(); // 重新获取详情
  } catch (error) {
    ElMessage.error('审批失败');
  }
};

// 返回列表
const handleBack = () => {
  router.push('/process/list');
};

// 页面初始化
onMounted(() => {
  getApplicationDetail();
});
</script>

<template>
  <div class="process-detail">
    <el-card v-loading="loading">
      <template #header>
        <div class="flex justify-between items-center">
          <div class="flex items-center">
            <el-button :icon="ArrowLeft" @click="handleBack" circle />
            <span class="ml-2 text-lg font-medium">申请详情</span>
          </div>
          <div v-if="application">
            <el-button
              v-if="application.status === ProcessApplicationStatus.PENDING"
              type="primary"
              :icon="Edit"
              @click="handleEdit"
            >
              编辑
            </el-button>
            <el-button
              v-if="application.status === ProcessApplicationStatus.PENDING"
              type="danger"
              :icon="Delete"
              @click="handleDelete"
            >
              删除
            </el-button>
            <el-button
              v-if="application.status === ProcessApplicationStatus.PENDING"
              type="success"
              @click="showApprovalDialog"
            >
              审批
            </el-button>
          </div>
        </div>
      </template>

      <div v-if="application" class="application-detail">
        <!-- 基本信息 -->
        <el-descriptions title="基本信息" :column="2" border>
          <el-descriptions-item label="申请ID">
            {{ application.id }}
          </el-descriptions-item>
          <el-descriptions-item label="申请标题">
            {{ application.title }}
          </el-descriptions-item>
          <el-descriptions-item label="申请类型">
            {{ getTypeText(application.type) }}
          </el-descriptions-item>
          <el-descriptions-item label="申请状态">
            <el-tag :type="getStatusTagType(application.status)">
              {{ getStatusText(application.status) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="申请人">
            {{ application.applicant?.realName }} ({{
              application.applicant?.loginName
            }})
          </el-descriptions-item>
          <el-descriptions-item label="审批人">
            {{
              application.approver?.realName
                ? `${application.approver.realName} (${application.approver.loginName})`
                : '-'
            }}
          </el-descriptions-item>
          <el-descriptions-item label="申请时间">
            {{ application.applyTime }}
          </el-descriptions-item>
          <el-descriptions-item label="审批时间">
            {{ application.approveTime || '-' }}
          </el-descriptions-item>
        </el-descriptions>

        <!-- 申请内容 -->
        <el-card class="mt-4">
          <template #header>
            <span class="font-medium">申请内容</span>
          </template>
          <div class="content-section">
            <p><strong>申请内容：</strong>{{ application.content || '无' }}</p>

            <div
              v-if="application.type === ProcessApplicationType.EXPENSE"
              class="mt-2"
            >
              <p>
                <strong>报销金额：</strong
                >{{
                  application.amount
                    ? `¥${application.amount.toFixed(2)}`
                    : '未填写'
                }}
              </p>
            </div>

            <div
              v-if="
                [
                  ProcessApplicationType.OVERTIME,
                  ProcessApplicationType.LEAVE,
                  ProcessApplicationType.BUSINESS_TRIP,
                ].includes(application.type)
              "
              class="mt-2"
            >
              <p>
                <strong>开始时间：</strong
                >{{ application.startDate || '未填写' }}
              </p>
              <p>
                <strong>结束时间：</strong>{{ application.endDate || '未填写' }}
              </p>
            </div>

            <div
              v-if="application.type === ProcessApplicationType.LEAVE"
              class="mt-2"
            >
              <p>
                <strong>请假天数：</strong
                >{{ application.days ? `${application.days}天` : '未填写' }}
              </p>
            </div>

            <p class="mt-2">
              <strong>原因说明：</strong>{{ application.reason || '无' }}
            </p>
          </div>
        </el-card>

        <!-- 审批备注 -->
        <el-card v-if="application.approveRemark" class="mt-4">
          <template #header>
            <span class="font-medium">审批备注</span>
          </template>
          <p>{{ application.approveRemark }}</p>
        </el-card>
      </div>
    </el-card>

    <!-- 审批对话框 -->
    <el-dialog v-model="approvalDialogVisible" title="审批申请" width="500px">
      <el-form label-width="80px">
        <el-form-item label="审批结果">
          <el-radio-group v-model="approvalForm.decision">
            <el-radio label="approved">通过</el-radio>
            <el-radio label="rejected">驳回</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="审批备注">
          <el-input
            v-model="approvalForm.remark"
            type="textarea"
            :rows="3"
            placeholder="请输入审批备注"
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="approvalDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitApproval">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.flex {
  display: flex;
}

.justify-between {
  justify-content: space-between;
}

.items-center {
  align-items: center;
}

.ml-2 {
  margin-left: 0.5rem;
}

.mt-4 {
  margin-top: 1rem;
}

.mt-2 {
  margin-top: 0.5rem;
}

.text-lg {
  font-size: 1.125rem;
}

.font-medium {
  font-weight: 500;
}

.application-detail {
  max-width: 800px;
}

.content-section p {
  margin: 0.5rem 0;
  line-height: 1.6;
}
</style>
