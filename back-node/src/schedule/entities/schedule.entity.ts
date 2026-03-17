import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { User } from 'src/user/entities/user.entity';

export enum ScheduleType {
  TASK = 'task', // 任务相关
  MEETING = 'meeting', // 会议
  EVENT = 'event', // 事件/活动
  REMINDER = 'reminder', // 提醒事项
}

export enum ScheduleStatus {
  PENDING = 'pending', // 待处理
  CONFIRMED = 'confirmed', // 已确认
  CANCELLED = 'cancelled', // 已取消
  COMPLETED = 'completed', // 已完成
}

export enum RecurrenceType {
  NONE = 'none', // 不重复
  DAILY = 'daily', // 每天
  WEEKLY = 'weekly', // 每周
  MONTHLY = 'monthly', // 每月
  YEARLY = 'yearly', // 每年
}

@Entity('schedule')
export class Schedule {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 200, comment: '日程标题' })
  title: string;

  @Column({ type: 'text', nullable: true, comment: '日程描述' })
  description: string;

  @Column({
    type: 'enum',
    enum: ScheduleType,
    default: ScheduleType.TASK,
    comment: '日程类型',
  })
  type: ScheduleType;

  @Column({
    type: 'enum',
    enum: ScheduleStatus,
    default: ScheduleStatus.PENDING,
    comment: '日程状态',
  })
  status: ScheduleStatus;

  @Column({ type: 'datetime', comment: '开始时间' })
  startTime: Date;

  @Column({ type: 'datetime', comment: '结束时间' })
  endTime: Date;

  @Column({ type: 'boolean', default: false, comment: '是否全天事件' })
  isAllDay: boolean;

  @Column({
    type: 'enum',
    enum: RecurrenceType,
    default: RecurrenceType.NONE,
    comment: '重复类型',
  })
  recurrenceType: RecurrenceType;

  @Column({ type: 'int', nullable: true, comment: '重复间隔' })
  recurrenceInterval: number;

  @Column({ type: 'date', nullable: true, comment: '重复结束日期' })
  recurrenceEndDate: Date;

  @Column({ type: 'simple-array', nullable: true, comment: '参与者ID列表' })
  participantIds: string;

  @Column({ type: 'varchar', length: 50, nullable: true, comment: '会议室ID' })
  roomId: string;

  @Column({ type: 'varchar', length: 200, nullable: true, comment: '地点' })
  location: string;

  @Column({ type: 'int', default: 0, comment: '提醒提前分钟数' })
  reminderMinutes: number;

  @Column({ type: 'boolean', default: false, comment: '是否私有日程' })
  isPrivate: boolean;

  @Column({ type: 'int', nullable: true, comment: '关联任务ID' })
  taskId: number;

  @Column({ type: 'int', comment: '创建者ID' })
  creatorId: number;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'creatorId' })
  creator: User;

  @CreateDateColumn({ comment: '创建时间' })
  createTime: Date;

  @UpdateDateColumn({ comment: '更新时间' })
  updateTime: Date;
}
