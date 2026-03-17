import {
  IsNotEmpty,
  IsOptional,
  IsEnum,
  IsDateString,
  Min,
  Max,
} from 'class-validator';
import { TaskPriority, TaskStatus } from '../entities/task.entity';

export class CreateTaskDto {
  @IsNotEmpty({ message: '任务标题不能为空' })
  title: string;

  @IsOptional()
  description?: string;

  @IsOptional()
  @IsEnum(TaskPriority, { message: '优先级必须是有效的枚举值' })
  priority?: TaskPriority;

  @IsOptional()
  @IsDateString({}, { message: '计划开始时间格式不正确' })
  plannedStartTime?: Date;

  @IsOptional()
  @IsDateString({}, { message: '计划完成时间格式不正确' })
  plannedEndTime?: Date;

  @IsOptional()
  @Min(0, { message: '预估工时不能为负数' })
  @Max(999, { message: '预估工时不能超过999小时' })
  estimatedHours?: number;

  @IsOptional()
  assigneeId?: number;

  @IsOptional()
  reviewerId?: number;

  @IsOptional()
  departmentId?: number;

  @IsOptional()
  tags?: string;
}

export class UpdateTaskDto extends CreateTaskDto {
  @IsOptional()
  @IsEnum(TaskStatus, { message: '状态必须是有效的枚举值' })
  status?: TaskStatus;

  @IsOptional()
  @IsDateString({}, { message: '实际开始时间格式不正确' })
  actualStartTime?: Date;

  @IsOptional()
  @IsDateString({}, { message: '实际完成时间格式不正确' })
  actualEndTime?: Date;

  @IsOptional()
  @Min(0, { message: '实际工时不能为负数' })
  @Max(999, { message: '实际工时不能超过999小时' })
  actualHours?: number;
}

export class TaskQueryDto {
  @IsOptional()
  status?: TaskStatus;

  @IsOptional()
  priority?: TaskPriority;

  @IsOptional()
  assigneeId?: number;

  @IsOptional()
  creatorId?: number;

  @IsOptional()
  departmentId?: number;

  @IsOptional()
  keyword?: string; // 标题或描述模糊搜索

  @IsOptional()
  startDate?: Date;

  @IsOptional()
  endDate?: Date;

  @IsOptional()
  page?: number;

  @IsOptional()
  pageSize?: number;
}
