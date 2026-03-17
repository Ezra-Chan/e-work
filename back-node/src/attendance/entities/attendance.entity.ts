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

// 考勤类型枚举
export enum AttendanceType {
  CLOCK_IN = 'clock_in', // 上班打卡
  CLOCK_OUT = 'clock_out', // 下班打卡
  LATE = 'late', // 迟到
  EARLY_LEAVE = 'early_leave', // 早退
  ABSENTEEISM = 'absenteeism', // 旷工
  BUSINESS_TRIP = 'business_trip', // 出差
  OVERTIME = 'overtime', // 加班
}

// 考勤状态枚举
export enum AttendanceStatus {
  NORMAL = 'normal', // 正常
  LATE = 'late', // 迟到
  EARLY = 'early', // 早退
  ABSENT = 'absent', // 缺勤
  LEAVE_EARLY = 'leave_early', // 请假早退
}

@Entity('attendance_records')
export class AttendanceRecord {
  @ApiProperty({ description: '考勤记录ID' })
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id: number;

  @ApiProperty({ description: '用户ID' })
  @Column({ name: 'user_id', type: 'bigint' })
  userId: number;

  @ApiProperty({ description: '考勤日期' })
  @Column({ name: 'attendance_date', type: 'date' })
  attendanceDate: string;

  @ApiProperty({ description: '考勤类型' })
  @Column({
    name: 'attendance_type',
    type: 'varchar',
    length: 20,
    default: AttendanceType.CLOCK_IN,
  })
  attendanceType: AttendanceType;

  @ApiProperty({ description: '打卡时间' })
  @Column({ name: 'clock_time', type: 'datetime', nullable: true })
  clockTime: Date;

  @ApiProperty({ description: '考勤状态' })
  @Column({
    name: 'status',
    type: 'varchar',
    length: 20,
    default: AttendanceStatus.NORMAL,
  })
  status: AttendanceStatus;

  @ApiProperty({ description: '工作时长(分钟)' })
  @Column({ name: 'work_duration', type: 'int', nullable: true })
  workDuration: number;

  @ApiProperty({ description: '迟到分钟数' })
  @Column({ name: 'late_minutes', type: 'int', default: 0 })
  lateMinutes: number;

  @ApiProperty({ description: '早退分钟数' })
  @Column({ name: 'early_minutes', type: 'int', default: 0 })
  earlyMinutes: number;

  @ApiProperty({ description: '打卡地点' })
  @Column({ name: 'location', type: 'varchar', length: 255, nullable: true })
  location: string;

  @ApiProperty({ description: '备注' })
  @Column({ name: 'remark', type: 'varchar', length: 500, nullable: true })
  remark: string;

  @ApiProperty({ description: '审批状态' })
  @Column({
    name: 'approval_status',
    type: 'varchar',
    length: 20,
    default: 'approved',
  })
  approvalStatus: string;

  @ApiProperty({ description: '审批人ID' })
  @Column({ name: 'approver_id', type: 'bigint', nullable: true })
  approverId: number;

  @ApiProperty({ description: '审批时间' })
  @Column({ name: 'approved_at', type: 'datetime', nullable: true })
  approvedAt: Date;

  @CreateDateColumn({ name: 'created_at', comment: '创建时间' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', comment: '更新时间' })
  updatedAt: Date;

  // 关联关系
  @ManyToOne(() => User)
  @JoinColumn({ name: 'user_id' })
  user: User;
}
