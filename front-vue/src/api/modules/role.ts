import request from '../request';

/**
 * 获取所有角色
 */
export const getAllRoles = () => request.get('/role');

/**
 * 获取角色详情
 * @param id 角色ID
 */
export const getRoleApi = (id: number | string) => request.get(`/role/${id}`);

/**
 * 创建角色
 * @param data 角色信息
 */
export const createRole = (data: any) => request.post('/role', data);

/**
 * 更新角色
 * @param id 角色ID
 * @param data 角色信息
 */
export const updateRole = (id: number, data: any) =>
  request.patch(`/role/${id}`, data);

/**
 * 删除角色
 * @param id 角色ID
 */
export const deleteRole = (id: number) => request.delete(`/role/${id}`);
