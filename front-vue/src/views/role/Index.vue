<!--
 * @Author: chenxin559
 * @Date: 2025-08-12
 * @Description: 角色管理
-->
<template>
  <div class="role-manage">
    <!-- 操作按钮 -->
    <el-card class="table-card">
      <template #header>
        <div class="card-header">
          <span>角色列表</span>
          <el-button type="primary" @click="handleAdd">新增角色</el-button>
        </div>
      </template>

      <!-- 角色列表 -->
      <el-table :data="roleList" v-loading="loading" border stripe>
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="name" label="角色名称" />
        <el-table-column prop="sort" label="排序" width="100" />
        <el-table-column prop="remark" label="备注" />
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link @click="handleEdit(row)"
              >编辑</el-button
            >
            <el-button type="warning" link @click="handlePermission(row)"
              >权限配置</el-button
            >
            <el-button type="danger" link @click="handleDelete(row)"
              >删除</el-button
            >
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 角色表单对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="500px"
      destroy-on-close
    >
      <el-form
        ref="roleFormRef"
        :model="roleForm"
        :rules="roleRules"
        label-width="100px"
      >
        <el-form-item label="角色名称" prop="name">
          <el-input v-model="roleForm.name" placeholder="请输入角色名称" />
        </el-form-item>
        <el-form-item label="排序">
          <el-input-number v-model="roleForm.sort" :min="0" />
        </el-form-item>
        <el-form-item label="备注">
          <el-input
            v-model="roleForm.remark"
            type="textarea"
            :rows="3"
            placeholder="请输入备注"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit" :loading="submitLoading"
          >确定</el-button
        >
      </template>
    </el-dialog>

    <!-- 权限配置对话框 -->
    <el-dialog
      v-model="permissionVisible"
      title="权限配置"
      width="400px"
      destroy-on-close
    >
      <el-tree
        ref="menuTreeRef"
        :data="menuTree"
        :props="{ label: 'title', children: 'children' }"
        show-checkbox
        node-key="id"
        :default-checked-keys="checkedMenus"
      />
      <template #footer>
        <el-button @click="permissionVisible = false">取消</el-button>
        <el-button
          type="primary"
          @click="handlePermissionSubmit"
          :loading="permissionLoading"
          >确定</el-button
        >
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts" name="RoleManage">
import { ElMessage, ElMessageBox, FormInstance, FormRules } from 'element-plus';
import {
  getAllRoles,
  createRole,
  updateRole,
  deleteRole,
} from 'api/modules/role';
import { getMenuTree } from 'api/modules/menu';

// 列表数据
const roleList = ref<IRole[]>([]);
const menuTree = ref<IMenu[]>([]);
const loading = ref(false);

// 对话框
const dialogVisible = ref(false);
const permissionVisible = ref(false);
const dialogTitle = ref('');
const isEdit = ref(false);
const submitLoading = ref(false);
const permissionLoading = ref(false);
const roleFormRef = ref<FormInstance>();
const menuTreeRef = ref();

// 当前编辑的角色
const currentRoleId = ref<number>();
const checkedMenus = ref<number[]>([]);

// 表单
const roleForm = reactive({
  id: undefined as number | undefined,
  name: '',
  sort: 0,
  remark: '',
});

// 表单验证
const roleRules = reactive<FormRules>({
  name: [{ required: true, message: '请输入角色名称', trigger: 'blur' }],
});

// 获取数据
const fetchData = async () => {
  loading.value = true;
  try {
    const res = await getAllRoles();
    if (res.data) {
      roleList.value = res.data.sort(
        (a: IRole, b: IRole) => (a.sort || 0) - (b.sort || 0)
      );
    }
  } catch (error) {
    console.error('获取角色列表失败:', error);
  } finally {
    loading.value = false;
  }
};

// 获取菜单树
const fetchMenus = async () => {
  try {
    const res = await getMenuTree();
    if (res.data) {
      menuTree.value = res.data;
    }
  } catch (error) {
    console.error('获取菜单列表失败:', error);
  }
};

// 新增
const handleAdd = () => {
  isEdit.value = false;
  dialogTitle.value = '新增角色';
  roleForm.id = undefined;
  roleForm.name = '';
  roleForm.sort = 0;
  roleForm.remark = '';
  dialogVisible.value = true;
};

// 编辑
const handleEdit = (row: IRole) => {
  isEdit.value = true;
  dialogTitle.value = '编辑角色';
  roleForm.id = row.id;
  roleForm.name = row.name;
  roleForm.sort = row.sort || 0;
  roleForm.remark = row.remark || '';
  dialogVisible.value = true;
};

// 提交
const handleSubmit = async () => {
  if (!roleFormRef.value) return;
  await roleFormRef.value.validate(async valid => {
    if (valid) {
      submitLoading.value = true;
      try {
        if (isEdit.value) {
          await updateRole(roleForm.id!, roleForm);
          ElMessage.success('更新成功');
        } else {
          await createRole(roleForm);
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

// 权限配置
const handlePermission = async (row: IRole) => {
  currentRoleId.value = row.id;
  // TODO: 获取角色已有权限
  checkedMenus.value = [];
  permissionVisible.value = true;
};

// 权限提交
const handlePermissionSubmit = async () => {
  if (!menuTreeRef.value) return;
  const checkedKeys = menuTreeRef.value.getCheckedKeys();
  const halfCheckedKeys = menuTreeRef.value.getHalfCheckedKeys();
  const allKeys = [...checkedKeys, ...halfCheckedKeys];

  permissionLoading.value = true;
  try {
    // TODO: 调用API保存权限
    console.log('保存权限:', allKeys);
    ElMessage.success('权限配置成功');
    permissionVisible.value = false;
  } catch (error: any) {
    ElMessage.error(error.message || '操作失败');
  } finally {
    permissionLoading.value = false;
  }
};

// 删除
const handleDelete = async (row: IRole) => {
  try {
    await ElMessageBox.confirm(`确定要删除角色「${row.name}」吗？`, '警告', {
      type: 'warning',
    });
    await deleteRole(row.id);
    ElMessage.success('删除成功');
    fetchData();
  } catch (error) {
    // 用户取消
  }
};

// 初始化
onMounted(() => {
  fetchData();
  fetchMenus();
});
</script>

<style lang="less" scoped>
.role-manage {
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
