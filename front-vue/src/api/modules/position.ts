import request from '../request';

/**
 * 获取所有岗位
 */
export const getAllPositions = () => request.get('/position');

/**
 * 获取岗位详情
 * @param id 岗位ID
 */
export const getPosition = (id: number) => request.get(`/position/${id}`);

/**
 * 创建岗位
 * @param data 岗位信息
 */
export const createPosition = (data: any) => request.post('/position', data);

/**
 * 更新岗位
 * @param id 岗位ID
 * @param data 岗位信息
 */
export const updatePosition = (id: number, data: any) =>
  request.patch(`/position/${id}`, data);

/**
 * 删除岗位
 * @param id 岗位ID
 */
export const deletePosition = (id: number) => request.delete(`/position/${id}`);
