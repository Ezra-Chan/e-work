import request from '../request';

/**
 * 初始化菜单数据
 */
export const initMenus = () => request.post('/menu/init');

/**
 * 获取所有菜单
 */
export const getAllMenus = () => request.get('/menu');

/**
 * 获取菜单树
 */
export const getMenuTree = () => request.get('/menu/tree');

/**
 * 获取用户菜单
 * @param userId 用户ID
 */
export const getUserMenus = (userId: number) =>
  request.get(`/menu/user/${userId}`);

/**
 * 获取菜单详情
 * @param id 菜单ID
 */
export const getMenu = (id: number) => request.get(`/menu/${id}`);

/**
 * 创建菜单
 * @param data 菜单信息
 */
export const createMenu = (data: any) => request.post('/menu', data);

/**
 * 更新菜单
 * @param id 菜单ID
 * @param data 菜单信息
 */
export const updateMenu = (id: number, data: any) =>
  request.patch(`/menu/${id}`, data);

/**
 * 删除菜单
 * @param id 菜单ID
 */
export const deleteMenu = (id: number) => request.delete(`/menu/${id}`);
