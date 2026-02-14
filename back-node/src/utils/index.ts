/*
 * @Author: chenxin559
 * @Date: 2025-08-06 17:35:43
 * @LastEditors: chenxin559
 * @LastEditTime: 2025-08-06 17:45:23
 * @Description: 工具函数
 */
export * from './decrypt';
export * from './constant';

export const pickKeys = (obj: any, keys: string[]) =>
  keys.reduce((acc, key) => {
    if (obj.hasOwnProperty(key)) {
      acc[key] = obj[key];
    }
    return acc;
  }, {});
