import { defineStore } from 'pinia';
import dayjs from 'dayjs';
import piniaPersistConfig from '@/config/piniaPersist';

export const useUserStore = defineStore(
  'user',
  () => {
    const token = ref<string>('');
    const tokenTime = ref<number>();
    const userInfo = ref<IUserInfo>();

    /** 设置token */
    const setToken = (t: string) => {
      if (t) {
        token.value = 'Bearer ' + t;
        tokenTime.value = dayjs().valueOf();
      } else {
        token.value = '';
        tokenTime.value = 0;
        userInfo.value = void 0;
      }
    };

    /** 设置用户信息 */
    const setUserInfo = (info: IUserInfo) => {
      userInfo.value = info;
    };

    return {
      token,
      tokenTime,
      userInfo,
      setToken,
      setUserInfo,
    };
  },
  {
    persist: piniaPersistConfig('user-state'),
  }
);
