<!--
 * @Author: chenxin559
 * @Date: 2025-08-12
 * @Description: 首页/Dashboard
-->
<template>
  <div class="dashboard">
    <!-- 统计卡片 -->
    <el-row :gutter="20" class="stats-row">
      <el-col :xs="24" :sm="12" :md="6" v-for="stat in stats" :key="stat.title">
        <el-card class="stat-card" shadow="hover">
          <div class="stat-content">
            <div class="stat-icon" :style="{ backgroundColor: stat.color }">
              <svg-icon :icon-class="stat.icon" :size="30" />
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stat.value }}</div>
              <div class="stat-title">{{ stat.title }}</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 图表区域 -->
    <el-row :gutter="20" class="chart-row">
      <el-col :xs="24" :lg="16">
        <el-card class="chart-card">
          <template #header>
            <div class="card-header">
              <span>用户增长趋势</span>
            </div>
          </template>
          <div ref="trendChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
      <el-col :xs="24" :lg="8">
        <el-card class="chart-card">
          <template #header>
            <div class="card-header">
              <span>部门分布</span>
            </div>
          </template>
          <div ref="deptChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 最近操作日志 -->
    <el-row :gutter="20">
      <el-col :span="24">
        <el-card class="log-card">
          <template #header>
            <div class="card-header">
              <span>最近操作</span>
            </div>
          </template>
          <el-table :data="recentLogs" stripe>
            <el-table-column prop="user" label="操作人" width="120" />
            <el-table-column prop="action" label="操作" />
            <el-table-column prop="time" label="时间" width="180" />
            <el-table-column prop="ip" label="IP地址" width="150" />
          </el-table>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts" name="Dashboard">
import { getAllUsers } from 'api/modules/user';
import { getAllDepartments } from 'api/modules/department';
import { getAllPositions } from 'api/modules/position';
import { getAllRoles } from 'api/modules/role';

// 统计数据
const stats = ref([
  { title: '用户总数', value: 0, icon: 'icon-user', color: '#409EFF' },
  { title: '部门总数', value: 0, icon: 'icon-department', color: '#67C23A' },
  { title: '岗位总数', value: 0, icon: 'icon-position', color: '#E6A23C' },
  { title: '角色总数', value: 0, icon: 'icon-role', color: '#F56C6C' },
]);

// 最近操作日志
const recentLogs = ref([
  {
    user: '超级管理员',
    action: '登录系统',
    time: '2025-08-12 10:30:00',
    ip: '127.0.0.1',
  },
  {
    user: '张三',
    action: '修改个人信息',
    time: '2025-08-12 09:20:00',
    ip: '192.168.1.100',
  },
  {
    user: '李四',
    action: '新增用户',
    time: '2025-08-11 16:45:00',
    ip: '192.168.1.101',
  },
  {
    user: '王五',
    action: '部门调动',
    time: '2025-08-11 14:30:00',
    ip: '192.168.1.102',
  },
]);

// 图表引用
const trendChartRef = ref();
const deptChartRef = ref();

// 获取统计数据
const fetchStats = async () => {
  try {
    const [userRes, deptRes, posRes, roleRes] = await Promise.all([
      getAllUsers(),
      getAllDepartments(),
      getAllPositions(),
      getAllRoles(),
    ]);

    if (userRes.data) stats.value[0].value = userRes.data.length;
    if (deptRes.data) stats.value[1].value = deptRes.data.length;
    if (posRes.data) stats.value[2].value = posRes.data.length;
    if (roleRes.data) stats.value[3].value = roleRes.data.length;
  } catch (error) {
    console.error('获取统计数据失败:', error);
  }
};

// 初始化图表
const initCharts = async () => {
  const echarts = await import('echarts');

  // 用户增长趋势图
  const trendChart = echarts.init(trendChartRef.value);
  trendChart.setOption({
    tooltip: { trigger: 'axis' },
    xAxis: {
      type: 'category',
      data: ['1月', '2月', '3月', '4月', '5月', '6月', '7月'],
    },
    yAxis: { type: 'value' },
    series: [
      {
        data: [120, 150, 180, 220, 280, 350, 420],
        type: 'line',
        smooth: true,
        areaStyle: { opacity: 0.3 },
      },
    ],
  });

  // 部门分布图
  const deptChart = echarts.init(deptChartRef.value);
  deptChart.setOption({
    tooltip: { trigger: 'item' },
    series: [
      {
        type: 'pie',
        radius: ['40%', '70%'],
        data: [
          { value: 335, name: '研发部' },
          { value: 310, name: '销售部' },
          { value: 234, name: '市场部' },
          { value: 135, name: '财务部' },
          { value: 154, name: '人力资源部' },
        ],
      },
    ],
  });
};

// 窗口大小变化时重绘图表
const handleResize = () => {
  import('echarts').then(echarts => {
    echarts.getInstanceByDom(trendChartRef.value)?.resize();
    echarts.getInstanceByDom(deptChartRef.value)?.resize();
  });
};

onMounted(() => {
  fetchStats();
  initCharts();
  window.addEventListener('resize', handleResize);
});

onUnmounted(() => {
  window.removeEventListener('resize', handleResize);
});
</script>

<style lang="less" scoped>
.dashboard {
  padding: 20px;

  .stats-row {
    margin-bottom: 20px;
  }

  .stat-card {
    .stat-content {
      display: flex;
      align-items: center;
      gap: 20px;

      .stat-icon {
        width: 60px;
        height: 60px;
        border-radius: 12px;
        display: flex;
        align-items: center;
        justify-content: center;
        color: #fff;
      }

      .stat-info {
        .stat-value {
          font-size: 28px;
          font-weight: bold;
          color: #333;
        }

        .stat-title {
          font-size: 14px;
          color: #999;
          margin-top: 5px;
        }
      }
    }
  }

  .chart-row {
    margin-bottom: 20px;
  }

  .chart-card,
  .log-card {
    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .chart-container {
      height: 300px;
    }
  }
}
</style>
