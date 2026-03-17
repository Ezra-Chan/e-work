<!--
 * @Author: chenxin559
 * @Date: 2025-08-12
 * @Description: 部门管理
-->
<template>
  <div class="department-manage">
    <!-- 操作按钮 -->
    <el-card class="table-card">
      <template #header>
        <div class="card-header">
          <span>部门列表</span>
          <el-button type="primary" @click="handleAdd">新增部门</el-button>
        </div>
      </template>

      <!-- 部门树形列表 -->
      <el-table
        :data="departmentTree"
        v-loading="loading"
        row-key="id"
        border
        :tree-props="{ children: 'children', hasChildren: 'hasChildren' }"
      >
        <el-table-column prop="name" label="部门名称" width="200" />
        <el-table-column prop="email" label="部门邮箱" width="200" />
        <el-table-column prop="manager" label="部门负责人" width="120">
          <template #default="{ row }">
            {{ row.manager?.realName || '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="parentId" label="上级部门" width="120">
          <template #default="{ row }">
            {{ row.parent?.name || '顶级部门' }}
          </template>
        </el-table-column>
        <el-table-column prop="sort" label="排序" width="80" />
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link @click="handleEdit(row)"
              >编辑</el-button
            >
            <el-button type="success" link @click="handleAddChild(row)"
              >添加子部门</el-button
            >
            <el-button type="danger" link @click="handleDelete(row)"
              >删除</el-button
            >
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 部门表单对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="500px"
      destroy-on-close
    >
      <el-form
        ref="deptFormRef"
        :model="deptForm"
        :rules="deptRules"
        label-width="100px"
      >
        <el-form-item label="上级部门">
          <el-tree-select
            v-model="deptForm.parentId"
            :data="treeSelectData"
            :props="{ label: 'name', value: 'id', children: 'children' }"
            placeholder="请选择上级部门"
            check-strictly
            clearable
            :render-after-expand="false"
          />
        </el-form-item>
        <el-form-item label="部门名称" prop="name">
          <el-input v-model="deptForm.name" placeholder="请输入部门名称" />
        </el-form-item>
        <el-form-item label="部门邮箱">
          <el-input v-model="deptForm.email" placeholder="请输入部门邮箱" />
        </el-form-item>
        <el-form-item label="部门负责人">
          <el-select
            v-model="deptForm.managerId"
            placeholder="请选择部门负责人"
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
        <el-form-item label="排序">
          <el-input-number v-model="deptForm.sort" :min="0" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit" :loading="submitLoading"
          >确定</el-button
        >
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts" name="DepartmentManage">
import { ElMessage, ElMessageBox, FormInstance, FormRules } from 'element-plus';
import {
  getAllDepartments,
  createDepartment,
  updateDepartment,
  deleteDepartment,
} from 'api/modules/department';
import { getAllUsers } from 'api/modules/user';

// 列表数据
const departmentList = ref<IDepartment[]>([]);
const departmentTree = ref<IDepartment[]>([]);
const userList = ref<IUserInfo[]>([]);
const loading = ref(false);

// 对话框
const dialogVisible = ref(false);
const dialogTitle = ref('');
const isEdit = ref(false);
const isAddChild = ref(false);
const submitLoading = ref(false);
const deptFormRef = ref<FormInstance>();

// 表单
const deptForm = reactive({
  id: undefined as number | undefined,
  parentId: undefined as number | undefined,
  name: '',
  email: '',
  managerId: undefined as number | undefined,
  sort: 0,
});

// 表单验证
const deptRules = reactive<FormRules>({
  name: [{ required: true, message: '请输入部门名称', trigger: 'blur' }],
});

// 树形选择器数据
const treeSelectData = computed(() => {
  return [
    {
      id: 0,
      name: '顶级部门',
      children: departmentTree.value,
    },
  ];
});

// 获取数据
const fetchData = async () => {
  loading.value = true;
  try {
    const res = await getAllDepartments();
    if (res.data) {
      departmentList.value = res.data;
      departmentTree.value = buildTree(res.data);
    }
  } catch (error) {
    console.error('获取部门列表失败:', error);
  } finally {
    loading.value = false;
  }
};

// 获取用户列表
const fetchUsers = async () => {
  try {
    const res = await getAllUsers();
    if (res.data) {
      userList.value = res.data;
    }
  } catch (error) {
    console.error('获取用户列表失败:', error);
  }
};

// 构建树形结构
const buildTree = (list: IDepartment[]): IDepartment[] => {
  const map: Record<number, IDepartment> = {};
  const result: IDepartment[] = [];

  list.forEach(item => {
    map[item.id] = { ...item, children: [] };
  });

  list.forEach(item => {
    if (item.parentId === null || item.parentId === 0) {
      result.push(map[item.id]);
    } else {
      const parent = map[item.parentId];
      if (parent) {
        parent.children = parent.children || [];
        parent.children.push(map[item.id]);
      }
    }
  });

  return result;
};

// 新增
const handleAdd = () => {
  isEdit.value = false;
  isAddChild.value = false;
  dialogTitle.value = '新增部门';
  deptForm.id = undefined;
  deptForm.parentId = undefined;
  deptForm.name = '';
  deptForm.email = '';
  deptForm.managerId = undefined;
  deptForm.sort = 0;
  dialogVisible.value = true;
};

// 添加子部门
const handleAddChild = (row: IDepartment) => {
  isEdit.value = false;
  isAddChild.value = true;
  dialogTitle.value = '添加子部门';
  deptForm.id = undefined;
  deptForm.parentId = row.id;
  deptForm.name = '';
  deptForm.email = '';
  deptForm.managerId = undefined;
  deptForm.sort = 0;
  dialogVisible.value = true;
};

// 编辑
const handleEdit = (row: IDepartment) => {
  isEdit.value = true;
  isAddChild.value = false;
  dialogTitle.value = '编辑部门';
  deptForm.id = row.id;
  deptForm.parentId = row.parentId;
  deptForm.name = row.name;
  deptForm.email = row.email;
  deptForm.managerId = row.manager?.id;
  deptForm.sort = row.sort;
  dialogVisible.value = true;
};

// 提交
const handleSubmit = async () => {
  if (!deptFormRef.value) return;
  await deptFormRef.value.validate(async valid => {
    if (valid) {
      submitLoading.value = true;
      try {
        const data = { ...deptForm };
        if (isEdit.value) {
          await updateDepartment(deptForm.id!, data);
          ElMessage.success('更新成功');
        } else {
          await createDepartment(data);
          ElMessage.success('新增成功');
        }
        dialogVisible.value = false;
        fetchData();
      } catch (error: any) {
        ElMessage.error(error.message || '操作失败');
      } finally {
        submitLoading.value = false;
      }
    }
  });
};

// 删除
const handleDelete = async (row: IDepartment) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除部门「${row.name}」吗？${
        row.children?.length ? '该部门下有子部门，删除后子部门也将被删除！' : ''
      }`,
      '警告',
      { type: 'warning' }
    );
    await deleteDepartment(row.id);
    ElMessage.success('删除成功');
    fetchData();
  } catch (error) {
    // 用户取消
  }
};

// 初始化
onMounted(() => {
  fetchData();
  fetchUsers();
});
</script>

<style lang="less" scoped>
.department-manage {
  padding: 20px;

  .table-card {
    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
  }
}
</style>
