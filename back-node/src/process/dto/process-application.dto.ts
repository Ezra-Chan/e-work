import {
  IsNotEmpty,
  IsEnum,
  IsString,
  IsOptional,
  IsNumber,
  IsDateString,
  ValidateIf,
} from 'class-validator';
import {
  ProcessApplicationType,
  ProcessApplicationStatus,
} from '../entities/process-application.entity';

export class CreateProcessApplicationDto {
  @IsNotEmpty()
  @IsString()
  title: string;

  @IsNotEmpty()
  @IsEnum(ProcessApplicationType)
  type: ProcessApplicationType;

  @IsOptional()
  @IsString()
  content?: string;

  @ValidateIf(
    (object: CreateProcessApplicationDto) =>
      object.type === ProcessApplicationType.EXPENSE
  )
  @IsNumber()
  amount?: number;

  @ValidateIf((object: CreateProcessApplicationDto) =>
    [
      ProcessApplicationType.OVERTIME,
      ProcessApplicationType.LEAVE,
      ProcessApplicationType.BUSINESS_TRIP,
    ].includes(object.type)
  )
  @IsDateString()
  startDate?: string;

  @ValidateIf((object: CreateProcessApplicationDto) =>
    [
      ProcessApplicationType.OVERTIME,
      ProcessApplicationType.LEAVE,
      ProcessApplicationType.BUSINESS_TRIP,
    ].includes(object.type)
  )
  @IsDateString()
  endDate?: string;

  @ValidateIf(
    (object: CreateProcessApplicationDto) =>
      object.type === ProcessApplicationType.LEAVE
  )
  @IsNumber()
  days?: number;

  @IsOptional()
  @IsString()
  reason?: string;
}

export class UpdateProcessApplicationDto {
  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsString()
  content?: string;

  @IsOptional()
  @IsNumber()
  amount?: number;

  @IsOptional()
  @IsDateString()
  startDate?: string;

  @IsOptional()
  @IsDateString()
  endDate?: string;

  @IsOptional()
  @IsNumber()
  days?: number;

  @IsOptional()
  @IsString()
  reason?: string;
}

export class ApproveProcessApplicationDto {
  @IsNotEmpty()
  @IsEnum(['approved', 'rejected'])
  decision: 'approved' | 'rejected';

  @IsOptional()
  @IsString()
  remark?: string;
}

export class QueryProcessApplicationDto {
  @IsOptional()
  @IsEnum(ProcessApplicationType)
  type?: ProcessApplicationType;

  @IsOptional()
  @IsEnum(ProcessApplicationStatus)
  status?: ProcessApplicationStatus;

  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsDateString()
  startTime?: string;

  @IsOptional()
  @IsDateString()
  endTime?: string;
}
