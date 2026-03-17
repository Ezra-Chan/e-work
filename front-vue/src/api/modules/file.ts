import request from '../request';

/**
 * 获取文件列表
 * @param params 分页参数
 */
export const getAllFiles = (params?: any) => request.get('/file', { params });

/**
 * 上传文件
 * @param file 文件对象
 */
export const uploadFile = (file: File) => {
  const formData = new FormData();
  formData.append('file', file);
  return request.post('/file/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
};

/**
 * 删除文件
 * @param id 文件ID
 */
export const deleteFile = (id: number) => request.delete(`/file/${id}`);

/**
 * 下载文件
 * @param filename 文件名
 */
export const downloadFile = (filename: string) => request.get(`/file/export`, {
  params: { path: filename },
  responseType: 'blob',
});
