<template>
  <div class="schedule-container">
    <!-- 页面头部 -->
    <div class="schedule-header">
      <h2 class="page-title">日程管理</h2>
      <div class="header-actions">
        <el-button type="primary" @click="openCreateDialog">
          <el-icon><Plus /></el-icon>
          新建日程
        </el-button>
        <el-button @click="showTeamSchedule">
          <el-icon><User /></el-icon>
          团队日程
        </el-button>
        <el-button @click="refreshCalendar">
          <el-icon><Refresh /></el-icon>
          刷新
        </el-button>
      </div>
    </div>

    <!-- 视图切换 -->
    <div class="view-switcher">
      <el-radio-group v-model="currentView" @change="handleViewChange">
        <el-radio-button label="day">日视图</el-radio-button>
        <el-radio-button label="week">周视图</el-radio-button>
        <el-radio-button label="month">月视图</el-radio-button>
      </el-radio-group>
      <div class="date-navigation">
        <el-button @click="prevPeriod" :icon="ArrowLeft" />
        <el-date-picker
          v-model="currentDate"
          type="date"
          value-format="YYYY-MM-DD"
          @change="handleDateChange"
          style="width: 150px; margin: 0 10px"
        />
        <el-button @click="nextPeriod" :icon="ArrowRight" />
        <el-button @click="today">今天</el-button>
      </div>
    </div>

    <!-- 日历容器 -->
    <div class="calendar-wrapper">
      <FullCalendar
        ref="fullCalendarRef"
        :options="calendarOptions"
        class="full-calendar"
      />
    </div>

    <!-- 日程创建/编辑对话框 -->
    <ScheduleDialog
      v-model:visible="dialogVisible"
      :schedule-data="currentSchedule"
      @success="handleScheduleSuccess"
    />

    <!-- 团队日程对话框 -->
    <TeamScheduleDialog
      v-model="teamDialogVisible"
      @success="handleTeamScheduleSuccess"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue';
import { ElMessage } from 'element-plus';
import {
  Plus,
  Refresh,
  ArrowLeft,
  ArrowRight,
  User,
} from '@element-plus/icons-vue';
import FullCalendar from '@fullcalendar/vue3';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import {
  getScheduleList,
  deleteSchedule,
  updateSchedule,
} from '@/api/modules/schedule';
import ScheduleDialog from './components/ScheduleDialog.vue';
import TeamScheduleDialog from './components/TeamScheduleDialog.vue';

// 类型定义
interface ScheduleEvent {
  id: string;
  title: string;
  start: string;
  end: string;
  allDay?: boolean;
  extendedProps?: any;
}

// 响应式数据
const fullCalendarRef = ref();
const dialogVisible = ref(false);
const teamDialogVisible = ref(false);
const currentSchedule = ref<any>(null);
const currentDate = ref(new Date());
const currentView = ref('week');

// 事件处理函数
const handleDateClick = (arg: any) => {
  // 点击日期创建新日程
  currentSchedule.value = {
    startTime: arg.dateStr,
    endTime: new Date(
      new Date(arg.dateStr).getTime() + 60 * 60 * 1000
    ).toISOString(),
  };
  dialogVisible.value = true;
};

const handleEventClick = (arg: any) => {
  // 点击事件查看详情或编辑
  currentSchedule.value = {
    id: parseInt(arg.event.id),
    ...arg.event.extendedProps,
  };
  dialogVisible.value = true;
};

const handleEventDrop = async (arg: any) => {
  // 拖拽调整时间
  try {
    const eventData = {
      startTime: arg.event.start.toISOString(),
      endTime: arg.event.end?.toISOString() || arg.event.start.toISOString(),
    };
    await updateSchedule(parseInt(arg.event.id), eventData);
    ElMessage.success('日程时间已更新');
  } catch (error) {
    ElMessage.error('更新失败');
    arg.revert();
  }
};

const handleEventResize = async (arg: any) => {
  // 调整事件时长
  try {
    const eventData = {
      startTime: arg.event.start.toISOString(),
      endTime: arg.event.end.toISOString(),
    };
    await updateSchedule(parseInt(arg.event.id), eventData);
    ElMessage.success('日程时长已更新');
  } catch (error) {
    ElMessage.error('更新失败');
    arg.revert();
  }
};

const handleDateSelect = (arg: any) => {
  // 选择日期范围创建日程
  currentSchedule.value = {
    startTime: arg.start.toISOString(),
    endTime: arg.end.toISOString(),
    isAllDay: arg.allDay,
  };
  dialogVisible.value = true;
  calendarApi.value?.unselect();
};

// 日历配置
const calendarOptions = reactive({
  plugins: [dayGridPlugin, timeGridPlugin, interactionPlugin],
  initialView: 'timeGridWeek',
  headerToolbar: false as const,
  editable: true,
  selectable: true,
  selectMirror: true,
  dayMaxEvents: true,
  weekends: true,
  events: [] as ScheduleEvent[],
  locale: 'zh-cn',
  buttonText: {
    today: '今天',
    month: '月',
    week: '周',
    day: '日',
  },
  eventTimeFormat: {
    hour: '2-digit' as const,
    minute: '2-digit' as const,
    meridiem: false,
  },
  slotLabelFormat: {
    hour: '2-digit' as const,
    minute: '2-digit' as const,
    meridiem: false,
  },
  // 事件处理
  dateClick: handleDateClick,
  eventClick: handleEventClick,
  eventDrop: handleEventDrop,
  eventResize: handleEventResize,
  select: handleDateSelect,
});

// 计算属性
const calendarApi = computed(() => {
  return fullCalendarRef.value?.getApi();
});

// 方法
const loadScheduleEvents = async () => {
  try {
    const startDate = new Date(currentDate.value);
    const endDate = new Date(currentDate.value);

    // 根据视图类型设置日期范围
    switch (currentView.value) {
      case 'day':
        endDate.setDate(startDate.getDate() + 1);
        break;
      case 'week':
        startDate.setDate(startDate.getDate() - 3);
        endDate.setDate(endDate.getDate() + 4);
        break;
      case 'month':
        startDate.setMonth(startDate.getMonth() - 1);
        endDate.setMonth(endDate.getMonth() + 2);
        break;
    }

    const params = {
      startDate: startDate.toISOString().split('T')[0],
      endDate: endDate.toISOString().split('T')[0],
    };

    const response = await getScheduleList(params);
    const schedules = response.data?.[0] || [];

    // 转换为日历事件格式
    calendarOptions.events = schedules.map((schedule: any) => ({
      id: schedule.id.toString(),
      title: schedule.title,
      start: schedule.startTime,
      end: schedule.endTime,
      allDay: schedule.isAllDay,
      extendedProps: {
        ...schedule,
        type: schedule.type,
        status: schedule.status,
        description: schedule.description,
      },
    }));
  } catch (error) {
    ElMessage.error('加载日程失败');
    console.error(error);
  }
};

const openCreateDialog = () => {
  currentSchedule.value = null;
  dialogVisible.value = true;
};

const showTeamSchedule = () => {
  teamDialogVisible.value = true;
};

const handleScheduleSuccess = () => {
  dialogVisible.value = false;
  loadScheduleEvents();
};

const handleTeamScheduleSuccess = () => {
  teamDialogVisible.value = false;
  loadScheduleEvents();
};

const handleViewChange = (view: string | number | boolean | undefined) => {
  if (typeof view !== 'string') return;
  currentView.value = view;
  calendarApi.value?.changeView(getFullCalendarView(view));
  loadScheduleEvents();
};

const handleDateChange = (date: string) => {
  currentDate.value = new Date(date);
  calendarApi.value?.gotoDate(date);
  loadScheduleEvents();
};

const prevPeriod = () => {
  calendarApi.value?.prev();
  currentDate.value = calendarApi.value?.getDate();
  loadScheduleEvents();
};

const nextPeriod = () => {
  calendarApi.value?.next();
  currentDate.value = calendarApi.value?.getDate();
  loadScheduleEvents();
};

const today = () => {
  calendarApi.value?.today();
  currentDate.value = new Date();
  loadScheduleEvents();
};

const refreshCalendar = () => {
  loadScheduleEvents();
};

const getFullCalendarView = (view: string) => {
  const viewMap: Record<string, string> = {
    day: 'timeGridDay',
    week: 'timeGridWeek',
    month: 'dayGridMonth',
  };
  return viewMap[view] || 'timeGridWeek';
};

// 组件挂载
onMounted(() => {
  loadScheduleEvents();
});
</script>

<style scoped lang="scss">
.schedule-container {
  padding: 20px;
  height: calc(100vh - 120px);
  display: flex;
  flex-direction: column;
}

.schedule-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;

  .page-title {
    margin: 0;
    font-size: 24px;
    font-weight: 600;
  }

  .header-actions {
    display: flex;
    gap: 10px;
  }
}

.view-switcher {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding: 15px;
  background: var(--el-bg-color);
  border-radius: 8px;
  box-shadow: var(--el-box-shadow-light);

  .date-navigation {
    display: flex;
    align-items: center;
  }
}

.calendar-wrapper {
  flex: 1;
  background: white;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: var(--el-box-shadow-light);

  .full-calendar {
    height: 100%;
  }
}

// FullCalendar 样式定制
:deep(.fc) {
  .fc-toolbar {
    margin-bottom: 0;
  }

  .fc-event {
    cursor: pointer;
    border: none;
    border-radius: 4px;
    padding: 2px 4px;
    font-size: 12px;

    &:hover {
      opacity: 0.8;
    }
  }

  .fc-daygrid-event {
    margin-bottom: 2px;
  }

  .fc-timegrid-event {
    .fc-event-time {
      font-weight: 500;
    }
  }

  .fc-highlight {
    background: var(--el-color-primary-light-9);
  }
}
</style>
