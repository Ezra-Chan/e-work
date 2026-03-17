<template>
  <el-aside
    id="asideMenus"
    class="select-none !overflow-x-hidden transition-width-300"
  >
    <div
      class="logo h-22 flex items-center cursor-pointer px"
      @click="routerTo('/home')"
    >
      <img
        src="@/assets/images/public/Logo.png"
        alt="logo"
        class="w-14 h-14 brightness-200 no-drag"
        :class="isCollapse ? 'mr-0' : 'mr'"
      />
      <el-text v-show="!isCollapse" class="text-dark !fs-3.6 ws-nowrap">{{
        systemAbbreviation
      }}</el-text>
    </div>
    <el-scrollbar class="!h-calc-5.5">
      <el-menu
        :collapse="isCollapse"
        :unique-opened="true"
        class="overflow-x-hidden !border-r-0"
      >
        <sub-menu :menuList="menuList" />
      </el-menu>
    </el-scrollbar>
  </el-aside>
</template>

<script setup lang="ts">
import { useGlobalStore } from '@/store';
import { getUserMenus } from 'api/modules/menu';

const systemAbbreviation = import.meta.env.VITE_SYSTEM_ABBREVIATION;
const router = useRouter();
const globalStore = useGlobalStore();
const isCollapse = computed(() => globalStore.isCollapse);

const routerTo = (path: string) => router.push(path);

// 将后端菜单数据转换为前端格式
const transformMenus = (menus: any[]): any[] => {
  if (!menus || !menus.length) return [];

  return menus.map(menu => ({
    path: menu.path || `/${menu.name}`,
    name: menu.name,
    title: menu.title,
    component: menu.component,
    redirect: menu.children?.length ? menu.path : undefined,
    meta: {
      icon: menu.icon || 'Menu',
      title: menu.title,
      isLink: menu.isLink || '',
      isHide: menu.isShow === 0 || menu.isShow === '0', // isShow为0时隐藏
      isFull: menu.isIframe === 1 || menu.isIframe === '1',
      isAffix: menu.isAffix === 1 || menu.isAffix === '1',
      isKeepAlive: menu.isKeepAlive !== 0 && menu.isKeepAlive !== '0',
    },
    children: menu.children?.length ? transformMenus(menu.children) : undefined,
  }));
};

// 获取用户菜单
const fetchUserMenus = async () => {
  try {
    // 从store中获取用户ID
    const userId = globalStore.userInfo?.id;
    console.log('用户ID:', userId, '用户信息:', globalStore.userInfo);

    if (userId) {
      const res = await getUserMenus(userId);
      console.log('菜单数据:', res);
      if (res.data?.length) {
        const transformedMenus = transformMenus(res.data);
        // 清空并设置新菜单
        menuList.length = 0;
        menuList.push(...transformedMenus);
      }
    }
  } catch (error) {
    console.error('获取菜单失败:', error);
  }
};

// 组件加载时获取菜单
onMounted(() => {
  fetchUserMenus();
});

// 初始化为空数组，等待后端数据
const menuList = reactive<any[]>([]);
</script>

<style scoped lang="less">
#asideMenus {
  background-color: var(--ework-bg-color-2);
  border-right: 1px solid var(--el-border-color-light);

  .el-scrollbar {
    .el-menu {
      --el-menu-bg-color: var(--ework-bg-color-2);
      --el-menu-hover-bg-color: #14151a;
      --el-menu-text-color: #bdbdc0;
      --el-menu-hover-text-color: #bdbdc0;
      --el-menu-active-color: #fff;
      .el-menu-item.is-active {
        background-color: #060708;
        &::before {
          position: absolute;
          top: 0;
          bottom: 0;
          left: 0;
          width: 4px;
          content: '';
          background: var(--el-color-primary);
        }
      }
    }
  }
}
</style>
