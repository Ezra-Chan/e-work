import * as fs from 'fs';

/**
 * 检查文件夹是否存在，不存在则创建
 * @param filePath 文件路径
 */
export const checkDirAndCreate = (filePath: string) => {
  if (!fs.existsSync(filePath)) {
    fs.mkdirSync(filePath, { recursive: true });
  }
};
