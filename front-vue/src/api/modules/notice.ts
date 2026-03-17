import request from '@/api/request';

// 公告管理相关API接口

/**
 * 创建公告
 * @param data 公告数据
 */
export const createNotice = (data: any) => {
  return request.post('/notice', data);
};

/**
 * 获取公告列表
 * @param params 查询参数
 */
export const getNoticeList = (params?: any) => {
  return request.get('/notice', { params });
};

/**
 * 获取公告详情
 * @param id 公告ID
 */
export const getNoticeDetail = (id: number) => {
  return request.get(`/notice/${id}`);
};

/**
 * 更新公告
 * @param id 公告ID
 * @param data 更新数据
 */
export const updateNotice = (id: number, data: any) => {
  return request.patch(`/notice/${id}`, data);
};

/**
 * 删除公告
 * @param id 公告ID
 */
export const deleteNotice = (id: number) => {
  return request.delete(`/notice/${id}`);
};

/**
 * 搜索公告
 * @param keyword 搜索关键词
 * @param params 分页参数
 */
export const searchNotice = (keyword: string, params?: any) => {
  return request.get(`/notice/search/${keyword}`, { params });
};
