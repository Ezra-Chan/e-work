import request from '../request';
import { NewResponse } from '../request/types';

/**
 * 获取所有部门
 */
export const getAllDepartments = () => request.get('/department');

/**
 * 获取部门树
 */
export const getDepartmentTree = () => request.get('/department/tree');

/**
 * 获取部门详情
 * @param id 部门ID
 */
export const getDepartment = (id: number) => request.get(`/department/${id}`);

/**
 * 创建部门
 * @param data 部门信息
 */
export const createDepartment = (data: any) =>
  request.post('/department', data);

/**
 * 更新部门
 * @param id 部门ID
 * @param data 部门信息
 */
export const updateDepartment = (id: number, data: any) =>
  request.patch(`/department/${id}`, data);

/**
 * 删除部门
 * @param id 部门ID
 */
export const deleteDepartment = (id: number) =>
  request.delete(`/department/${id}`);
