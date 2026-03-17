import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
} from 'typeorm';
import { ProcessApplication } from './process-application.entity';
import { User } from '../../user/entities/user.entity';

export enum ProcessNodeType {
  APPLY = 'apply', // 申请
  APPROVE = 'approve', // 审批
  COMPLETE = 'complete', // 完成
  REJECT = 'reject', // 驳回
}

@Entity('process_node')
export class ProcessNode {
  @PrimaryGeneratedColumn({ type: 'bigint', comment: '节点ID' })
  id: number;

  @Column({ type: 'bigint', comment: '申请ID' })
  applicationId: number;

  @ManyToOne(() => ProcessApplication)
  @JoinColumn({ name: 'application_id' })
  application: ProcessApplication;

  @Column({
    type: 'enum',
    enum: ProcessNodeType,
    comment: '节点类型',
  })
  nodeType: ProcessNodeType;

  @Column({ type: 'bigint', nullable: true, comment: '操作人ID' })
  operatorId: number;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'operator_id' })
  operator: User;

  @Column({ type: 'text', nullable: true, comment: '操作备注' })
  remark: string;

  @CreateDateColumn({ comment: '创建时间' })
  createTime: Date;
}
