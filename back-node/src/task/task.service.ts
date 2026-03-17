import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import { Task, TaskPriority, TaskStatus } from './entities/task.entity';
import { CreateTaskDto, UpdateTaskDto, TaskQueryDto } from './dto/task.dto';

@Injectable()
export class TaskService {
  constructor(
    @InjectRepository(Task)
    private readonly taskRepository: Repository<Task>
  ) {}

  async create(createTaskDto: CreateTaskDto, userId: number): Promise<Task> {
    const task = this.taskRepository.create({
      ...createTaskDto,
      creatorId: userId,
      status: TaskStatus.TODO,
    });
    return this.taskRepository.save(task);
  }

  async findAll(
    query: TaskQueryDto,
    userId: number
  ): Promise<[Task[], number]> {
    const {
      status,
      priority,
      assigneeId,
      creatorId,
      departmentId,
      keyword,
      startDate,
      endDate,
      page = 1,
      pageSize = 10,
    } = query;

    const qb = this.taskRepository
      .createQueryBuilder('task')
      .leftJoinAndSelect('task.creator', 'creator')
      .leftJoinAndSelect('task.assignee', 'assignee')
      .leftJoinAndSelect('task.reviewer', 'reviewer');

    // 权限控制：普通用户只能看到自己相关的任务
    qb.andWhere(
      '(task.creatorId = :userId OR task.assigneeId = :userId OR task.reviewerId = :userId)',
      { userId }
    );

    if (status) {
      qb.andWhere('task.status = :status', { status });
    }

    if (priority) {
      qb.andWhere('task.priority = :priority', { priority });
    }

    if (assigneeId) {
      qb.andWhere('task.assigneeId = :assigneeId', { assigneeId });
    }

    if (creatorId) {
      qb.andWhere('task.creatorId = :creatorId', { creatorId });
    }

    if (departmentId) {
      qb.andWhere('task.departmentId = :departmentId', { departmentId });
    }

    if (keyword) {
      qb.andWhere(
        '(task.title LIKE :keyword OR task.description LIKE :keyword)',
        {
          keyword: `%${keyword}%`,
        }
      );
    }

    if (startDate) {
      qb.andWhere('task.plannedEndTime >= :startDate', { startDate });
    }

    if (endDate) {
      qb.andWhere('task.plannedStartTime <= :endDate', { endDate });
    }

    qb.orderBy('task.createTime', 'DESC');

    return qb
      .skip((page - 1) * pageSize)
      .take(pageSize)
      .getManyAndCount();
  }

  async findOne(id: number, userId: number): Promise<Task> {
    const task = await this.taskRepository.findOne({
      where: { id },
      relations: ['creator', 'assignee', 'reviewer'],
    });

    if (!task) {
      throw new Error('任务不存在');
    }

    // 权限检查
    if (
      task.creatorId !== userId &&
      task.assigneeId !== userId &&
      task.reviewerId !== userId
    ) {
      throw new Error('无权访问此任务');
    }

    return task;
  }

  async update(
    id: number,
    updateTaskDto: UpdateTaskDto,
    userId: number
  ): Promise<Task> {
    const task = await this.findOne(id, userId);

    // 只有创建者或执行者可以更新任务
    if (task.creatorId !== userId && task.assigneeId !== userId) {
      throw new Error('无权更新此任务');
    }

    // 如果状态变更为进行中，记录开始时间
    if (
      updateTaskDto.status === TaskStatus.IN_PROGRESS &&
      task.status !== TaskStatus.IN_PROGRESS
    ) {
      updateTaskDto.actualStartTime = new Date();
    }

    // 如果状态变更为已完成，记录完成时间
    if (
      updateTaskDto.status === TaskStatus.DONE &&
      task.status !== TaskStatus.DONE
    ) {
      updateTaskDto.actualEndTime = new Date();

      // 计算实际工时
      if (task.actualStartTime) {
        const start = new Date(task.actualStartTime);
        const end = new Date(updateTaskDto.actualEndTime);
        updateTaskDto.actualHours = Math.ceil(
          (end.getTime() - start.getTime()) / (1000 * 60 * 60)
        );
      }
    }

    Object.assign(task, updateTaskDto);
    return this.taskRepository.save(task);
  }

  async remove(id: number, userId: number): Promise<void> {
    const task = await this.findOne(id, userId);

    // 只有创建者可以删除任务
    if (task.creatorId !== userId) {
      throw new Error('无权删除此任务');
    }

    await this.taskRepository.update(id, { isDeleted: 1 });
  }

  // 获取用户统计信息
  async getUserStats(userId: number): Promise<any> {
    const stats = {
      totalTasks: 0,
      completedTasks: 0,
      pendingTasks: 0,
      overdueTasks: 0,
      completionRate: 0,
    };

    // 统计用户相关的所有任务
    const tasks = await this.taskRepository
      .createQueryBuilder('task')
      .where(
        '(task.creatorId = :userId OR task.assigneeId = :userId OR task.reviewerId = :userId)',
        { userId }
      )
      .andWhere('task.isDeleted = 0')
      .getMany();

    stats.totalTasks = tasks.length;
    stats.completedTasks = tasks.filter(
      t => t.status === TaskStatus.DONE
    ).length;
    stats.pendingTasks = tasks.filter(t =>
      [TaskStatus.TODO, TaskStatus.IN_PROGRESS, TaskStatus.REVIEW].includes(
        t.status as TaskStatus
      )
    ).length;

    // 统计逾期任务
    const now = new Date();
    stats.overdueTasks = tasks.filter(
      t =>
        t.plannedEndTime &&
        new Date(t.plannedEndTime) < now &&
        t.status !== TaskStatus.DONE
    ).length;

    stats.completionRate =
      stats.totalTasks > 0
        ? Math.round((stats.completedTasks / stats.totalTasks) * 100)
        : 0;

    return stats;
  }

  // 智能任务推荐（简化版）
  async recommendAssignees(taskData: Partial<CreateTaskDto>): Promise<any[]> {
    // 这里可以实现更复杂的推荐算法
    // 目前返回简单的基于部门的推荐

    const candidates = await this.taskRepository
      .createQueryBuilder('task')
      .leftJoinAndSelect('task.assignee', 'assignee')
      .select(['assignee.id', 'assignee.realName'])
      .groupBy('assignee.id')
      .addGroupBy('assignee.realName')
      .orderBy('COUNT(task.id)', 'DESC')
      .limit(5)
      .getRawMany();

    return candidates.map((c, index) => ({
      userId: c.assignee_id,
      userName: c.assignee_realName,
      matchScore: Math.max(80 - index * 5, 60), // 简单的匹配度计算
    }));
  }
}
