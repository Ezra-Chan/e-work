<!--
 * @Author: chenxin559
 * @Date: 2025-08-12 16:34:46
 * @LastEditors: chenxin559
 * @LastEditTime: 2025-08-12 16:35:00
 * @Description: 用户管理
-->
<template>
  <div class="user-manage">
    <!-- 搜索区域 -->
    <el-card class="search-card">
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="姓名">
          <el-input
            v-model="searchForm.realName"
            placeholder="请输入姓名"
            clearable
          />
        </el-form-item>
        <el-form-item label="登录名">
          <el-input
            v-model="searchForm.loginName"
            placeholder="请输入登录名"
            clearable
          />
        </el-form-item>
        <el-form-item label="部门">
          <el-select
            v-model="searchForm.departmentId"
            placeholder="请选择部门"
            clearable
          >
            <el-option
              v-for="dept in departmentList"
              :key="dept.id"
              :label="dept.name"
              :value="dept.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="岗位">
          <el-select
            v-model="searchForm.positionId"
            placeholder="请选择岗位"
            clearable
          >
            <el-option
              v-for="pos in positionList"
              :key="pos.id"
              :label="pos.name"
              :value="pos.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select
            v-model="searchForm.enabled"
            placeholder="请选择状态"
            clearable
          >
            <el-option label="启用" :value="true" />
            <el-option label="禁用" :value="false" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">查询</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 操作按钮 -->
    <el-card class="table-card">
      <template #header>
        <div class="card-header">
          <span>用户列表</span>
          <el-button type="primary" @click="handleAdd">新增用户</el-button>
        </div>
      </template>

      <!-- 用户列表 -->
      <el-table :data="userList" v-loading="loading" border stripe>
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="avatar" label="头像" width="80">
          <template #default="{ row }">
            <el-avatar :src="row.avatar" :size="40">
              {{ row.realName?.charAt(0) }}
            </el-avatar>
          </template>
        </el-table-column>
        <el-table-column prop="realName" label="姓名" width="100" />
        <el-table-column prop="loginName" label="登录名" width="120" />
        <el-table-column prop="sex" label="性别" width="60" />
        <el-table-column prop="phoneNumber" label="手机号" width="130" />
        <el-table-column prop="email" label="邮箱" width="180" />
        <el-table-column prop="department" label="部门" width="120">
          <template #default="{ row }">
            {{ row.department?.name || '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="position" label="岗位" width="120">
          <template #default="{ row }">
            {{ row.position?.name || '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="role" label="角色" width="100">
          <template #default="{ row }">
            {{ row.role?.name || '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="enabled" label="状态" width="80">
          <template #default="{ row }">
            <el-tag :type="row.enabled ? 'success' : 'danger'">
              {{ row.enabled ? '启用' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="入职日期" width="120">
          <template #default="{ row }">
            {{ formatDate(row.createTime) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link @click="handleEdit(row)"
              >编辑</el-button
            >
            <el-button type="success" link @click="handleEnable(row)">
              {{ row.enabled ? '禁用' : '启用' }}
            </el-button>
            <el-button type="danger" link @click="handleDelete(row)"
              >删除</el-button
            >
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination">
        <el-pagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.pageSize"
          :total="pagination.total"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>

    <!-- 用户表单对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="700px"
      destroy-on-close
    >
      <el-form
        ref="userFormRef"
        :model="userForm"
        :rules="userRules"
        label-width="100px"
      >
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="姓名" prop="realName">
              <el-input v-model="userForm.realName" placeholder="请输入姓名" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="性别" prop="sex">
              <el-select v-model="userForm.sex" placeholder="请选择性别">
                <el-option label="男" value="男" />
                <el-option label="女" value="女" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="登录名" prop="loginName">
              <el-input
                v-model="userForm.loginName"
                placeholder="请输入登录名"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="密码" prop="password" v-if="!isEdit">
              <el-input
                v-model="userForm.password"
                type="password"
                placeholder="请输入密码"
                show-password
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="手机号" prop="phoneNumber">
              <el-input
                v-model="userForm.phoneNumber"
                placeholder="请输入手机号"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="邮箱" prop="email">
              <el-input v-model="userForm.email" placeholder="请输入邮箱" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="身份证号" prop="idCard">
              <el-input
                v-model="userForm.idCard"
                placeholder="请输入身份证号"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="银行卡号" prop="bankCard">
              <el-input
                v-model="userForm.bankCard"
                placeholder="请输入银行卡号"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="部门" prop="departmentId">
              <el-select
                v-model="userForm.departmentId"
                placeholder="请选择部门"
                @change="handleDepartmentChange"
              >
                <el-option
                  v-for="dept in departmentList"
                  :key="dept.id"
                  :label="dept.name"
                  :value="dept.id"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="岗位" prop="positionId">
              <el-select v-model="userForm.positionId" placeholder="请选择岗位">
                <el-option
                  v-for="pos in positionList"
                  :key="pos.id"
                  :label="pos.name"
                  :value="pos.id"
                />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="角色" prop="roleId">
              <el-select v-model="userForm.roleId" placeholder="请选择角色">
                <el-option
                  v-for="role in roleList"
                  :key="role.id"
                  :label="role.name"
                  :value="role.id"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="上级">
              <el-select
                v-model="userForm.leaderId"
                placeholder="请选择上级"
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
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="学历">
              <el-select v-model="userForm.education" placeholder="请选择学历">
                <el-option
                  v-for="edu in educationList"
                  :key="edu"
                  :label="edu"
                  :value="edu"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="入职日期">
              <el-date-picker
                v-model="userForm.createTime"
                type="date"
                placeholder="选择日期"
                value-format="YYYY-MM-DD"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="民族">
              <el-select
                v-model="userForm.nationId"
                placeholder="请选择民族"
                clearable
              >
                <el-option
                  v-for="nation in nationList"
                  :key="nation.id"
                  :label="nation.name"
                  :value="nation.id"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="籍贯">
              <el-input
                v-model="userForm.nativePlace"
                placeholder="请输入籍贯"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="通讯地址">
              <el-input
                v-model="userForm.address"
                placeholder="请输入通讯地址"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="个性签名">
              <el-input
                v-model="userForm.signature"
                placeholder="请输入个性签名"
              />
            </el-form-item>
          </el-col>
        </el-row>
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

<script setup lang="ts" name="UserManage">
import { ElMessage, ElMessageBox, FormInstance, FormRules } from 'element-plus';
import {
  getAllUsers,
  register,
  updateUser,
  deleteUser,
  disableUser,
  getNation,
} from 'api/modules/user';
import { getAllDepartments } from 'api/modules/department';
import { getAllPositions } from 'api/modules/position';
import { getAllRoles } from 'api/modules/role';

// 搜索表单
const searchForm = reactive({
  realName: '',
  loginName: '',
  departmentId: undefined as number | undefined,
  positionId: undefined as number | undefined,
  enabled: undefined as boolean | undefined,
});

// 分页
const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0,
});

// 列表数据
const userList = ref<IUserInfo[]>([]);
const departmentList = ref<IDepartment[]>([]);
const positionList = ref<IPosition[]>([]);
const roleList = ref<IRole[]>([]);
const nationList = ref<{ id: number; name: string }[]>([]);
const loading = ref(false);

// 对话框
const dialogVisible = ref(false);
const dialogTitle = ref('');
const isEdit = ref(false);
const submitLoading = ref(false);
const userFormRef = ref<FormInstance>();

// 用户表单
const userForm = reactive({
  id: undefined as number | undefined,
  realName: '',
  sex: '男',
  loginName: '',
  password: '',
  phoneNumber: '',
  email: '',
  idCard: '',
  bankCard: '',
  departmentId: undefined as number | undefined,
  positionId: undefined as number | undefined,
  roleId: undefined as number | undefined,
  leaderId: undefined as number | undefined,
  education: '',
  createTime: '',
  nationId: undefined as number | undefined,
  nativePlace: '',
  address: '',
  signature: '',
});

// 学历列表
const educationList = [
  '无',
  '小学',
  '初中',
  '中专',
  '高中',
  '大专',
  '本科',
  '硕士',
  '博士',
  '其它',
];

// 表单验证
const userRules = reactive<FormRules>({
  realName: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
  sex: [{ required: true, message: '请选择性别', trigger: 'change' }],
  loginName: [{ required: true, message: '请输入登录名', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }],
  idCard: [{ required: true, message: '请输入身份证号', trigger: 'blur' }],
  bankCard: [{ required: true, message: '请输入银行卡号', trigger: 'blur' }],
});

// 获取数据
const fetchData = async () => {
  loading.value = true;
  try {
    const params = {
      ...searchForm,
      page: pagination.page,
      pageSize: pagination.pageSize,
    };
    const res = await getAllUsers();
    if (res.data) {
      // 简单过滤，实际应后端分页
      let filteredList = [...res.data];
      if (searchForm.realName) {
        filteredList = filteredList.filter(u =>
          u.realName?.includes(searchForm.realName)
        );
      }
      if (searchForm.loginName) {
        filteredList = filteredList.filter(u =>
          u.loginName?.includes(searchForm.loginName)
        );
      }
      if (searchForm.departmentId) {
        filteredList = filteredList.filter(
          u => u.department?.id === searchForm.departmentId
        );
      }
      if (searchForm.positionId) {
        filteredList = filteredList.filter(
          u => u.position?.id === searchForm.positionId
        );
      }
      if (searchForm.enabled !== undefined) {
        filteredList = filteredList.filter(
          u => u.enabled === searchForm.enabled
        );
      }
      pagination.total = filteredList.length;
      userList.value = filteredList.slice(
        (pagination.page - 1) * pagination.pageSize,
        pagination.page * pagination.pageSize
      );
    }
  } catch (error) {
    console.error('获取用户列表失败:', error);
  } finally {
    loading.value = false;
  }
};

// 获取部门列表
const fetchDepartments = async () => {
  try {
    const res = await getAllDepartments();
    if (res.data) {
      departmentList.value = res.data;
    }
  } catch (error) {
    console.error('获取部门列表失败:', error);
  }
};

// 获取岗位列表
const fetchPositions = async () => {
  try {
    const res = await getAllPositions();
    if (res.data) {
      positionList.value = res.data;
    }
  } catch (error) {
    console.error('获取岗位列表失败:', error);
  }
};

// 获取角色列表
const fetchRoles = async () => {
  try {
    const res = await getAllRoles();
    if (res.data) {
      roleList.value = res.data;
    }
  } catch (error) {
    console.error('获取角色列表失败:', error);
  }
};

// 获取民族列表
const fetchNations = async () => {
  try {
    const res = await getNation();
    if (res.data) {
      nationList.value = res.data;
    }
  } catch (error) {
    console.error('获取民族列表失败:', error);
  }
};

// 搜索
const handleSearch = () => {
  pagination.page = 1;
  fetchData();
};

// 重置
const handleReset = () => {
  Object.keys(searchForm).forEach(key => {
    (searchForm as any)[key] = undefined;
  });
  handleSearch();
};

// 新增
const handleAdd = () => {
  isEdit.value = false;
  dialogTitle.value = '新增用户';
  Object.keys(userForm).forEach(key => {
    if (key === 'sex') {
      userForm.sex = '男';
    } else {
      (userForm as any)[key] = undefined;
    }
  });
  dialogVisible.value = true;
};

// 编辑
const handleEdit = (row: IUserInfo) => {
  isEdit.value = true;
  dialogTitle.value = '编辑用户';
  Object.keys(userForm).forEach(key => {
    if (key === 'departmentId') {
      userForm.departmentId = row.department?.id;
    } else if (key === 'positionId') {
      userForm.positionId = row.position?.id;
    } else if (key === 'roleId') {
      userForm.roleId = row.role?.id;
    } else if (key === 'leaderId') {
      userForm.leaderId = row.leaderId;
    } else if (key === 'nationId') {
      userForm.nationId = row.nationId;
    } else {
      (userForm as any)[key] = (row as any)[key];
    }
  });
  userForm.id = row.id;
  dialogVisible.value = true;
};

// 提交
const handleSubmit = async () => {
  if (!userFormRef.value) return;
  await userFormRef.value.validate(async valid => {
    if (valid) {
      submitLoading.value = true;
      try {
        if (isEdit.value) {
          await updateUser(userForm.id!, userForm);
          ElMessage.success('更新成功');
        } else {
          await register(userForm);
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

// 启用/禁用
const handleEnable = async (row: IUserInfo) => {
  try {
    await ElMessageBox.confirm(
      `确定要${row.enabled ? '禁用' : '启用'}用户「${row.realName}」吗？`,
      '提示',
      { type: 'warning' }
    );
    await disableUser(row.id);
    ElMessage.success('操作成功');
    fetchData();
  } catch (error) {
    // 用户取消
  }
};

// 删除
const handleDelete = async (row: IUserInfo) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除用户「${row.realName}」吗？此操作不可恢复！`,
      '警告',
      { type: 'error' }
    );
    await deleteUser(row.id);
    ElMessage.success('删除成功');
    fetchData();
  } catch (error) {
    // 用户取消
  }
};

// 分页
const handleSizeChange = (size: number) => {
  pagination.pageSize = size;
  fetchData();
};

const handleCurrentChange = (page: number) => {
  pagination.page = page;
  fetchData();
};

// 部门变化时清空岗位
const handleDepartmentChange = () => {
  userForm.positionId = undefined;
};

// 格式化日期
const formatDate = (date: string | Date) => {
  if (!date) return '-';
  return new Date(date).toLocaleDateString('zh-CN');
};

// 初始化
onMounted(() => {
  fetchData();
  fetchDepartments();
  fetchPositions();
  fetchRoles();
  fetchNations();
});
</script>

<style lang="less" scoped>
.user-manage {
  padding: 20px;

  .search-card {
    margin-bottom: 20px;
  }

  .table-card {
    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
  }

  .pagination {
    margin-top: 20px;
    display: flex;
    justify-content: flex-end;
  }
}
</style>
