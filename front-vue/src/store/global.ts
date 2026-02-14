/*
 * @Author: chenxin559
 * @Date: 2025-08-14 11:25:16
 * @LastEditors: chenxin559
 * @LastEditTime: 2025-08-14 17:10:40
 * @Description: 全局信息store
 */
import { defineStore } from 'pinia';
import piniaPersistConfig from '@/config/piniaPersist';
import { DEFAULT_PRIMARY } from '@/config/config';
import { GlobalState } from './interface';

export const useGlobalStore = defineStore(
  'globalState',
  () => {
    const globalState = reactive<GlobalState>({
      token: '',
      userInfo: undefined, // 用户信息
      // 折叠菜单
      isCollapse: false,
      // 黑暗模式
      isDark: false,
      // 默认 primary 主题颜色
      primary: DEFAULT_PRIMARY,
      // 面包屑导航
      breadcrumb: true,
      // 面包屑导航图标
      breadcrumbIcon: true,
      // 当前页面是否全屏
      maximize: false,
    });

    // 设置全局状态
    const setGlobalState = (state: Partial<GlobalState>) => {
      Object.assign(globalState, state);
    };

    return {
      ...toRefs(globalState),
      setGlobalState,
    };
  },
  {
    persist: piniaPersistConfig('GlobalState'),
  }
);
