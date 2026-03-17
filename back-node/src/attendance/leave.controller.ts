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
import { LeaveService } from './leave.service';
import { CreateLeaveDto, UpdateLeaveDto, LeaveQueryDto } from './dto/leave.dto';
import { AuthGuard } from '../auth/auth.guard';

@ApiTags('请假管理')
@Controller('leave')
export class LeaveController {
  constructor(private readonly leaveService: LeaveService) {}

  @ApiOperation({ summary: '创建请假申请' })
  @ApiBearerAuth()
  @UseGuards(AuthGuard)
  @Post()
  create(@Request() req, @Body() createLeaveDto: CreateLeaveDto) {
    const applicantId = req.user.id;
    return this.leaveService.create(applicantId, createLeaveDto);
  }

  @ApiOperation({ summary: '获取请假申请列表' })
  @ApiBearerAuth()
  @UseGuards(AuthGuard)
  @Get()
  findAll(@Query() query: LeaveQueryDto) {
    return this.leaveService.findAll(query);
  }

  @ApiOperation({ summary: '获取用户假期余额' })
  @ApiBearerAuth()
  @UseGuards(AuthGuard)
  @Get('balance')
  getUserLeaveBalance(@Request() req) {
    const userId = req.user.id;
    return this.leaveService.getUserLeaveBalance(userId);
  }

  @ApiOperation({ summary: '获取指定请假申请' })
  @ApiBearerAuth()
  @UseGuards(AuthGuard)
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.leaveService.findOne(+id);
  }

  @ApiOperation({ summary: '更新请假申请' })
  @ApiBearerAuth()
  @UseGuards(AuthGuard)
  @Patch(':id')
  update(@Param('id') id: string, @Body() updateLeaveDto: UpdateLeaveDto) {
    return this.leaveService.update(+id, updateLeaveDto);
  }

  @ApiOperation({ summary: '审批请假申请' })
  @ApiBearerAuth()
  @UseGuards(AuthGuard)
  @Post(':id/approve')
  approve(
    @Param('id') id: string,
    @Request() req,
    @Body('approvalComment') approvalComment?: string
  ) {
    const approverId = req.user.id;
    return this.leaveService.approve(+id, approverId, approvalComment);
  }

  @ApiOperation({ summary: '拒绝请假申请' })
  @ApiBearerAuth()
  @UseGuards(AuthGuard)
  @Post(':id/reject')
  reject(
    @Param('id') id: string,
    @Request() req,
    @Body('approvalComment') approvalComment: string
  ) {
    const approverId = req.user.id;
    return this.leaveService.reject(+id, approverId, approvalComment);
  }

  @ApiOperation({ summary: '删除请假申请' })
  @ApiBearerAuth()
  @UseGuards(AuthGuard)
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.leaveService.remove(+id);
  }
}
