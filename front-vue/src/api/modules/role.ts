import request from '../request';

// 获取角色详情
export const getRoleApi = (id: number | string) => request.get(`/role/${id}`);
