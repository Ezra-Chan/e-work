import {
  IsNotEmpty,
  IsOptional,
  IsEnum,
  IsDateString,
  IsInt,
  Min,
  Max,
  IsBoolean,
} from 'class-validator';
import {
  ScheduleType,
  ScheduleStatus,
  RecurrenceType,
} from '../entities/schedule.entity';

export class CreateScheduleDto {
  @IsNotEmpty({ message: '日程标题不能为空' })
  title: string;

  @IsOptional()
  description?: string;

  @IsEnum(ScheduleType, { message: '日程类型不正确' })
  @IsNotEmpty({ message: '日程类型不能为空' })
  type: ScheduleType;

  @IsEnum(ScheduleStatus, { message: '日程状态不正确' })
  @IsNotEmpty({ message: '日程状态不能为空' })
  status: ScheduleStatus;

  @IsDateString({}, { message: '开始时间格式不正确' })
  @IsNotEmpty({ message: '开始时间不能为空' })
  startTime: string;

  @IsDateString({}, { message: '结束时间格式不正确' })
  @IsNotEmpty({ message: '结束时间不能为空' })
  endTime: string;

  @IsBoolean()
  @IsOptional()
  isAllDay?: boolean;

  @IsEnum(RecurrenceType, { message: '重复类型不正确' })
  @IsOptional()
  recurrenceType?: RecurrenceType;

  @IsInt()
  @Min(1)
  @IsOptional()
  recurrenceInterval?: number;

  @IsDateString({}, { message: '重复结束日期格式不正确' })
  @IsOptional()
  recurrenceEndDate?: string;

  @IsOptional()
  participantIds?: string[];

  @IsOptional()
  roomId?: string;

  @IsOptional()
  location?: string;

  @IsInt()
  @Min(0)
  @IsOptional()
  reminderMinutes?: number;

  @IsBoolean()
  @IsOptional()
  isPrivate?: boolean;

  @IsInt()
  @IsOptional()
  taskId?: number;
}

export class UpdateScheduleDto extends CreateScheduleDto {
  @IsInt()
  @IsNotEmpty({ message: '日程ID不能为空' })
  id: number;
}

export class QueryScheduleDto {
  @IsOptional()
  @IsDateString({}, { message: '开始时间格式不正确' })
  startDate?: string;

  @IsOptional()
  @IsDateString({}, { message: '结束时间格式不正确' })
  endDate?: string;

  @IsOptional()
  @IsEnum(ScheduleType, { message: '日程类型不正确' })
  type?: ScheduleType;

  @IsOptional()
  @IsEnum(ScheduleStatus, { message: '日程状态不正确' })
  status?: ScheduleStatus;

  @IsOptional()
  @IsInt()
  creatorId?: number;

  @IsOptional()
  @IsInt()
  taskId?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  page?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(100)
  pageSize?: number;
}
