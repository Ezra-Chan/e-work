import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  Request,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { AttendanceService } from './attendance.service';
import {
  CreateAttendanceDto,
  UpdateAttendanceDto,
  ClockInDto,
  AttendanceQueryDto,
  AttendanceStatsDto,
} from './dto/attendance.dto';
import { AuthGuard } from '../auth/auth.guard';

@ApiTags('考勤管理')
@Controller('attendance')
export class AttendanceController {
  constructor(private readonly attendanceService: AttendanceService) {}

  @ApiOperation({ summary: '创建考勤记录' })
  @ApiBearerAuth()
  @UseGuards(AuthGuard)
  @Post()
  create(@Body() createAttendanceDto: CreateAttendanceDto) {
    return this.attendanceService.create(createAttendanceDto);
  }

  @ApiOperation({ summary: '打卡（上班/下班）' })
  @ApiBearerAuth()
  @UseGuards(AuthGuard)
  @Post('clock')
  clockIn(@Request() req, @Body() clockInDto: ClockInDto) {
    const userId = req.user.id;
    return this.attendanceService.clockIn(userId, clockInDto);
  }

  @ApiOperation({ summary: '获取考勤记录列表' })
  @ApiBearerAuth()
  @UseGuards(AuthGuard)
  @Get()
  findAll(@Query() query: AttendanceQueryDto) {
    return this.attendanceService.findAll(query);
  }

  @ApiOperation({ summary: '获取考勤统计' })
  @ApiBearerAuth()
  @UseGuards(AuthGuard)
  @Get('statistics')
  getStatistics(@Query() statsDto: AttendanceStatsDto) {
    return this.attendanceService.getStatistics(statsDto);
  }

  @ApiOperation({ summary: '获取用户考勤概览' })
  @ApiBearerAuth()
  @UseGuards(AuthGuard)
  @Get('overview/:year/:month')
  getUserAttendanceOverview(
    @Request() req,
    @Param('year') year: number,
    @Param('month') month: number
  ) {
    const userId = req.user.id;
    return this.attendanceService.getUserAttendanceOverview(
      userId,
      year,
      month
    );
  }

  @ApiOperation({ summary: '获取指定考勤记录' })
  @ApiBearerAuth()
  @UseGuards(AuthGuard)
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.attendanceService.findOne(+id);
  }

  @ApiOperation({ summary: '更新考勤记录' })
  @ApiBearerAuth()
  @UseGuards(AuthGuard)
  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateAttendanceDto: UpdateAttendanceDto
  ) {
    return this.attendanceService.update(+id, updateAttendanceDto);
  }

  @ApiOperation({ summary: '删除考勤记录' })
  @ApiBearerAuth()
  @UseGuards(AuthGuard)
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.attendanceService.remove(+id);
  }
}
