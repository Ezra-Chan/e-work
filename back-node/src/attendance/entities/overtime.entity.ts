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

// 加班类型枚举
export enum OvertimeType {
  WORKDAY = 'workday', // 工作日加班
  WEEKEND = 'weekend', // 周末加班
  HOLIDAY = 'holiday', // 节假日加班
}

// 加班补偿方式枚举
export enum CompensationType {
  TIME_OFF = 'time_off', // 调休
  PAYMENT = 'payment', // 加班费
}

// 加班状态枚举
export enum OvertimeStatus {
  PENDING = 'pending', // 待审批
  APPROVED = 'approved', // 已批准
  REJECTED = 'rejected', // 已拒绝
  COMPLETED = 'completed', // 已完成
}

@Entity('overtime_records')
export class OvertimeRecord {
  @ApiProperty({ description: '加班记录ID' })
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id: number;

  @ApiProperty({ description: '员工ID' })
  @Column({ name: 'employee_id', type: 'bigint' })
  employeeId: number;

  @ApiProperty({ description: '加班日期' })
  @Column({ name: 'overtime_date', type: 'date' })
  overtimeDate: string;

  @ApiProperty({ description: '加班开始时间' })
  @Column({ name: 'start_time', type: 'datetime' })
  startTime: Date;

  @ApiProperty({ description: '加班结束时间' })
  @Column({ name: 'end_time', type: 'datetime' })
  endTime: Date;

  @ApiProperty({ description: '加班时长(小时)' })
  @Column({ name: 'duration_hours', type: 'decimal', precision: 4, scale: 1 })
  durationHours: number;

  @ApiProperty({ description: '加班类型' })
  @Column({
    name: 'overtime_type',
    type: 'varchar',
    length: 20,
  })
  overtimeType: OvertimeType;

  @ApiProperty({ description: '加班原因' })
  @Column({ name: 'reason', type: 'varchar', length: 500 })
  reason: string;

  @ApiProperty({ description: '加班状态' })
  @Column({
    name: 'status',
    type: 'varchar',
    length: 20,
    default: OvertimeStatus.PENDING,
  })
  status: OvertimeStatus;

  @ApiProperty({ description: '补偿方式' })
  @Column({
    name: 'compensation_type',
    type: 'varchar',
    length: 20,
    default: CompensationType.TIME_OFF,
  })
  compensationType: CompensationType;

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

  @ApiProperty({ description: '实际完成时间' })
  @Column({ name: 'actual_end_time', type: 'datetime', nullable: true })
  actualEndTime: Date;

  @ApiProperty({ description: '备注' })
  @Column({ name: 'remark', type: 'varchar', length: 500, nullable: true })
  remark: string;

  @CreateDateColumn({ name: 'created_at', comment: '创建时间' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', comment: '更新时间' })
  updatedAt: Date;

  // 关联关系
  @ManyToOne(() => User, user => user.id)
  @JoinColumn({ name: 'employee_id' })
  employee: User;

  @ManyToOne(() => User, user => user.id)
  @JoinColumn({ name: 'approver_id' })
  approver: User;
}
