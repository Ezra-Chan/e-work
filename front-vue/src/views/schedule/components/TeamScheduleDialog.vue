<template>
  <el-dialog
    v-model="visible"
    :title="dialogTitle"
    width="600px"
    @close="handleClose"
  >
    <el-form ref="formRef" :model="formData" :rules="rules" label-width="100px">
      <el-form-item label="查看范围" prop="dateRange">
        <el-date-picker
          v-model="formData.dateRange"
          type="daterange"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          value-format="YYYY-MM-DD"
          style="width: 100%"
        />
      </el-form-item>

      <el-form-item label="部门" prop="departmentIds">
        <el-select
          v-model="formData.departmentIds"
          multiple
          placeholder="请选择部门"
          style="width: 100%"
        >
          <el-option
            v-for="dept in departments"
            :key="dept.id"
            :label="dept.name"
            :value="dept.id"
          />
        </el-select>
      </el-form-item>

      <el-form-item label="成员" prop="userIds">
        <el-select
          v-model="formData.userIds"
          multiple
          placeholder="请选择成员"
          style="width: 100%"
        >
          <el-option
            v-for="user in users"
            :key="user.id"
            :label="`${user.name} (${user.username})`"
            :value="user.id"
          />
        </el-select>
      </el-form-item>

      <el-form-item label="日程类型" prop="scheduleTypes">
        <el-checkbox-group v-model="formData.scheduleTypes">
          <el-checkbox label="meeting">会议</el-checkbox>
          <el-checkbox label="task">任务</el-checkbox>
          <el-checkbox label="event">事件</el-checkbox>
          <el-checkbox label="reminder">提醒</el-checkbox>
        </el-checkbox-group>
      </el-form-item>
    </el-form>

    <template #footer>
      <span class="dialog-footer">
        <el-button @click="handleClose">取消</el-button>
        <el-button type="primary" @click="handleSubmit">查询</el-button>
      </span>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, computed, reactive, watch } from 'vue';
import { ElMessage } from 'element-plus';
import type { FormInstance, FormRules } from 'element-plus';
import { getTeamSchedule } from '@/api/modules/schedule';

const props = defineProps<{
  modelValue: boolean;
}>();

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void;
  (e: 'success', data: any): void;
}>();

const visible = computed({
  get: () => props.modelValue,
  set: value => emit('update:modelValue', value),
});

const formRef = ref<FormInstance>();
const departments = ref([]);
const users = ref([]);

const formData = reactive({
  dateRange: [] as string[],
  departmentIds: [] as number[],
  userIds: [] as number[],
  scheduleTypes: ['meeting', 'task'] as string[],
});

const rules = reactive<FormRules>({
  dateRange: [{ required: true, message: '请选择日期范围', trigger: 'change' }],
});

const dialogTitle = computed(() => '团队日程概览');

// 获取部门列表
const fetchDepartments = async () => {
  try {
    // 这里应该调用部门API
    departments.value = [
      { id: 1, name: '技术部' },
      { id: 2, name: '产品部' },
      { id: 3, name: '设计部' },
    ];
  } catch (error) {
    console.error('获取部门列表失败:', error);
  }
};

// 获取用户列表
const fetchUsers = async () => {
  try {
    // 这里应该调用用户API
    users.value = [
      { id: 1, name: '张三', username: 'zhangsan' },
      { id: 2, name: '李四', username: 'lisi' },
      { id: 3, name: '王五', username: 'wangwu' },
    ];
  } catch (error) {
    console.error('获取用户列表失败:', error);
  }
};

const handleSubmit = async () => {
  if (!formRef.value) return;

  try {
    await formRef.value.validate();

    const params = {
      startDate: formData.dateRange[0],
      endDate: formData.dateRange[1],
      departmentIds: formData.departmentIds,
      userIds: formData.userIds,
      scheduleTypes: formData.scheduleTypes,
    };

    const result = await getTeamSchedule(params);
    emit('success', result.data);
    handleClose();
    ElMessage.success('查询成功');
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error(error.message || '查询失败');
    }
  }
};

const handleClose = () => {
  formRef.value?.resetFields();
  Object.assign(formData, {
    dateRange: [],
    departmentIds: [],
    userIds: [],
    scheduleTypes: ['meeting', 'task'],
  });
  visible.value = false;
};

watch(visible, val => {
  if (val) {
    fetchDepartments();
    fetchUsers();
  }
});
</script>
