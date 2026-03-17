<!--
 * @Author: chenxin559
 * @Date: 2025-08-12
 * @Description: 菜单管理
-->
<template>
  <div class="menu-manage">
    <!-- 操作按钮 -->
    <el-card class="table-card">
      <template #header>
        <div class="card-header">
          <span>菜单列表</span>
          <div>
            <el-button type="warning" @click="handleForceInit"
              >强制重置菜单</el-button
            >
            <el-button type="success" @click="handleInit">初始化菜单</el-button>
            <el-button type="primary" @click="handleAdd">新增菜单</el-button>
          </div>
        </div>
      </template>

      <!-- 菜单树形列表 -->
      <el-table
        :data="menuTree"
        v-loading="loading"
        row-key="id"
        border
        :tree-props="{ children: 'children', hasChildren: 'hasChildren' }"
      >
        <el-table-column prop="title" label="菜单名称" width="200" />
        <el-table-column prop="icon" label="图标" width="80">
          <template #default="{ row }">
            <svg-icon v-if="row.icon" :icon-class="row.icon" />
          </template>
        </el-table-column>
        <el-table-column prop="path" label="路由路径" width="150" />
        <el-table-column prop="component" label="组件路径" width="150" />
        <el-table-column prop="sort" label="排序" width="80" />
        <el-table-column prop="isShow" label="显示" width="80">
          <template #default="{ row }">
            <el-tag :type="row.isShow ? 'success' : 'info'">
              {{ row.isShow ? '显示' : '隐藏' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="220" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link @click="handleEdit(row)"
              >编辑</el-button
            >
            <el-button type="success" link @click="handleAddChild(row)"
              >添加子菜单</el-button
            >
            <el-button type="danger" link @click="handleDelete(row)"
              >删除</el-button
            >
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 菜单表单对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="600px"
      destroy-on-close
    >
      <el-form
        ref="menuFormRef"
        :model="menuForm"
        :rules="menuRules"
        label-width="100px"
      >
        <el-form-item label="上级菜单">
          <el-tree-select
            v-model="menuForm.parentId"
            :data="treeSelectData"
            :props="{ label: 'title', value: 'id', children: 'children' }"
            placeholder="请选择上级菜单"
            check-strictly
            clearable
            :render-after-expand="false"
          />
        </el-form-item>
        <el-form-item label="菜单类型">
          <el-radio-group v-model="menuForm.menuType">
            <el-radio label="directory">目录</el-radio>
            <el-radio label="menu">菜单</el-radio>
            <el-radio label="button">按钮</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="菜单名称" prop="title">
              <el-input v-model="menuForm.title" placeholder="请输入菜单名称" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="路由名称">
              <el-input v-model="menuForm.name" placeholder="请输入路由名称" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20" v-if="menuForm.menuType !== 'button'">
          <el-col :span="12">
            <el-form-item label="路由路径" prop="path">
              <el-input v-model="menuForm.path" placeholder="请输入路由路径" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="组件路径">
              <el-input
                v-model="menuForm.component"
                placeholder="请输入组件路径"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20" v-if="menuForm.menuType !== 'button'">
          <el-col :span="12">
            <el-form-item label="菜单图标">
              <el-input v-model="menuForm.icon" placeholder="请输入图标名称" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="排序">
              <el-input-number v-model="menuForm.sort" :min="0" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20" v-if="menuForm.menuType !== 'button'">
          <el-col :span="12">
            <el-form-item label="是否显示">
              <el-switch v-model="menuForm.isShow" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="是否缓存">
              <el-switch v-model="menuForm.isKeepAlive" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20" v-if="menuForm.menuType !== 'button'">
          <el-col :span="12">
            <el-form-item label="外链地址">
              <el-input
                v-model="menuForm.isLink"
                placeholder="请输入外链地址"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="是否固定">
              <el-switch v-model="menuForm.isAffix" />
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

<script setup lang="ts" name="MenuManage">
import { ElMessage, ElMessageBox, FormInstance, FormRules } from 'element-plus';
import {
  getAllMenus,
  createMenu,
  updateMenu,
  deleteMenu,
  initMenus,
} from 'api/modules/menu';

// 列表数据
const menuList = ref<IMenu[]>([]);
const menuTree = ref<IMenu[]>([]);
const loading = ref(false);

// 对话框
const dialogVisible = ref(false);
const dialogTitle = ref('');
const isEdit = ref(false);
const isAddChild = ref(false);
const submitLoading = ref(false);
const menuFormRef = ref<FormInstance>();

// 表单
const menuForm = reactive({
  id: undefined as number | undefined,
  parentId: undefined as number | undefined,
  menuType: 'menu' as 'directory' | 'menu' | 'button',
  title: '',
  name: '',
  path: '',
  component: '',
  icon: '',
  sort: 0,
  isShow: true,
  isKeepAlive: true,
  isLink: '',
  isAffix: false,
});

// 表单验证
const menuRules = reactive<FormRules>({
  title: [{ required: true, message: '请输入菜单名称', trigger: 'blur' }],
  path: [{ required: true, message: '请输入路由路径', trigger: 'blur' }],
});

// 树形选择器数据
const treeSelectData = computed(() => {
  return [
    {
      id: 0,
      title: '顶级菜单',
      children: menuTree.value,
    },
  ];
});

// 获取数据
const fetchData = async () => {
  loading.value = true;
  try {
    const res = await getAllMenus();
    if (res.data) {
      menuList.value = res.data;
      menuTree.value = buildTree(res.data);
    }
  } catch (error) {
    console.error('获取菜单列表失败:', error);
  } finally {
    loading.value = false;
  }
};

// 构建树形结构
const buildTree = (list: IMenu[]): IMenu[] => {
  const map: Record<number, IMenu> = {};
  const result: IMenu[] = [];

  list.forEach(item => {
    map[item.id] = { ...item, children: item.children || [] };
  });

  list.forEach(item => {
    if (item.parentId === null || item.parentId === 0 || !item.parentId) {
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

// 初始化菜单
const handleInit = async () => {
  try {
    await ElMessageBox.confirm(
      '确定要初始化菜单数据吗？此操作会添加默认菜单。',
      '提示',
      { type: 'info' }
    );
    const res = await initMenus();
    ElMessage.success(res.message || '初始化成功');
    fetchData();
  } catch (error) {
    // 用户取消
  }
};

// 强制重新初始化菜单
const handleForceInit = async () => {
  try {
    await ElMessageBox.confirm(
      '确定要强制重新初始化菜单吗？此操作会先删除所有现有菜单，然后添加默认菜单！',
      '警告',
      { type: 'warning' }
    );
    const res = await initMenus(true);
    ElMessage.success(res.message || '初始化成功');
    fetchData();
  } catch (error) {
    // 用户取消
  }
};

// 新增
const handleAdd = () => {
  isEdit.value = false;
  isAddChild.value = false;
  dialogTitle.value = '新增菜单';
  menuForm.id = undefined;
  menuForm.parentId = undefined;
  menuForm.menuType = 'menu';
  menuForm.title = '';
  menuForm.name = '';
  menuForm.path = '';
  menuForm.component = '';
  menuForm.icon = '';
  menuForm.sort = 0;
  menuForm.isShow = true;
  menuForm.isKeepAlive = true;
  menuForm.isLink = '';
  menuForm.isAffix = false;
  dialogVisible.value = true;
};

// 添加子菜单
const handleAddChild = (row: IMenu) => {
  isEdit.value = false;
  isAddChild.value = true;
  dialogTitle.value = '添加子菜单';
  menuForm.id = undefined;
  menuForm.parentId = row.id;
  menuForm.menuType = 'menu';
  menuForm.title = '';
  menuForm.name = '';
  menuForm.path = '';
  menuForm.component = '';
  menuForm.icon = '';
  menuForm.sort = 0;
  menuForm.isShow = true;
  menuForm.isKeepAlive = true;
  menuForm.isLink = '';
  menuForm.isAffix = false;
  dialogVisible.value = true;
};

// 编辑
const handleEdit = (row: IMenu) => {
  isEdit.value = true;
  isAddChild.value = false;
  dialogTitle.value = '编辑菜单';
  menuForm.id = row.id;
  menuForm.parentId = row.parentId;
  menuForm.title = row.title;
  menuForm.name = row.name;
  menuForm.path = row.path || '';
  menuForm.component = row.component || '';
  menuForm.icon = row.icon || '';
  menuForm.sort = row.sort || 0;
  menuForm.isShow = row.isShow ?? true;
  menuForm.isKeepAlive = row.isKeepAlive ?? true;
  menuForm.isLink = row.isLink || '';
  menuForm.isAffix = row.isAffix || false;
  menuForm.menuType = row.component ? 'menu' : 'directory';
  dialogVisible.value = true;
};

// 提交
const handleSubmit = async () => {
  if (!menuFormRef.value) return;
  await menuFormRef.value.validate(async valid => {
    if (valid) {
      submitLoading.value = true;
      try {
        if (isEdit.value) {
          await updateMenu(menuForm.id!, menuForm);
          ElMessage.success('更新成功');
        } else {
          await createMenu(menuForm);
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
const handleDelete = async (row: IMenu) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除菜单「${row.title}」吗？${
        row.children?.length ? '该菜单下有子菜单，删除后子菜单也将被删除！' : ''
      }`,
      '警告',
      { type: 'warning' }
    );
    await deleteMenu(row.id);
    ElMessage.success('删除成功');
    fetchData();
  } catch (error) {
    // 用户取消
  }
};

// 初始化
onMounted(() => {
  fetchData();
});
</script>

<style lang="less" scoped>
.menu-manage {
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
