<template>
  <el-dialog
    :model-value="visible"
    :title="dialogTitle"
    width="600px"
    @close="handleClose"
  >
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-width="100px"
    >
      <el-form-item label="任务标题" prop="title">
        <el-input
          v-model="formData.title"
          placeholder="请输入任务标题"
          maxlength="200"
          show-word-limit
        />
      </el-form-item>

      <el-form-item label="任务描述" prop="description">
        <el-input
          v-model="formData.description"
          type="textarea"
          :rows="4"
          placeholder="请输入任务详细描述"
          maxlength="1000"
          show-word-limit
        />
      </el-form-item>

      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="优先级" prop="priority">
            <el-select
              v-model="formData.priority"
              placeholder="请选择优先级"
              style="width: 100%"
            >
              <el-option label="紧急" value="urgent" />
              <el-option label="高" value="high" />
              <el-option label="中" value="medium" />
              <el-option label="低" value="low" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="预估工时" prop="estimatedHours">
            <el-input-number
              v-model="formData.estimatedHours"
              :min="0"
              :max="999"
              controls-position="right"
              style="width: 100%"
            />
            <span class="unit">小时</span>
          </el-form-item>
        </el-col>
      </el-row>

      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="计划开始时间" prop="plannedStartTime">
            <el-date-picker
              v-model="formData.plannedStartTime"
              type="datetime"
              placeholder="请选择计划开始时间"
              style="width: 100%"
              value-format="YYYY-MM-DD HH:mm:ss"
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="计划完成时间" prop="plannedEndTime">
            <el-date-picker
              v-model="formData.plannedEndTime"
              type="datetime"
              placeholder="请选择计划完成时间"
              style="width: 100%"
              value-format="YYYY-MM-DD HH:mm:ss"
            />
          </el-form-item>
        </el-col>
      </el-row>

      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="执行人" prop="assigneeId">
            <el-select
              v-model="formData.assigneeId"
              placeholder="请选择执行人"
              style="width: 100%"
              clearable
            >
              <el-option
                v-for="user in userList"
                :key="user.id"
                :label="user.realName"
                :value="user.id"
              />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="审核人" prop="reviewerId">
            <el-select
              v-model="formData.reviewerId"
              placeholder="请选择审核人"
              style="width: 100%"
              clearable
            >
              <el-option
                v-for="user in userList"
                :key="user.id"
                :label="user.realName"
                :value="user.id"
              />
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>

      <el-form-item label="标签" prop="tags">
        <el-input
          v-model="formData.tags"
          placeholder="请输入标签，多个标签用逗号分隔"
        />
      </el-form-item>
    </el-form>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="handleClose">取消</el-button>
        <el-button
          type="primary"
          @click="handleSubmit"
          :loading="submitLoading"
        >
          {{ isEdit ? '更新' : '创建' }}
        </el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue';
import { ElMessage, FormInstance, FormRules } from 'element-plus';
import { createTask, updateTask, recommendAssignees } from '@/api/modules/task';
import { getAllUsers } from '@/api/modules/user';

// Props
const props = defineProps<{
  visible: boolean;
  taskData: any;
}>();

// Emits
const emit = defineEmits<{
  'update:visible': [value: boolean];
  success: [];
}>();

// 响应式数据
const formRef = ref<FormInstance>();
const submitLoading = ref(false);
const userList = ref<any[]>([]);

// 表单数据
const formData = ref({
  title: '',
  description: '',
  priority: 'medium',
  plannedStartTime: '',
  plannedEndTime: '',
  estimatedHours: undefined as number | undefined,
  assigneeId: undefined as number | undefined,
  reviewerId: undefined as number | undefined,
  tags: '',
});

// 计算属性
const isEdit = computed(() => !!props.taskData?.id);
const dialogTitle = computed(() => (isEdit.value ? '编辑任务' : '创建任务'));

// 表单验证规则
const formRules: FormRules = {
  title: [
    { required: true, message: '请输入任务标题', trigger: 'blur' },
    { min: 1, max: 200, message: '长度在 1 到 200 个字符', trigger: 'blur' },
  ],
  priority: [{ required: true, message: '请选择优先级', trigger: 'change' }],
  plannedEndTime: [
    { required: true, message: '请选择计划完成时间', trigger: 'change' },
  ],
};

// 方法
const loadUserList = async () => {
  try {
    const response = await getAllUsers();
    userList.value = response.data?.list || [];
  } catch (error) {
    console.error('加载用户列表失败', error);
  }
};

const resetForm = () => {
  formData.value = {
    title: '',
    description: '',
    priority: 'medium',
    plannedStartTime: '',
    plannedEndTime: '',
    estimatedHours: undefined,
    assigneeId: undefined,
    reviewerId: undefined,
    tags: '',
  };
  formRef.value?.resetFields();
};

const handleClose = () => {
  emit('update:visible', false);
  resetForm();
};

const handleSubmit = async () => {
  if (!formRef.value) return;

  await formRef.value.validate(async valid => {
    if (!valid) return;

    submitLoading.value = true;
    try {
      const submitData = {
        ...formData.value,
        // 处理空值
        estimatedHours: formData.value.estimatedHours || undefined,
        assigneeId: formData.value.assigneeId || undefined,
        reviewerId: formData.value.reviewerId || undefined,
      };

      if (isEdit.value) {
        await updateTask(props.taskData.id, submitData);
        ElMessage.success('任务更新成功');
      } else {
        await createTask(submitData);
        ElMessage.success('任务创建成功');
      }

      emit('success');
      handleClose();
    } catch (error) {
      ElMessage.error(isEdit.value ? '任务更新失败' : '任务创建失败');
      console.error(error);
    } finally {
      submitLoading.value = false;
    }
  });
};

// 智能推荐执行人
const recommendExecutor = async () => {
  try {
    const response = await recommendAssignees({
      title: formData.value.title,
      description: formData.value.description,
      tags: formData.value.tags,
    });

    const recommendations = response.data || [];
    if (recommendations.length > 0) {
      ElMessage.info(
        `推荐执行人: ${recommendations[0].userName} (${recommendations[0].matchScore}%)`
      );
      // 可以自动填充推荐的第一个执行人
      // formData.value.assigneeId = recommendations[0].userId;
    }
  } catch (error) {
    console.error('获取推荐失败', error);
  }
};

// 监听任务数据变化
watch(
  () => props.taskData,
  newVal => {
    if (newVal) {
      formData.value = {
        title: newVal.title || '',
        description: newVal.description || '',
        priority: newVal.priority || 'medium',
        plannedStartTime: newVal.plannedStartTime || '',
        plannedEndTime: newVal.plannedEndTime || '',
        estimatedHours: newVal.estimatedHours || undefined,
        assigneeId: newVal.assigneeId || undefined,
        reviewerId: newVal.reviewerId || undefined,
        tags: newVal.tags || '',
      };
    } else {
      resetForm();
    }
  },
  { immediate: true }
);

// 组件挂载
onMounted(() => {
  loadUserList();
});
</script>

<style scoped lang="scss">
.unit {
  margin-left: 8px;
  color: #606266;
  font-size: 14px;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}
</style>
