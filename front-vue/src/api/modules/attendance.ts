import request from '../request';

// 考勤相关API

/**
 * 打卡（上班/下班）
 * @param data 打卡数据
 */
export const clockIn = (data: {
  type: 'clock_in' | 'clock_out';
  location?: string;
  remark?: string;
}) => request.post('/attendance/clock', data);

/**
 * 获取考勤记录列表
 * @param params 查询参数
 */
export const getAttendanceList = (params?: any) =>
  request.get('/attendance', { params });

/**
 * 获取考勤统计
 * @param params 统计参数
 */
export const getAttendanceStatistics = (params: {
  startDate: string;
  endDate: string;
  userId?: number;
  departmentId?: number;
}) => request.get('/attendance/statistics', { params });

/**
 * 获取用户考勤概览
 * @param year 年份
 * @param month 月份
 */
export const getUserAttendanceOverview = (year: number, month: number) =>
  request.get(`/attendance/overview/${year}/${month}`);

/**
 * 创建考勤记录
 * @param data 考勤数据
 */
export const createAttendance = (data: any) =>
  request.post('/attendance', data);

/**
 * 获取指定考勤记录
 * @param id 考勤记录ID
 */
export const getAttendance = (id: number) => request.get(`/attendance/${id}`);

/**
 * 更新考勤记录
 * @param id 考勤记录ID
 * @param data 更新数据
 */
export const updateAttendance = (id: number, data: any) =>
  request.patch(`/attendance/${id}`, data);

/**
 * 删除考勤记录
 * @param id 考勤记录ID
 */
export const deleteAttendance = (id: number) =>
  request.delete(`/attendance/${id}`);

// 请假相关API

/**
 * 创建请假申请
 * @param data 请假数据
 */
export const createLeave = (data: {
  leaveType: string;
  startDate: string;
  endDate: string;
  leaveDays: number;
  reason: string;
  emergencyContact?: string;
  emergencyPhone?: string;
  attachmentUrl?: string;
}) => request.post('/leave', data);

/**
 * 获取请假申请列表
 * @param params 查询参数
 */
export const getLeaveList = (params?: any) => request.get('/leave', { params });

/**
 * 获取用户假期余额
 */
export const getUserLeaveBalance = () => request.get('/leave/balance');

/**
 * 获取指定请假申请
 * @param id 请假申请ID
 */
export const getLeave = (id: number) => request.get(`/leave/${id}`);

/**
 * 更新请假申请
 * @param id 请假申请ID
 * @param data 更新数据
 */
export const updateLeave = (id: number, data: any) =>
  request.patch(`/leave/${id}`, data);

/**
 * 审批请假申请
 * @param id 请假申请ID
 * @param approvalComment 审批意见
 */
export const approveLeave = (id: number, approvalComment?: string) =>
  request.post(`/leave/${id}/approve`, { approvalComment });

/**
 * 拒绝请假申请
 * @param id 请假申请ID
 * @param approvalComment 审批意见
 */
export const rejectLeave = (id: number, approvalComment: string) =>
  request.post(`/leave/${id}/reject`, { approvalComment });

/**
 * 删除请假申请
 * @param id 请假申请ID
 */
export const deleteLeave = (id: number) => request.delete(`/leave/${id}`);
