import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { User } from '../../user/entities/user.entity';

export enum ProcessApplicationType {
  EXPENSE = 'expense', // 费用报销
  OVERTIME = 'overtime', // 加班申请
  LEAVE = 'leave', // 请假申请
  BUSINESS_TRIP = 'business_trip', // 出差申请
  REGULARIZATION = 'regularization', // 转正申请
  RESIGNATION = 'resignation', // 离职申请
}

export enum ProcessApplicationStatus {
  PENDING = 'pending', // 待审批
  APPROVED = 'approved', // 已批准
  REJECTED = 'rejected', // 已驳回
  COMPLETED = 'completed', // 已完成
}

@Entity('process_application')
export class ProcessApplication {
  @PrimaryGeneratedColumn({ type: 'bigint', comment: '申请ID' })
  id: number;

  @Column({ type: 'varchar', length: 255, comment: '申请标题' })
  title: string;

  @Column({
    type: 'enum',
    enum: ProcessApplicationType,
    comment: '申请类型',
  })
  type: ProcessApplicationType;

  @Column({ type: 'text', nullable: true, comment: '申请内容' })
  content: string;

  @Column({
    type: 'decimal',
    precision: 10,
    scale: 2,
    nullable: true,
    comment: '金额（费用报销）',
  })
  amount: number;

  @Column({ type: 'datetime', nullable: true, comment: '开始时间' })
  startDate: Date;

  @Column({ type: 'datetime', nullable: true, comment: '结束时间' })
  endDate: Date;

  @Column({ type: 'int', nullable: true, comment: '天数（请假）' })
  days: number;

  @Column({ type: 'text', nullable: true, comment: '原因说明' })
  reason: string;

  @Column({
    type: 'enum',
    enum: ProcessApplicationStatus,
    default: ProcessApplicationStatus.PENDING,
    comment: '申请状态',
  })
  status: ProcessApplicationStatus;

  @Column({ type: 'bigint', comment: '申请人ID' })
  applicantId: number;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'applicant_id' })
  applicant: User;

  @Column({ type: 'bigint', nullable: true, comment: '审批人ID' })
  approverId: number;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'approver_id' })
  approver: User;

  @CreateDateColumn({ comment: '申请时间' })
  applyTime: Date;

  @Column({ type: 'datetime', nullable: true, comment: '审批时间' })
  approveTime: Date;

  @Column({ type: 'text', nullable: true, comment: '审批备注' })
  approveRemark: string;

  @UpdateDateColumn({ comment: '更新时间' })
  updateTime: Date;
}
