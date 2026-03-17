import request from '@/api/request';

// 任务相关API接口

/**
 * 创建任务
 * @param data 任务数据
 */
export const createTask = (data: any) => {
  return request.post('/task', data);
};

/**
 * 获取任务列表
 * @param params 查询参数
 */
export const getTaskList = (params?: any) => {
  return request.get('/task', { params });
};

/**
 * 获取任务详情
 * @param id 任务ID
 */
export const getTaskDetail = (id: number) => {
  return request.get(`/task/${id}`);
};

/**
 * 更新任务
 * @param id 任务ID
 * @param data 更新数据
 */
export const updateTask = (id: number, data: any) => {
  return request.patch(`/task/${id}`, data);
};

/**
 * 删除任务
 * @param id 任务ID
 */
export const deleteTask = (id: number) => {
  return request.delete(`/task/${id}`);
};

/**
 * 获取用户任务统计
 */
export const getUserTaskStats = () => {
  return request.get('/task/stats/user');
};

/**
 * 推荐任务执行人
 * @param taskData 任务数据
 */
export const recommendAssignees = (taskData: any) => {
  return request.post('/task/recommend', taskData);
};
