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
      <el-form-item label="日程标题" prop="title">
        <el-input
          v-model="formData.title"
          placeholder="请输入日程标题"
          maxlength="200"
          show-word-limit
        />
      </el-form-item>

      <el-form-item label="日程类型" prop="type">
        <el-select
          v-model="formData.type"
          placeholder="请选择日程类型"
          style="width: 100%"
        >
          <el-option label="任务相关" value="task" />
          <el-option label="会议" value="meeting" />
          <el-option label="事件/活动" value="event" />
          <el-option label="提醒事项" value="reminder" />
        </el-select>
      </el-form-item>

      <el-form-item label="日程状态" prop="status">
        <el-select
          v-model="formData.status"
          placeholder="请选择日程状态"
          style="width: 100%"
        >
          <el-option label="待处理" value="pending" />
          <el-option label="已确认" value="confirmed" />
          <el-option label="已取消" value="cancelled" />
          <el-option label="已完成" value="completed" />
        </el-select>
      </el-form-item>

      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="开始时间" prop="startTime">
            <el-date-picker
              v-model="formData.startTime"
              type="datetime"
              placeholder="请选择开始时间"
              style="width: 100%"
              value-format="YYYY-MM-DD HH:mm:ss"
              :disabled-date="disabledStartDate"
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="结束时间" prop="endTime">
            <el-date-picker
              v-model="formData.endTime"
              type="datetime"
              placeholder="请选择结束时间"
              style="width: 100%"
              value-format="YYYY-MM-DD HH:mm:ss"
              :disabled-date="disabledEndDate"
            />
          </el-form-item>
        </el-col>
      </el-row>

      <el-form-item label="全天事件" prop="isAllDay">
        <el-switch v-model="formData.isAllDay" />
      </el-form-item>

      <el-form-item label="重复设置" prop="recurrenceType">
        <el-select
          v-model="formData.recurrenceType"
          placeholder="是否重复"
          style="width: 100%"
        >
          <el-option label="不重复" value="none" />
          <el-option label="每天" value="daily" />
          <el-option label="每周" value="weekly" />
          <el-option label="每月" value="monthly" />
          <el-option label="每年" value="yearly" />
        </el-select>
      </el-form-item>

      <el-row v-if="formData.recurrenceType !== 'none'" :gutter="20">
        <el-col :span="12">
          <el-form-item label="重复间隔">
            <el-input-number
              v-model="formData.recurrenceInterval"
              :min="1"
              :max="100"
              controls-position="right"
              style="width: 100%"
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="结束日期">
            <el-date-picker
              v-model="formData.recurrenceEndDate"
              type="date"
              placeholder="重复结束日期"
              style="width: 100%"
              value-format="YYYY-MM-DD"
            />
          </el-form-item>
        </el-col>
      </el-row>

      <el-form-item label="参与者" prop="participantIds">
        <el-select
          v-model="formData.participantIds"
          multiple
          filterable
          placeholder="请选择参与者"
          style="width: 100%"
        >
          <el-option
            v-for="user in userList"
            :key="user.id"
            :label="user.realName"
            :value="user.id.toString()"
          />
        </el-select>
      </el-form-item>

      <el-form-item label="地点" prop="location">
        <el-input v-model="formData.location" placeholder="请输入地点" />
      </el-form-item>

      <el-form-item label="提醒设置" prop="reminderMinutes">
        <el-select
          v-model="formData.reminderMinutes"
          placeholder="提醒时间"
          style="width: 100%"
        >
          <el-option label="无提醒" :value="0" />
          <el-option label="5分钟前" :value="5" />
          <el-option label="15分钟前" :value="15" />
          <el-option label="30分钟前" :value="30" />
          <el-option label="1小时前" :value="60" />
          <el-option label="1天前" :value="1440" />
        </el-select>
      </el-form-item>

      <el-form-item label="私有日程" prop="isPrivate">
        <el-switch v-model="formData.isPrivate" />
        <span class="tip-text">开启后其他人无法查看此日程</span>
      </el-form-item>

      <el-form-item label="日程描述" prop="description">
        <el-input
          v-model="formData.description"
          type="textarea"
          :rows="4"
          placeholder="请输入日程详细描述"
          maxlength="1000"
          show-word-limit
        />
      </el-form-item>
    </el-form>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="handleClose">取消</el-button>
        <el-button @click="checkConflicts" :loading="conflictLoading">
          检查冲突
        </el-button>
        <el-button
          type="primary"
          @click="handleSubmit"
          :loading="submitLoading"
        >
          {{ isEdit ? '更新' : '创建' }}
        </el-button>
      </div>
    </template>

    <!-- 冲突提示 -->
    <el-alert
      v-if="conflicts.length > 0"
      title="时间冲突提醒"
      type="warning"
      :closable="false"
      style="margin-top: 20px"
    >
      <template #default>
        <div class="conflict-list">
          <div
            v-for="conflict in conflicts"
            :key="conflict.id"
            class="conflict-item"
          >
            <strong>{{ conflict.title }}</strong>
            <span
              >{{ formatDate(conflict.startTime) }} -
              {{ formatDate(conflict.endTime) }}</span
            >
          </div>
        </div>
      </template>
    </el-alert>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue';
import { ElMessage, FormInstance, FormRules } from 'element-plus';
import {
  createSchedule,
  updateSchedule,
  checkConflicts as apiCheckConflicts,
} from '@/api/modules/schedule';
import { getAllUsers } from '@/api/modules/user';

// Props
const props = defineProps<{
  visible: boolean;
  scheduleData: any;
}>();

// Emits
const emit = defineEmits<{
  'update:visible': [value: boolean];
  success: [];
}>();

// 响应式数据
const formRef = ref<FormInstance>();
const submitLoading = ref(false);
const conflictLoading = ref(false);
const userList = ref<any[]>([]);
const conflicts = ref<any[]>([]);

// 表单数据
const formData = ref({
  title: '',
  type: 'task',
  status: 'pending',
  startTime: '',
  endTime: '',
  isAllDay: false,
  recurrenceType: 'none',
  recurrenceInterval: 1,
  recurrenceEndDate: '',
  participantIds: [] as string[],
  location: '',
  reminderMinutes: 0,
  isPrivate: false,
  description: '',
});

// 计算属性
const isEdit = computed(() => !!props.scheduleData?.id);
const dialogTitle = computed(() => (isEdit.value ? '编辑日程' : '创建日程'));

// 表单验证规则
const formRules: FormRules = {
  title: [
    { required: true, message: '请输入日程标题', trigger: 'blur' },
    { min: 1, max: 200, message: '长度在 1 到 200 个字符', trigger: 'blur' },
  ],
  type: [{ required: true, message: '请选择日程类型', trigger: 'change' }],
  status: [{ required: true, message: '请选择日程状态', trigger: 'change' }],
  startTime: [{ required: true, message: '请选择开始时间', trigger: 'change' }],
  endTime: [{ required: true, message: '请选择结束时间', trigger: 'change' }],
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
    type: 'task',
    status: 'pending',
    startTime: '',
    endTime: '',
    isAllDay: false,
    recurrenceType: 'none',
    recurrenceInterval: 1,
    recurrenceEndDate: '',
    participantIds: [],
    location: '',
    reminderMinutes: 0,
    isPrivate: false,
    description: '',
  };
  conflicts.value = [];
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

    // 检查时间逻辑
    if (
      new Date(formData.value.startTime) >= new Date(formData.value.endTime)
    ) {
      ElMessage.error('开始时间必须早于结束时间');
      return;
    }

    submitLoading.value = true;
    try {
      const submitData = {
        ...formData.value,
        participantIds:
          formData.value.participantIds.length > 0
            ? formData.value.participantIds
            : undefined,
      };

      if (isEdit.value) {
        await updateSchedule(props.scheduleData.id, submitData);
        ElMessage.success('日程更新成功');
      } else {
        await createSchedule(submitData);
        ElMessage.success('日程创建成功');
      }

      emit('success');
      handleClose();
    } catch (error) {
      ElMessage.error(isEdit.value ? '日程更新失败' : '日程创建失败');
      console.error(error);
    } finally {
      submitLoading.value = false;
    }
  });
};

const checkConflicts = async () => {
  if (!formData.value.startTime || !formData.value.endTime) {
    ElMessage.warning('请先选择时间');
    return;
  }

  conflictLoading.value = true;
  try {
    const params: any = {
      startTime: formData.value.startTime,
      endTime: formData.value.endTime,
    };

    if (isEdit.value) {
      params.excludeId = props.scheduleData.id;
    }

    const response = await apiCheckConflicts(params);
    conflicts.value = response.data || [];

    if (conflicts.value.length > 0) {
      ElMessage.warning(`检测到 ${conflicts.value.length} 个时间冲突`);
    } else {
      ElMessage.success('无时间冲突');
    }
  } catch (error) {
    ElMessage.error('冲突检测失败');
    console.error(error);
  } finally {
    conflictLoading.value = false;
  }
};

const disabledStartDate = (date: Date) => {
  if (!formData.value.endTime) return false;
  return date.getTime() > new Date(formData.value.endTime).getTime();
};

const disabledEndDate = (date: Date) => {
  if (!formData.value.startTime) return false;
  return date.getTime() < new Date(formData.value.startTime).getTime();
};

const formatDate = (dateString: string) => {
  if (!dateString) return '';
  return new Date(dateString).toLocaleString('zh-CN');
};

// 监听日程数据变化
watch(
  () => props.scheduleData,
  newVal => {
    if (newVal) {
      formData.value = {
        title: newVal.title || '',
        type: newVal.type || 'task',
        status: newVal.status || 'pending',
        startTime: newVal.startTime || '',
        endTime: newVal.endTime || '',
        isAllDay: newVal.isAllDay || false,
        recurrenceType: newVal.recurrenceType || 'none',
        recurrenceInterval: newVal.recurrenceInterval || 1,
        recurrenceEndDate: newVal.recurrenceEndDate || '',
        participantIds: newVal.participantIds
          ? newVal.participantIds.split(',')
          : [],
        location: newVal.location || '',
        reminderMinutes: newVal.reminderMinutes || 0,
        isPrivate: newVal.isPrivate || false,
        description: newVal.description || '',
      };
      conflicts.value = [];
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
.tip-text {
  margin-left: 10px;
  color: #909399;
  font-size: 12px;
}

.conflict-list {
  margin-top: 10px;

  .conflict-item {
    padding: 8px 0;
    border-bottom: 1px solid #eee;

    &:last-child {
      border-bottom: none;
    }

    strong {
      display: block;
      margin-bottom: 4px;
    }

    span {
      color: #606266;
      font-size: 12px;
    }
  }
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}
</style>
