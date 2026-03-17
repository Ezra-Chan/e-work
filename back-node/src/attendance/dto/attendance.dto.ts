import { ApiProperty, PartialType } from '@nestjs/swagger';
import {
  IsNotEmpty,
  IsString,
  IsDateString,
  IsEnum,
  IsOptional,
  IsNumber,
  Min,
} from 'class-validator';
import {
  AttendanceType,
  AttendanceStatus,
} from '../entities/attendance.entity';

export class CreateAttendanceDto {
  @ApiProperty({ description: '用户ID' })
  @IsNotEmpty()
  @IsNumber()
  userId: number;

  @ApiProperty({ description: '考勤日期' })
  @IsNotEmpty()
  @IsDateString()
  attendanceDate: string;

  @ApiProperty({ description: '考勤类型', enum: AttendanceType })
  @IsNotEmpty()
  @IsEnum(AttendanceType)
  attendanceType: AttendanceType;

  @ApiProperty({ description: '打卡时间' })
  @IsOptional()
  @IsDateString()
  clockTime?: string;

  @ApiProperty({ description: '打卡地点' })
  @IsOptional()
  @IsString()
  location?: string;

  @ApiProperty({ description: '备注' })
  @IsOptional()
  @IsString()
  remark?: string;
}

export class UpdateAttendanceDto extends PartialType(CreateAttendanceDto) {}

export class ClockInDto {
  @ApiProperty({ description: '打卡类型', enum: ['clock_in', 'clock_out'] })
  @IsNotEmpty()
  @IsString()
  type: 'clock_in' | 'clock_out';

  @ApiProperty({ description: '打卡地点' })
  @IsOptional()
  @IsString()
  location?: string;

  @ApiProperty({ description: '备注' })
  @IsOptional()
  @IsString()
  remark?: string;
}

export class AttendanceQueryDto {
  @ApiProperty({ description: '用户ID', required: false })
  @IsOptional()
  @IsNumber()
  userId?: number;

  @ApiProperty({ description: '开始日期', required: false })
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @ApiProperty({ description: '结束日期', required: false })
  @IsOptional()
  @IsDateString()
  endDate?: string;

  @ApiProperty({
    description: '考勤状态',
    required: false,
    enum: AttendanceStatus,
  })
  @IsOptional()
  @IsEnum(AttendanceStatus)
  status?: AttendanceStatus;

  @ApiProperty({ description: '页码', required: false, default: 1 })
  @IsOptional()
  @IsNumber()
  @Min(1)
  page?: number = 1;

  @ApiProperty({ description: '每页数量', required: false, default: 10 })
  @IsOptional()
  @IsNumber()
  @Min(1)
  limit?: number = 10;
}

export class AttendanceStatsDto {
  @ApiProperty({ description: '统计开始日期' })
  @IsNotEmpty()
  @IsDateString()
  startDate: string;

  @ApiProperty({ description: '统计结束日期' })
  @IsNotEmpty()
  @IsDateString()
  endDate: string;

  @ApiProperty({ description: '用户ID', required: false })
  @IsOptional()
  @IsNumber()
  userId?: number;

  @ApiProperty({ description: '部门ID', required: false })
  @IsOptional()
  @IsNumber()
  departmentId?: number;
}
