import request from '../request';
import { NewResponse } from '../request/types';

type UploadFileResponse = {
  path: string;
  size: number;
};

/** 上传文件 */
export const uploadFile = (
  file: File
): Promise<NewResponse<UploadFileResponse>> =>
  request.post(
    '/file/upload',
    { file },
    {
      headers: { 'Content-Type': 'multipart/form-data' },
    }
  );
