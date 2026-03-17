import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
  ParseIntPipe,
  Request,
} from '@nestjs/common';
import { ScheduleService } from './schedule.service';
import {
  CreateScheduleDto,
  UpdateScheduleDto,
  QueryScheduleDto,
} from './dto/schedule.dto';
import { AuthGuard } from '../auth/auth.guard';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';

@ApiTags('日程管理')
@ApiBearerAuth()
@UseGuards(AuthGuard)
@Controller('schedule')
export class ScheduleController {
  constructor(private readonly scheduleService: ScheduleService) {}

  @ApiOperation({ summary: '创建日程' })
  @Post()
  create(@Body() createScheduleDto: CreateScheduleDto, @Request() req) {
    return this.scheduleService.create(req.user.id, createScheduleDto);
  }

  @ApiOperation({ summary: '查询日程列表' })
  @Get()
  findAll(@Query() query: QueryScheduleDto, @Request() req) {
    return this.scheduleService.findAll(req.user.id, query);
  }

  @ApiOperation({ summary: '查询日程详情' })
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number, @Request() req) {
    return this.scheduleService.findOne(id, req.user.id);
  }

  @ApiOperation({ summary: '更新日程' })
  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateScheduleDto: UpdateScheduleDto,
    @Request() req
  ) {
    return this.scheduleService.update(id, req.user.id, updateScheduleDto);
  }

  @ApiOperation({ summary: '删除日程' })
  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number, @Request() req) {
    return this.scheduleService.remove(id, req.user.id);
  }

  @ApiOperation({ summary: '检测时间冲突' })
  @Get('conflicts/check')
  checkConflicts(
    @Query('startTime') startTime: string,
    @Query('endTime') endTime: string,
    @Query('excludeId') excludeId: number,
    @Request() req
  ) {
    return this.scheduleService.checkConflicts(
      req.user.id,
      new Date(startTime),
      new Date(endTime),
      excludeId
    );
  }

  @ApiOperation({ summary: '获取用户空闲时间' })
  @Get('free-time/:date')
  getFreeTime(@Param('date') date: string, @Request() req) {
    return this.scheduleService.getFreeTime(req.user.id, new Date(date));
  }

  @ApiOperation({ summary: '获取团队日程概览' })
  @Get('team/overview')
  getTeamSchedule(
    @Query('userIds') userIds: string,
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string,
    @Request() req
  ) {
    const userIdArray = userIds.split(',').map(id => parseInt(id));
    return this.scheduleService.getTeamSchedule(
      userIdArray,
      new Date(startDate),
      new Date(endDate)
    );
  }
}
