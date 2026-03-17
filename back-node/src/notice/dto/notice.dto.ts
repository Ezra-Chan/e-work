import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsInt, Min, Max } from 'class-validator';

export class CreateNoticeDto {
  @ApiProperty({ description: '公告标题' })
  @IsNotEmpty()
  @IsString()
  title: string;

  @ApiProperty({ description: '公告内容' })
  @IsNotEmpty()
  @IsString()
  content: string;

  @ApiProperty({ description: '紧急程度：1-一般，2-重要，3-紧急' })
  @IsInt()
  @Min(1)
  @Max(3)
  statusId: number;

  @ApiProperty({ description: '是否置顶：0-否，1-是' })
  @IsInt()
  @Min(0)
  @Max(1)
  isTop: number;
}

export class UpdateNoticeDto {
  @ApiProperty({ description: '公告标题', required: false })
  @IsString()
  title?: string;

  @ApiProperty({ description: '公告内容', required: false })
  @IsString()
  content?: string;

  @ApiProperty({
    description: '紧急程度：1-一般，2-重要，3-紧急',
    required: false,
  })
  @IsInt()
  @Min(1)
  @Max(3)
  statusId?: number;

  @ApiProperty({ description: '是否置顶：0-否，1-是', required: false })
  @IsInt()
  @Min(0)
  @Max(1)
  isTop?: number;
}
