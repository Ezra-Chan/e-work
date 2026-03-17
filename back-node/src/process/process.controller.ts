import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Query,
  ParseIntPipe,
  Request,
} from '@nestjs/common';
import { ProcessService } from './process.service';
import {
  CreateProcessApplicationDto,
  UpdateProcessApplicationDto,
  ApproveProcessApplicationDto,
  QueryProcessApplicationDto,
} from './dto/process-application.dto';
import { AuthGuard } from '../auth/auth.guard';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiQuery,
} from '@nestjs/swagger';

@ApiTags('流程管理')
@Controller('process')
@UseGuards(AuthGuard)
@ApiBearerAuth()
export class ProcessController {
  constructor(private readonly processService: ProcessService) {}

  @Post('applications')
  @ApiOperation({ summary: '创建流程申请' })
  @ApiResponse({ status: 201, description: '申请创建成功' })
  @ApiResponse({ status: 400, description: '参数错误' })
  create(
    @Body() createProcessApplicationDto: CreateProcessApplicationDto,
    @Request() req
  ) {
    return this.processService.create(
      createProcessApplicationDto,
      req.user.userId
    );
  }

  @Get('applications')
  @ApiOperation({ summary: '查询流程申请列表' })
  @ApiQuery({ name: 'type', required: false, description: '申请类型' })
  @ApiQuery({ name: 'status', required: false, description: '申请状态' })
  @ApiQuery({ name: 'title', required: false, description: '申请标题' })
  @ApiQuery({ name: 'startTime', required: false, description: '开始时间' })
  @ApiQuery({ name: 'endTime', required: false, description: '结束时间' })
  @ApiResponse({ status: 200, description: '查询成功' })
  findAll(@Query() queryDto: QueryProcessApplicationDto, @Request() req) {
    return this.processService.findAll(
      queryDto,
      req.user.userId,
      req.user.role
    );
  }

  @Get('applications/:id')
  @ApiOperation({ summary: '获取流程申请详情' })
  @ApiResponse({ status: 200, description: '获取成功' })
  @ApiResponse({ status: 404, description: '申请不存在' })
  findOne(@Param('id', ParseIntPipe) id: number, @Request() req) {
    return this.processService.findOne(id, req.user.userId, req.user.role);
  }

  @Patch('applications/:id')
  @ApiOperation({ summary: '更新流程申请' })
  @ApiResponse({ status: 200, description: '更新成功' })
  @ApiResponse({ status: 404, description: '申请不存在' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateProcessApplicationDto: UpdateProcessApplicationDto,
    @Request() req
  ) {
    return this.processService.update(
      id,
      updateProcessApplicationDto,
      req.user.userId
    );
  }

  @Delete('applications/:id')
  @ApiOperation({ summary: '删除流程申请' })
  @ApiResponse({ status: 200, description: '删除成功' })
  @ApiResponse({ status: 404, description: '申请不存在' })
  remove(@Param('id', ParseIntPipe) id: number, @Request() req) {
    return this.processService.remove(id, req.user.userId);
  }

  @Post('applications/:id/approve')
  @ApiOperation({ summary: '审批流程申请' })
  @ApiResponse({ status: 200, description: '审批成功' })
  @ApiResponse({ status: 404, description: '申请不存在' })
  approve(
    @Param('id', ParseIntPipe) id: number,
    @Body() approveDto: ApproveProcessApplicationDto,
    @Request() req
  ) {
    return this.processService.approve(id, approveDto, req.user.userId);
  }

  @Get('approvals/pending')
  @ApiOperation({ summary: '获取待审批列表' })
  @ApiResponse({ status: 200, description: '查询成功' })
  getPendingApprovals(@Request() req) {
    return this.processService.getPendingApprovals(req.user.userId);
  }

  @Get('applications/:id/nodes')
  @ApiOperation({ summary: '获取申请流程节点历史' })
  @ApiResponse({ status: 200, description: '查询成功' })
  @ApiResponse({ status: 404, description: '申请不存在' })
  getProcessNodes(@Param('id', ParseIntPipe) id: number) {
    return this.processService.getProcessNodes(id);
  }
}
