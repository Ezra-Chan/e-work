import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import {
  ProcessApplication,
  ProcessApplicationType,
  ProcessApplicationStatus,
} from './entities/process-application.entity';
import { ProcessNode, ProcessNodeType } from './entities/process-node.entity';
import {
  CreateProcessApplicationDto,
  UpdateProcessApplicationDto,
  ApproveProcessApplicationDto,
  QueryProcessApplicationDto,
} from './dto/process-application.dto';
import { UserService } from '../user/user.service';

@Injectable()
export class ProcessService {
  constructor(
    @InjectRepository(ProcessApplication)
    private readonly processApplicationRepository: Repository<ProcessApplication>,
    @InjectRepository(ProcessNode)
    private readonly processNodeRepository: Repository<ProcessNode>,
    private readonly userService: UserService
  ) {}

  /**
   * 创建流程申请
   */
  async create(
    createProcessApplicationDto: CreateProcessApplicationDto,
    userId: number
  ): Promise<ProcessApplication> {
    // 获取申请人信息
    const applicant = await this.userService.findOne(userId);
    if (!applicant) {
      throw new Error('申请人不存在');
    }

    // 确定审批人（默认为直接上级）
    let approverId = null;
    if (applicant.leaderId) {
      approverId = applicant.leaderId;
    }

    const application = this.processApplicationRepository.create({
      ...createProcessApplicationDto,
      applicantId: userId,
      approverId,
      status: ProcessApplicationStatus.PENDING,
    });

    const savedApplication = await this.processApplicationRepository.save(
      application
    );

    // 记录申请节点
    await this.createProcessNode(
      savedApplication.id,
      ProcessNodeType.APPLY,
      userId
    );

    return savedApplication;
  }

  /**
   * 查询流程申请列表
   */
  async findAll(
    queryDto: QueryProcessApplicationDto,
    userId: number,
    userRole: string
  ): Promise<[ProcessApplication[], number]> {
    const queryBuilder = this.processApplicationRepository
      .createQueryBuilder('application')
      .leftJoinAndSelect('application.applicant', 'applicant')
      .leftJoinAndSelect('application.approver', 'approver');

    // 根据用户角色确定查询范围
    if (userRole !== '超级管理员') {
      // 普通员工只能看到自己的申请
      // 部门管理员可以看到自己和下属的申请
      queryBuilder.andWhere(
        '(application.applicantId = :userId OR application.approverId = :userId)',
        { userId }
      );
    }

    // 应用查询条件
    if (queryDto.type) {
      queryBuilder.andWhere('application.type = :type', {
        type: queryDto.type,
      });
    }

    if (queryDto.status) {
      queryBuilder.andWhere('application.status = :status', {
        status: queryDto.status,
      });
    }

    if (queryDto.title) {
      queryBuilder.andWhere('application.title LIKE :title', {
        title: `%${queryDto.title}%`,
      });
    }

    if (queryDto.startTime) {
      queryBuilder.andWhere('application.applyTime >= :startTime', {
        startTime: queryDto.startTime,
      });
    }

    if (queryDto.endTime) {
      queryBuilder.andWhere('application.applyTime <= :endTime', {
        endTime: queryDto.endTime,
      });
    }

    queryBuilder.orderBy('application.applyTime', 'DESC');

    return await queryBuilder.getManyAndCount();
  }

  /**
   * 获取流程申请详情
   */
  async findOne(
    id: number,
    userId: number,
    userRole: string
  ): Promise<ProcessApplication> {
    const queryBuilder = this.processApplicationRepository
      .createQueryBuilder('application')
      .leftJoinAndSelect('application.applicant', 'applicant')
      .leftJoinAndSelect('application.approver', 'approver')
      .where('application.id = :id', { id });

    // 权限检查
    if (userRole !== '超级管理员') {
      queryBuilder.andWhere(
        '(application.applicantId = :userId OR application.approverId = :userId)',
        { userId }
      );
    }

    const application = await queryBuilder.getOne();

    if (!application) {
      throw new Error('申请不存在或无权限查看');
    }

    return application;
  }

  /**
   * 更新流程申请
   */
  async update(
    id: number,
    updateProcessApplicationDto: UpdateProcessApplicationDto,
    userId: number
  ): Promise<ProcessApplication> {
    const application = await this.findOne(id, userId, '普通员工'); // 检查权限

    // 只有待审批状态的申请才能被修改
    if (application.status !== ProcessApplicationStatus.PENDING) {
      throw new Error('只有待审批的申请可以修改');
    }

    // 只有申请人才能修改自己的申请
    if (application.applicantId !== userId) {
      throw new Error('无权限修改他人的申请');
    }

    Object.assign(application, updateProcessApplicationDto);
    return await this.processApplicationRepository.save(application);
  }

  /**
   * 删除流程申请
   */
  async remove(id: number, userId: number): Promise<void> {
    const application = await this.findOne(id, userId, '普通员工'); // 检查权限

    // 只有申请人才能删除自己的申请
    if (application.applicantId !== userId) {
      throw new Error('无权限删除他人的申请');
    }

    // 只有待审批状态的申请才能被删除
    if (application.status !== ProcessApplicationStatus.PENDING) {
      throw new Error('只有待审批的申请可以删除');
    }

    await this.processApplicationRepository.remove(application);
  }

  /**
   * 审批流程申请
   */
  async approve(
    id: number,
    approveDto: ApproveProcessApplicationDto,
    userId: number
  ): Promise<ProcessApplication> {
    const application = await this.findOne(id, userId, '超级管理员'); // 检查权限

    // 检查审批权限
    if (application.approverId !== userId && userId !== 1) {
      // userId !== 1 允许超级管理员审批
      throw new Error('无权限审批此申请');
    }

    // 检查申请状态
    if (application.status !== ProcessApplicationStatus.PENDING) {
      throw new Error('申请状态不允许审批');
    }

    // 更新申请状态
    application.status =
      approveDto.decision === 'approved'
        ? ProcessApplicationStatus.APPROVED
        : ProcessApplicationStatus.REJECTED;
    application.approveTime = new Date();
    application.approveRemark = approveDto.remark || '';

    const updatedApplication = await this.processApplicationRepository.save(
      application
    );

    // 记录审批节点
    const nodeType =
      approveDto.decision === 'approved'
        ? ProcessNodeType.APPROVE
        : ProcessNodeType.REJECT;
    await this.createProcessNode(id, nodeType, userId, approveDto.remark);

    return updatedApplication;
  }

  /**
   * 获取待审批列表
   */
  async getPendingApprovals(userId: number): Promise<ProcessApplication[]> {
    return await this.processApplicationRepository
      .createQueryBuilder('application')
      .leftJoinAndSelect('application.applicant', 'applicant')
      .where('application.approverId = :userId', { userId })
      .andWhere('application.status = :status', {
        status: ProcessApplicationStatus.PENDING,
      })
      .orderBy('application.applyTime', 'ASC')
      .getMany();
  }

  /**
   * 创建流程节点
   */
  private async createProcessNode(
    applicationId: number,
    nodeType: ProcessNodeType,
    operatorId: number,
    remark?: string
  ): Promise<ProcessNode> {
    const node = this.processNodeRepository.create({
      applicationId,
      nodeType,
      operatorId,
      remark: remark || '',
    });

    return await this.processNodeRepository.save(node);
  }

  /**
   * 获取申请的流程节点历史
   */
  async getProcessNodes(applicationId: number): Promise<ProcessNode[]> {
    return await this.processNodeRepository
      .createQueryBuilder('node')
      .leftJoinAndSelect('node.operator', 'operator')
      .where('node.applicationId = :applicationId', { applicationId })
      .orderBy('node.createTime', 'ASC')
      .getMany();
  }
}
