/*
 * @Author: chenxin559
 * @Date: 2025-08-06 19:36:08
 * @LastEditors: chenxin559
 * @LastEditTime: 2025-08-11 15:19:39
 * @Description: 工具函数
 */
export * from './loginFunc';
export * from './encrypt';
export * from './constants';
export * from './AES';
export * from './timeFunc';
export * from './useCompRef';
export * from './menu';

/**
 * 对象提取
 * @param obj 对象
 * @param keys 需要提取的key
 * @returns 提取后的对象
 */
export const pickKeys = (obj: Record<string, any>, keys: string[]) =>
  keys.reduce((acc: Record<string, any>, key: string) => {
    if (obj.hasOwnProperty(key)) {
      acc[key] = obj[key];
    }
    return acc;
  }, {});
