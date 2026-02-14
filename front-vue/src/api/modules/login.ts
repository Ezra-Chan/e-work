import request from '../request';

/** 获取验证码 */
export const getCaptcha = () =>
  request.instance?.defaults?.baseURL + '/auth/captcha';

/** 账号登录 */
export const accountLogin = (data: LoginFormType) =>
  request.post('/auth/login', data);

/** 人脸登录 */
export const faceLogin = (base: string) =>
  request.post('/auth/faceLogin', { base });

/** 退出登录 */
export const logoutApi = () => request.post('/auth/logout');
