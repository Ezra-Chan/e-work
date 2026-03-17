import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, Like } from 'typeorm';
import {
  LeaveApplication,
  LeaveType,
  LeaveStatus,
} from './entities/leave.entity';
import { CreateLeaveDto, UpdateLeaveDto, LeaveQueryDto } from './dto/leave.dto';

@Injectable()
export class LeaveService {
  constructor(
    @InjectRepository(LeaveApplication)
    private leaveRepository: Repository<LeaveApplication>
  ) {}

  /**
   * 创建请假申请
   */
  async create(
    applicantId: number,
    createLeaveDto: CreateLeaveDto
  ): Promise<LeaveApplication> {
    const leave = this.leaveRepository.create({
      ...createLeaveDto,
      applicantId,
      status: LeaveStatus.PENDING,
    });
    return await this.leaveRepository.save(leave);
  }

  /**
   * 查询请假申请列表
   */
  async findAll(query: LeaveQueryDto) {
    const {
      applicantId,
      leaveType,
      startDate,
      endDate,
      status,
      page = 1,
      limit = 10,
    } = query;

    const where: any = {};

    if (applicantId) where.applicantId = applicantId;
    if (leaveType) where.leaveType = leaveType;
    if (status) where.status = status;

    if (startDate && endDate) {
      where.startDate = Between(startDate, endDate);
    }

    const [items, total] = await this.leaveRepository.findAndCount({
      where,
      order: { createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
      relations: ['applicant', 'approver'],
    });

    return {
      items,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  /**
   * 查询单个请假申请
   */
  async findOne(id: number): Promise<LeaveApplication> {
    return await this.leaveRepository.findOne({
      where: { id },
      relations: ['applicant', 'approver'],
    });
  }

  /**
   * 更新请假申请
   */
  async update(
    id: number,
    updateLeaveDto: UpdateLeaveDto
  ): Promise<LeaveApplication> {
    await this.leaveRepository.update(id, updateLeaveDto);
    return await this.findOne(id);
  }

  /**
   * 审批请假申请
   */
  async approve(
    id: number,
    approverId: number,
    approvalComment?: string
  ): Promise<LeaveApplication> {
    const leave = await this.findOne(id);
    if (!leave) {
      throw new Error('请假申请不存在');
    }

    leave.status = LeaveStatus.APPROVED;
    leave.approverId = approverId;
    leave.approvedAt = new Date();
    leave.approvalComment = approvalComment;

    return await this.leaveRepository.save(leave);
  }

  /**
   * 拒绝请假申请
   */
  async reject(
    id: number,
    approverId: number,
    approvalComment: string
  ): Promise<LeaveApplication> {
    const leave = await this.findOne(id);
    if (!leave) {
      throw new Error('请假申请不存在');
    }

    leave.status = LeaveStatus.REJECTED;
    leave.approverId = approverId;
    leave.approvedAt = new Date();
    leave.approvalComment = approvalComment;

    return await this.leaveRepository.save(leave);
  }

  /**
   * 删除请假申请
   */
  async remove(id: number): Promise<void> {
    await this.leaveRepository.delete(id);
  }

  /**
   * 获取用户假期余额
   */
  async getUserLeaveBalance(userId: number): Promise<any> {
    // 这里应该根据公司政策计算各类假期余额
    // 简化实现，返回示例数据
    const annualUsed = await this.getUsedLeaveDays(userId, LeaveType.ANNUAL);
    const sickUsed = await this.getUsedLeaveDays(userId, LeaveType.SICK);

    return {
      annualTotal: 15, // 年假总额
      annualUsed,
      annualRemaining: Math.max(0, 15 - annualUsed),
      sickTotal: 10, // 病假总额
      sickUsed,
      sickRemaining: Math.max(0, 10 - sickUsed),
    };
  }

  /**
   * 获取已使用的请假天数
   */
  private async getUsedLeaveDays(
    userId: number,
    leaveType: LeaveType
  ): Promise<number> {
    const result = await this.leaveRepository
      .createQueryBuilder('leave')
      .select('SUM(leave.leaveDays)', 'totalDays')
      .where('leave.applicantId = :userId', { userId })
      .andWhere('leave.leaveType = :leaveType', { leaveType })
      .andWhere('leave.status = :status', { status: LeaveStatus.APPROVED })
      .getRawOne();

    return result?.totalDays ? parseFloat(result.totalDays) : 0;
  }

  /**
   * 检查请假时间冲突
   */
  async checkLeaveConflict(
    userId: number,
    startDate: string,
    endDate: string
  ): Promise<boolean> {
    const conflictingLeaves = await this.leaveRepository.find({
      where: [
        {
          applicantId: userId,
          startDate: Between(startDate, endDate),
          status: LeaveStatus.APPROVED,
        },
        {
          applicantId: userId,
          endDate: Between(startDate, endDate),
          status: LeaveStatus.APPROVED,
        },
      ],
    });

    return conflictingLeaves.length > 0;
  }
}
