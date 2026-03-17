import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  ParseIntPipe,
  Request,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { NoticeService } from './notice.service';
import { CreateNoticeDto } from './dto/notice.dto';
import { UpdateNoticeDto } from './dto/notice.dto';

@ApiTags('公告管理')
@ApiBearerAuth()
@Controller('notice')
export class NoticeController {
  constructor(private readonly noticeService: NoticeService) {}

  @ApiOperation({ summary: '创建公告' })
  @Post()
  create(@Body() createNoticeDto: CreateNoticeDto, @Request() req) {
    return this.noticeService.create(createNoticeDto, req.user.id);
  }

  @ApiOperation({ summary: '获取公告列表' })
  @Get()
  findAll(
    @Query('page', ParseIntPipe) page = 1,
    @Query('limit', ParseIntPipe) limit = 10,
    @Query('statusId', ParseIntPipe) statusId?: number,
    @Query('isTop', ParseIntPipe) isTop?: number
  ) {
    return this.noticeService.findAll(page, limit, statusId, isTop);
  }

  @ApiOperation({ summary: '获取公告详情' })
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.noticeService.findOne(id);
  }

  @ApiOperation({ summary: '更新公告' })
  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateNoticeDto: UpdateNoticeDto
  ) {
    return this.noticeService.update(id, updateNoticeDto);
  }

  @ApiOperation({ summary: '删除公告' })
  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.noticeService.remove(id);
  }

  @ApiOperation({ summary: '搜索公告' })
  @Get('search/:keyword')
  search(
    @Param('keyword') keyword: string,
    @Query('page', ParseIntPipe) page = 1,
    @Query('limit', ParseIntPipe) limit = 10
  ) {
    return this.noticeService.search(keyword, page, limit);
  }
}
