import request from '@/api/request';

// 流程申请类型枚举
export enum ProcessApplicationType {
  EXPENSE = 'expense', // 费用报销
  OVERTIME = 'overtime', // 加班申请
  LEAVE = 'leave', // 请假申请
  BUSINESS_TRIP = 'business_trip', // 出差申请
  REGULARIZATION = 'regularization', // 转正申请
  RESIGNATION = 'resignation', // 离职申请
}

// 流程申请状态枚举
export enum ProcessApplicationStatus {
  PENDING = 'pending', // 待审批
  APPROVED = 'approved', // 已批准
  REJECTED = 'rejected', // 已驳回
  COMPLETED = 'completed', // 已完成
}

// 流程申请数据接口
export interface ProcessApplication {
  id: number;
  title: string;
  type: ProcessApplicationType;
  content?: string;
  amount?: number;
  startDate?: string;
  endDate?: string;
  days?: number;
  reason?: string;
  status: ProcessApplicationStatus;
  applicantId: number;
  approverId?: number;
  applyTime: string;
  approveTime?: string;
  approveRemark?: string;
  updateTime: string;
  applicant?: {
    id: number;
    realName: string;
    loginName: string;
  };
  approver?: {
    id: number;
    realName: string;
    loginName: string;
  };
}

// 创建流程申请DTO
export interface CreateProcessApplicationDto {
  title: string;
  type: ProcessApplicationType;
  content?: string;
  amount?: number;
  startDate?: string;
  endDate?: string;
  days?: number;
  reason?: string;
}

// 更新流程申请DTO
export interface UpdateProcessApplicationDto {
  title?: string;
  content?: string;
  amount?: number;
  startDate?: string;
  endDate?: string;
  days?: number;
  reason?: string;
}

// 审批流程申请DTO
export interface ApproveProcessApplicationDto {
  decision: 'approved' | 'rejected';
  remark?: string;
}

// 查询流程申请DTO
export interface QueryProcessApplicationDto {
  type?: ProcessApplicationType;
  status?: ProcessApplicationStatus;
  title?: string;
  startTime?: string;
  endTime?: string;
}

// 流程节点类型枚举
export enum ProcessNodeType {
  APPLY = 'apply', // 申请
  APPROVE = 'approve', // 审批
  COMPLETE = 'complete', // 完成
  REJECT = 'reject', // 驳回
}

// 流程节点数据接口
export interface ProcessNode {
  id: number;
  applicationId: number;
  nodeType: ProcessNodeType;
  operatorId?: number;
  remark?: string;
  createTime: string;
  operator?: {
    id: number;
    realName: string;
    loginName: string;
  };
}

// 流程管理API
export const processApi = {
  // 创建流程申请
  createApplication: (data: CreateProcessApplicationDto) => {
    return request.post<ProcessApplication>('/process/applications', data);
  },

  // 查询流程申请列表
  getApplications: (params?: QueryProcessApplicationDto) => {
    return request.get<{ data: ProcessApplication[]; total: number }>(
      '/process/applications',
      { params }
    );
  },

  // 获取流程申请详情
  getApplication: (id: number) => {
    return request.get<ProcessApplication>(`/process/applications/${id}`);
  },

  // 更新流程申请
  updateApplication: (id: number, data: UpdateProcessApplicationDto) => {
    return request.patch<ProcessApplication>(
      `/process/applications/${id}`,
      data
    );
  },

  // 删除流程申请
  deleteApplication: (id: number) => {
    return request.delete(`/process/applications/${id}`);
  },

  // 审批流程申请
  approveApplication: (id: number, data: ApproveProcessApplicationDto) => {
    return request.post<ProcessApplication>(
      `/process/applications/${id}/approve`,
      data
    );
  },

  // 获取待审批列表
  getPendingApprovals: () => {
    return request.get<ProcessApplication[]>('/process/approvals/pending');
  },

  // 获取申请流程节点历史
  getProcessNodes: (id: number) => {
    return request.get<ProcessNode[]>(`/process/applications/${id}/nodes`);
  },
};
