import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';

@Entity('notice')
export class Notice {
  @ApiProperty({ description: '公告ID' })
  @PrimaryGeneratedColumn({ type: 'bigint', name: 'notice_id' })
  id: number;

  @ApiProperty({ description: '公告标题' })
  @Column({ name: 'title', type: 'varchar', length: 255 })
  title: string;

  @ApiProperty({ description: '公告内容' })
  @Column({ name: 'content', type: 'text' })
  content: string;

  @ApiProperty({ description: '紧急程度：1-一般，2-重要，3-紧急' })
  @Column({ name: 'status_id', type: 'int', default: 1 })
  statusId: number;

  @ApiProperty({ description: '是否置顶：0-否，1-是' })
  @Column({ name: 'is_top', type: 'tinyint', default: 0 })
  isTop: number;

  @ApiProperty({ description: '发布人ID' })
  @Column({ name: 'user_id', type: 'bigint' })
  userId: number;

  @ApiProperty({ description: '发布时间' })
  @CreateDateColumn({ name: 'notice_time', type: 'datetime' })
  noticeTime: Date;

  @ApiProperty({ description: '创建时间' })
  @CreateDateColumn({ name: 'created_at', type: 'datetime' })
  createdAt: Date;

  @ApiProperty({ description: '更新时间' })
  @UpdateDateColumn({ name: 'updated_at', type: 'datetime' })
  updatedAt: Date;
}
