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
  Request,
} from '@nestjs/common';
import { TaskService } from './task.service';
import { CreateTaskDto, UpdateTaskDto, TaskQueryDto } from './dto/task.dto';
import { AuthGuard } from '../auth/auth.guard';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';

@ApiTags('任务管理')
@ApiBearerAuth()
@UseGuards(AuthGuard)
@Controller('task')
export class TaskController {
  constructor(private readonly taskService: TaskService) {}

  @ApiOperation({ summary: '创建任务' })
  @Post()
  create(@Body() createTaskDto: CreateTaskDto, @Request() req) {
    return this.taskService.create(createTaskDto, req.user.id);
  }

  @ApiOperation({ summary: '获取任务列表' })
  @Get()
  findAll(@Query() query: TaskQueryDto, @Request() req) {
    return this.taskService.findAll(query, req.user.id);
  }

  @ApiOperation({ summary: '获取任务详情' })
  @Get(':id')
  findOne(@Param('id') id: string, @Request() req) {
    return this.taskService.findOne(+id, req.user.id);
  }

  @ApiOperation({ summary: '更新任务' })
  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateTaskDto: UpdateTaskDto,
    @Request() req
  ) {
    return this.taskService.update(+id, updateTaskDto, req.user.id);
  }

  @ApiOperation({ summary: '删除任务' })
  @Delete(':id')
  remove(@Param('id') id: string, @Request() req) {
    return this.taskService.remove(+id, req.user.id);
  }

  @ApiOperation({ summary: '获取用户任务统计' })
  @Get('stats/user')
  getUserStats(@Request() req) {
    return this.taskService.getUserStats(req.user.id);
  }

  @ApiOperation({ summary: '推荐任务执行人' })
  @Post('recommend')
  recommendAssignees(@Body() taskData: Partial<CreateTaskDto>) {
    return this.taskService.recommendAssignees(taskData);
  }
}
