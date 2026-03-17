import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { User } from '../../user/entities/user.entity';

// 请假类型枚举
export enum LeaveType {
  ANNUAL = 'annual', // 年假
  SICK = 'sick', // 病假
  PERSONAL = 'personal', // 事假
  MARRIAGE = 'marriage', // 婚假
  MATERNITY = 'maternity', // 产假
  PATERNITY = 'paternity', // 陪产假
  FUNERAL = 'funeral', // 丧假
  OTHER = 'other', // 其他
}

// 请假状态枚举
export enum LeaveStatus {
  PENDING = 'pending', // 待审批
  APPROVED = 'approved', // 已批准
  REJECTED = 'rejected', // 已拒绝
  CANCELLED = 'cancelled', // 已取消
}

@Entity('leave_applications')
export class LeaveApplication {
  @ApiProperty({ description: '请假申请ID' })
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id: number;

  @ApiProperty({ description: '申请人ID' })
  @Column({ name: 'applicant_id', type: 'bigint' })
  applicantId: number;

  @ApiProperty({ description: '请假类型' })
  @Column({
    name: 'leave_type',
    type: 'varchar',
    length: 20,
  })
  leaveType: LeaveType;

  @ApiProperty({ description: '开始日期' })
  @Column({ name: 'start_date', type: 'date' })
  startDate: string;

  @ApiProperty({ description: '结束日期' })
  @Column({ name: 'end_date', type: 'date' })
  endDate: string;

  @ApiProperty({ description: '请假天数' })
  @Column({ name: 'leave_days', type: 'decimal', precision: 5, scale: 1 })
  leaveDays: number;

  @ApiProperty({ description: '请假小时数' })
  @Column({ name: 'leave_hours', type: 'int', nullable: true })
  leaveHours: number;

  @ApiProperty({ description: '请假原因' })
  @Column({ name: 'reason', type: 'varchar', length: 500 })
  reason: string;

  @ApiProperty({ description: '请假状态' })
  @Column({
    name: 'status',
    type: 'varchar',
    length: 20,
    default: LeaveStatus.PENDING,
  })
  status: LeaveStatus;

  @ApiProperty({ description: '审批人ID' })
  @Column({ name: 'approver_id', type: 'bigint', nullable: true })
  approverId: number;

  @ApiProperty({ description: '审批意见' })
  @Column({
    name: 'approval_comment',
    type: 'varchar',
    length: 500,
    nullable: true,
  })
  approvalComment: string;

  @ApiProperty({ description: '审批时间' })
  @Column({ name: 'approved_at', type: 'datetime', nullable: true })
  approvedAt: Date;

  @ApiProperty({ description: '附件URL' })
  @Column({
    name: 'attachment_url',
    type: 'varchar',
    length: 255,
    nullable: true,
  })
  attachmentUrl: string;

  @ApiProperty({ description: '紧急联系人' })
  @Column({
    name: 'emergency_contact',
    type: 'varchar',
    length: 50,
    nullable: true,
  })
  emergencyContact: string;

  @ApiProperty({ description: '紧急联系电话' })
  @Column({
    name: 'emergency_phone',
    type: 'varchar',
    length: 20,
    nullable: true,
  })
  emergencyPhone: string;

  @CreateDateColumn({ name: 'created_at', comment: '创建时间' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', comment: '更新时间' })
  updatedAt: Date;

  // 关联关系
  @ManyToOne(() => User, user => user.id)
  @JoinColumn({ name: 'applicant_id' })
  applicant: User;

  @ManyToOne(() => User, user => user.id)
  @JoinColumn({ name: 'approver_id' })
  approver: User;
}
