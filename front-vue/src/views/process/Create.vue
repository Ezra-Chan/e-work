<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { ArrowLeft } from '@element-plus/icons-vue';
import { processApi, ProcessApplicationType } from '@/api/modules/process';
import type { CreateProcessApplicationDto } from '@/api/modules/process';

const router = useRouter();

// 表单数据
const form = reactive<CreateProcessApplicationDto>({
  title: '',
  type: ProcessApplicationType.LEAVE,
  content: '',
  amount: undefined,
  startDate: '',
  endDate: '',
  days: undefined,
  reason: '',
});

// 表单引用
const formRef = ref();

// 提交状态
const submitting = ref(false);

// 申请类型选项
const typeOptions = [
  { label: '费用报销', value: ProcessApplicationType.EXPENSE },
  { label: '加班申请', value: ProcessApplicationType.OVERTIME },
  { label: '请假申请', value: ProcessApplicationType.LEAVE },
  { label: '出差申请', value: ProcessApplicationType.BUSINESS_TRIP },
  { label: '转正申请', value: ProcessApplicationType.REGULARIZATION },
  { label: '离职申请', value: ProcessApplicationType.RESIGNATION },
];

// 是否显示金额字段
const showAmountField = computed(() => {
  return form.type === ProcessApplicationType.EXPENSE;
});

// 是否显示时间字段
const showTimeFields = computed(() => {
  return [
    ProcessApplicationType.OVERTIME,
    ProcessApplicationType.LEAVE,
    ProcessApplicationType.BUSINESS_TRIP,
  ].includes(form.type);
});

// 是否显示天数字段
const showDaysField = computed(() => {
  return form.type === ProcessApplicationType.LEAVE;
});

// 表单验证规则
const rules = {
  title: [{ required: true, message: '请输入申请标题', trigger: 'blur' }],
  type: [{ required: true, message: '请选择申请类型', trigger: 'change' }],
  amount: [{ required: true, message: '请输入报销金额', trigger: 'blur' }],
  startDate: [{ required: true, message: '请选择开始时间', trigger: 'change' }],
  endDate: [{ required: true, message: '请选择结束时间', trigger: 'change' }],
  days: [{ required: true, message: '请输入请假天数', trigger: 'blur' }],
};

// 提交申请
const handleSubmit = async () => {
  if (!formRef.value) return;

  try {
    await formRef.value.validate();
    submitting.value = true;

    await processApi.createApplication(form);
    ElMessage.success('申请创建成功');
    router.push('/process/list');
  } catch (error) {
    if (error !== false) {
      // 验证失败时error为false
      ElMessage.error('申请创建失败');
    }
  } finally {
    submitting.value = false;
  }
};

// 返回列表
const handleBack = () => {
  router.push('/process/list');
};

// 页面初始化
onMounted(() => {
  // 可以在这里做一些初始化操作
});
</script>

<template>
  <div class="process-create">
    <el-card>
      <template #header>
        <div class="flex items-center">
          <el-button :icon="ArrowLeft" @click="handleBack" circle />
          <span class="ml-2 text-lg font-medium">新建流程申请</span>
        </div>
      </template>

      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="100px"
        style="max-width: 600px"
      >
        <el-form-item label="申请类型" prop="type">
          <el-select
            v-model="form.type"
            placeholder="请选择申请类型"
            style="width: 100%"
          >
            <el-option
              v-for="item in typeOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="申请标题" prop="title">
          <el-input v-model="form.title" placeholder="请输入申请标题" />
        </el-form-item>

        <el-form-item label="申请内容" prop="content">
          <el-input
            v-model="form.content"
            type="textarea"
            :rows="4"
            placeholder="请输入申请内容"
          />
        </el-form-item>

        <el-form-item v-if="showAmountField" label="报销金额" prop="amount">
          <el-input-number
            v-model="form.amount"
            placeholder="请输入报销金额"
            :precision="2"
            :step="100"
            :min="0"
            controls-position="right"
            style="width: 100%"
          />
        </el-form-item>

        <template v-if="showTimeFields">
          <el-form-item label="开始时间" prop="startDate">
            <el-date-picker
              v-model="form.startDate"
              type="datetime"
              placeholder="请选择开始时间"
              value-format="YYYY-MM-DD HH:mm:ss"
              style="width: 100%"
            />
          </el-form-item>

          <el-form-item label="结束时间" prop="endDate">
            <el-date-picker
              v-model="form.endDate"
              type="datetime"
              placeholder="请选择结束时间"
              value-format="YYYY-MM-DD HH:mm:ss"
              style="width: 100%"
            />
          </el-form-item>
        </template>

        <el-form-item v-if="showDaysField" label="请假天数" prop="days">
          <el-input-number
            v-model="form.days"
            placeholder="请输入请假天数"
            :min="1"
            controls-position="right"
            style="width: 100%"
          />
        </el-form-item>

        <el-form-item label="原因说明" prop="reason">
          <el-input
            v-model="form.reason"
            type="textarea"
            :rows="3"
            placeholder="请输入原因说明"
          />
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="handleSubmit" :loading="submitting">
            提交申请
          </el-button>
          <el-button @click="handleBack"> 取消 </el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<style scoped>
.flex {
  display: flex;
}

.items-center {
  align-items: center;
}

.ml-2 {
  margin-left: 0.5rem;
}

.text-lg {
  font-size: 1.125rem;
}

.font-medium {
  font-weight: 500;
}
</style>
