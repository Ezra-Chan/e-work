<!--
 * @Author: chenxin559
 * @Date: 2025-08-12
 * @Description: 岗位管理
-->
<template>
  <div class="position-manage">
    <!-- 操作按钮 -->
    <el-card class="table-card">
      <template #header>
        <div class="card-header">
          <span>岗位列表</span>
          <el-button type="primary" @click="handleAdd">新增岗位</el-button>
        </div>
      </template>

      <!-- 岗位列表 -->
      <el-table :data="positionList" v-loading="loading" border stripe>
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="name" label="岗位名称" />
        <el-table-column prop="sort" label="排序" width="100" />
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link @click="handleEdit(row)"
              >编辑</el-button
            >
            <el-button type="danger" link @click="handleDelete(row)"
              >删除</el-button
            >
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 岗位表单对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="500px"
      destroy-on-close
    >
      <el-form
        ref="posFormRef"
        :model="posForm"
        :rules="posRules"
        label-width="100px"
      >
        <el-form-item label="岗位名称" prop="name">
          <el-input v-model="posForm.name" placeholder="请输入岗位名称" />
        </el-form-item>
        <el-form-item label="排序">
          <el-input-number v-model="posForm.sort" :min="0" />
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

<script setup lang="ts" name="PositionManage">
import { ElMessage, ElMessageBox, FormInstance, FormRules } from 'element-plus';
import {
  getAllPositions,
  createPosition,
  updatePosition,
  deletePosition,
} from 'api/modules/position';

// 列表数据
const positionList = ref<IPosition[]>([]);
const loading = ref(false);

// 对话框
const dialogVisible = ref(false);
const dialogTitle = ref('');
const isEdit = ref(false);
const submitLoading = ref(false);
const posFormRef = ref<FormInstance>();

// 表单
const posForm = reactive({
  id: undefined as number | undefined,
  name: '',
  sort: 0,
});

// 表单验证
const posRules = reactive<FormRules>({
  name: [{ required: true, message: '请输入岗位名称', trigger: 'blur' }],
});

// 获取数据
const fetchData = async () => {
  loading.value = true;
  try {
    const res = await getAllPositions();
    if (res.data) {
      positionList.value = res.data.sort(
        (a, b) => (a.sort || 0) - (b.sort || 0)
      );
    }
  } catch (error) {
    console.error('获取岗位列表失败:', error);
  } finally {
    loading.value = false;
  }
};

// 新增
const handleAdd = () => {
  isEdit.value = false;
  dialogTitle.value = '新增岗位';
  posForm.id = undefined;
  posForm.name = '';
  posForm.sort = 0;
  dialogVisible.value = true;
};

// 编辑
const handleEdit = (row: IPosition) => {
  isEdit.value = true;
  dialogTitle.value = '编辑岗位';
  posForm.id = row.id;
  posForm.name = row.name;
  posForm.sort = row.sort || 0;
  dialogVisible.value = true;
};

// 提交
const handleSubmit = async () => {
  if (!posFormRef.value) return;
  await posFormRef.value.validate(async valid => {
    if (valid) {
      submitLoading.value = true;
      try {
        if (isEdit.value) {
          await updatePosition(posForm.id!, posForm);
          ElMessage.success('更新成功');
        } else {
          await createPosition(posForm);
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
const handleDelete = async (row: IPosition) => {
  try {
    await ElMessageBox.confirm(`确定要删除岗位「${row.name}」吗？`, '警告', {
      type: 'warning',
    });
    await deletePosition(row.id);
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
.position-manage {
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
