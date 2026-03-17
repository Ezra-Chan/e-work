import request from '@/api/request';

// 日程管理相关API接口

/**
 * 创建日程
 * @param data 日程数据
 */
export const createSchedule = (data: any) => {
  return request.post('/schedule', data);
};

/**
 * 获取日程列表
 * @param params 查询参数
 */
export const getScheduleList = (params?: any) => {
  return request.get('/schedule', { params });
};

/**
 * 获取日程详情
 * @param id 日程ID
 */
export const getScheduleDetail = (id: number) => {
  return request.get(`/schedule/${id}`);
};

/**
 * 更新日程
 * @param id 日程ID
 * @param data 更新数据
 */
export const updateSchedule = (id: number, data: any) => {
  return request.patch(`/schedule/${id}`, data);
};

/**
 * 删除日程
 * @param id 日程ID
 */
export const deleteSchedule = (id: number) => {
  return request.delete(`/schedule/${id}`);
};

/**
 * 检测时间冲突
 * @param params 检测参数
 */
export const checkConflicts = (params: {
  startTime: string;
  endTime: string;
  excludeId?: number;
}) => {
  return request.get('/schedule/conflicts/check', { params });
};

/**
 * 获取用户空闲时间
 * @param date 日期
 */
export const getFreeTime = (date: string) => {
  return request.get(`/schedule/free-time/${date}`);
};

/**
 * 获取团队日程概览
 * @param params 查询参数
 */
export const getTeamSchedule = (params: {
  userIds: string;
  startDate: string;
  endDate: string;
}) => {
  return request.get('/schedule/team/overview', { params });
};
