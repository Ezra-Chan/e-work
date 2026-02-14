/*
 * @Author: chenxin559
 * @Date: 2025-08-05 17:01:17
 * @LastEditors: chenxin559
 * @LastEditTime: 2025-08-11 15:21:55
 * @Description: 处理登录、登出
 */
import qs from 'querystringify';
import { useGlobalStore } from '@/store';
import { logoutApi } from 'api/modules/login';

const globalStore = useGlobalStore();

/**
 * 处理登录，设置全局状态，跳转到首页或返回URL
 */
export const handleLogin = (data: any, router: any) => {
  ElMessage.success('登录成功！欢迎');
  const { token, info } = data;
  globalStore.setGlobalState({ token, userInfo: info });
  const { href } = window.location;
  if (href.includes('returnUrl')) {
    const { returnUrl } = qs.parse(window.location.search) as any;
    router.push(returnUrl);
  } else {
    router.push('/');
  }
};

/**
 * 处理登出，清除全局状态，跳转到登录页
 */
export const handleLogout = async (router?: any) => {
  await logoutApi();
  globalStore.setGlobalState({ userInfo: undefined, token: undefined }); // 清除全局状态
  router ? router.replace('/login') : (window.location.href = '/login');
};
