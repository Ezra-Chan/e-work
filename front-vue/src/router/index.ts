import { createRouter, createWebHistory, RouteRecordRaw } from 'vue-router';
import NProgress from '@/config/nprogress';

const routes: Array<RouteRecordRaw> = [
  {
    path: '/',
    redirect: '/dashboard',
  },
  {
    path: '/login',
    name: 'Login',
    meta: {
      title: '登录',
      keepAlive: true,
      requireAuth: false,
    },
    component: () => import('@/views/login/Index.vue'),
  },
  {
    path: '/home',
    name: 'Home',
    meta: {
      title: '首页',
      keepAlive: true,
      requireAuth: true,
    },
    component: () => import('@/views/home/Index.vue'),
    children: [
      {
        path: '/dashboard',
        name: 'Dashboard',
        meta: {
          title: '首页',
          keepAlive: true,
          requireAuth: true,
        },
        component: () => import('@/views/dashboard/Index.vue'),
      },
      {
        path: '/self',
        name: 'Self',
        meta: {
          title: '个人中心',
          keepAlive: true,
          requireAuth: true,
        },
        component: () => import('@/views/self/Index.vue'),
      },
      {
        path: '/menuManage',
        name: 'MenuManage',
        meta: {
          title: '菜单管理',
          keepAlive: true,
          requireAuth: true,
        },
        component: () => import('@/views/menu/MenuManage.vue'),
      },
      {
        path: '/userManage',
        name: 'UserManage',
        meta: {
          title: '用户管理',
          keepAlive: true,
          requireAuth: true,
        },
        component: () => import('@/views/user/Index.vue'),
      },
      {
        path: '/departmentManage',
        name: 'DepartmentManage',
        meta: {
          title: '部门管理',
          keepAlive: true,
          requireAuth: true,
        },
        component: () => import('@/views/department/Index.vue'),
      },
      {
        path: '/positionManage',
        name: 'PositionManage',
        meta: {
          title: '岗位管理',
          keepAlive: true,
          requireAuth: true,
        },
        component: () => import('@/views/position/Index.vue'),
      },
      {
        path: '/roleManage',
        name: 'RoleManage',
        meta: {
          title: '角色管理',
          keepAlive: true,
          requireAuth: true,
        },
        component: () => import('@/views/role/Index.vue'),
      },
      {
        path: '/fileManage',
        name: 'FileManage',
        meta: {
          title: '文件管理',
          keepAlive: true,
          requireAuth: true,
        },
        component: () => import('@/views/file/Index.vue'),
      },
      {
        path: '/taskManage',
        name: 'TaskManage',
        meta: {
          title: '任务管理',
          keepAlive: true,
          requireAuth: true,
        },
        component: () => import('@/views/task/Index.vue'),
      },
      {
        path: '/scheduleManage',
        name: 'ScheduleManage',
        meta: {
          title: '日程管理',
          keepAlive: true,
          requireAuth: true,
        },
        component: () => import('@/views/schedule/Index.vue'),
      },
      {
        path: '/attendanceManage',
        name: 'AttendanceManage',
        meta: {
          title: '考勤管理',
          keepAlive: true,
          requireAuth: true,
        },
        component: () => import('@/views/attendance/Index.vue'),
      },
      {
        path: '/noticeManage',
        name: 'NoticeManage',
        meta: {
          title: '公告管理',
          keepAlive: true,
          requireAuth: true,
        },
        component: () => import('@/views/notice/Index.vue'),
      },
      {
        path: '/processManage',
        name: 'ProcessManage',
        meta: {
          title: '流程管理',
          keepAlive: true,
          requireAuth: true,
        },
        component: () => import('@/views/process/List.vue'),
      },
      {
        path: '/process/create',
        name: 'ProcessCreate',
        meta: {
          title: '新建申请',
          keepAlive: true,
          requireAuth: true,
        },
        component: () => import('@/views/process/Create.vue'),
      },
      {
        path: '/process/detail/:id',
        name: 'ProcessDetail',
        meta: {
          title: '申请详情',
          keepAlive: true,
          requireAuth: true,
        },
        component: () => import('@/views/process/Detail.vue'),
      },
    ],
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

router.beforeEach(to => {
  NProgress.start();
  if (to.meta?.requireAuth) {
    const { token, userInfo } = JSON.parse(
      localStorage.getItem('GlobalState') || '{}'
    );
    if (!token || !userInfo) {
      return '/login';
    }
  }
});

/**
 * @description 路由跳转错误
 * */
router.onError(error => {
  NProgress.done();
  console.warn('路由错误', error.message);
});

/**
 * @description 路由跳转结束
 * */
router.afterEach(() => {
  NProgress.done();
});

export default router;
