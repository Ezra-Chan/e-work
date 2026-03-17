import { ApiProperty, PartialType } from '@nestjs/swagger';
import {
  IsNotEmpty,
  IsString,
  IsDateString,
  IsEnum,
  IsOptional,
  IsNumber,
  Min,
  IsDecimal,
} from 'class-validator';
import { LeaveType, LeaveStatus } from '../entities/leave.entity';

export class CreateLeaveDto {
  @ApiProperty({ description: '请假类型', enum: LeaveType })
  @IsNotEmpty()
  @IsEnum(LeaveType)
  leaveType: LeaveType;

  @ApiProperty({ description: '开始日期' })
  @IsNotEmpty()
  @IsDateString()
  startDate: string;

  @ApiProperty({ description: '结束日期' })
  @IsNotEmpty()
  @IsDateString()
  endDate: string;

  @ApiProperty({ description: '请假天数' })
  @IsNotEmpty()
  @IsNumber()
  leaveDays: number;

  @ApiProperty({ description: '请假小时数', required: false })
  @IsOptional()
  @IsNumber()
  leaveHours?: number;

  @ApiProperty({ description: '请假原因' })
  @IsNotEmpty()
  @IsString()
  reason: string;

  @ApiProperty({ description: '紧急联系人', required: false })
  @IsOptional()
  @IsString()
  emergencyContact?: string;

  @ApiProperty({ description: '紧急联系电话', required: false })
  @IsOptional()
  @IsString()
  emergencyPhone?: string;

  @ApiProperty({ description: '附件URL', required: false })
  @IsOptional()
  @IsString()
  attachmentUrl?: string;
}

export class UpdateLeaveDto extends PartialType(CreateLeaveDto) {
  @ApiProperty({ description: '请假状态', enum: LeaveStatus, required: false })
  @IsOptional()
  @IsEnum(LeaveStatus)
  status?: LeaveStatus;

  @ApiProperty({ description: '审批意见', required: false })
  @IsOptional()
  @IsString()
  approvalComment?: string;
}

export class LeaveQueryDto {
  @ApiProperty({ description: '申请人ID', required: false })
  @IsOptional()
  @IsNumber()
  applicantId?: number;

  @ApiProperty({ description: '请假类型', required: false, enum: LeaveType })
  @IsOptional()
  @IsEnum(LeaveType)
  leaveType?: LeaveType;

  @ApiProperty({ description: '开始日期', required: false })
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @ApiProperty({ description: '结束日期', required: false })
  @IsOptional()
  @IsDateString()
  endDate?: string;

  @ApiProperty({
    description: '请假状态',
    required: false,
    enum: LeaveStatus,
  })
  @IsOptional()
  @IsEnum(LeaveStatus)
  status?: LeaveStatus;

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
