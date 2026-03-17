import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { User } from '../../user/entities/user.entity';

export enum TaskPriority {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  URGENT = 'urgent',
}

export enum TaskStatus {
  TODO = 'todo', // 待办
  IN_PROGRESS = 'in_progress', // 进行中
  REVIEW = 'review', // 待审核
  DONE = 'done', // 已完成
  CANCELLED = 'cancelled', // 已取消
}

@Entity('tasks')
export class Task {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 200, comment: '任务标题' })
  title: string;

  @Column({ type: 'text', nullable: true, comment: '任务描述' })
  description: string;

  @Column({
    type: 'enum',
    enum: TaskPriority,
    default: TaskPriority.MEDIUM,
    comment: '任务优先级',
  })
  priority: TaskPriority;

  @Column({
    type: 'enum',
    enum: TaskStatus,
    default: TaskStatus.TODO,
    comment: '任务状态',
  })
  status: TaskStatus;

  @Column({ type: 'datetime', nullable: true, comment: '计划开始时间' })
  plannedStartTime: Date;

  @Column({ type: 'datetime', nullable: true, comment: '计划完成时间' })
  plannedEndTime: Date;

  @Column({ type: 'datetime', nullable: true, comment: '实际开始时间' })
  actualStartTime: Date;

  @Column({ type: 'datetime', nullable: true, comment: '实际完成时间' })
  actualEndTime: Date;

  @Column({ type: 'int', nullable: true, comment: '预估工时(小时)' })
  estimatedHours: number;

  @Column({ type: 'int', nullable: true, comment: '实际工时(小时)' })
  actualHours: number;

  @Column({ type: 'int', comment: '创建人ID' })
  creatorId: number;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'creatorId' })
  creator: User;

  @Column({ type: 'int', nullable: true, comment: '执行人ID' })
  assigneeId: number;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'assigneeId' })
  assignee: User;

  @Column({ type: 'int', nullable: true, comment: '审核人ID' })
  reviewerId: number;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'reviewerId' })
  reviewer: User;

  @Column({ type: 'int', nullable: true, comment: '所属部门ID' })
  departmentId: number;

  @Column({ type: 'varchar', length: 50, nullable: true, comment: '任务标签' })
  tags: string;

  @Column({ type: 'tinyint', default: 0, comment: '是否删除 0否1是' })
  isDeleted: number;

  @CreateDateColumn({ comment: '创建时间' })
  createTime: Date;

  @UpdateDateColumn({ comment: '更新时间' })
  updateTime: Date;
}
