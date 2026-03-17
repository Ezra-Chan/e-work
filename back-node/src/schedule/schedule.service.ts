import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, Like } from 'typeorm';
import { Schedule } from './entities/schedule.entity';
import {
  CreateScheduleDto,
  UpdateScheduleDto,
  QueryScheduleDto,
} from './dto/schedule.dto';
import { User } from 'src/user/entities/user.entity';

@Injectable()
export class ScheduleService {
  constructor(
    @InjectRepository(Schedule)
    private readonly scheduleRepository: Repository<Schedule>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>
  ) {}

  /**
   * 创建日程
   */
  async create(
    userId: number,
    createScheduleDto: CreateScheduleDto
  ): Promise<Schedule> {
    // 验证时间逻辑
    if (
      new Date(createScheduleDto.startTime) >=
      new Date(createScheduleDto.endTime)
    ) {
      throw new HttpException(
        '开始时间必须早于结束时间',
        HttpStatus.BAD_REQUEST
      );
    }

    // 验证参与者是否存在
    if (
      createScheduleDto.participantIds &&
      createScheduleDto.participantIds.length > 0
    ) {
      const participantIds = createScheduleDto.participantIds.map(id =>
        parseInt(id)
      );
      const participants = await this.userRepository.findByIds(participantIds);
      if (participants.length !== participantIds.length) {
        throw new HttpException('部分参与者不存在', HttpStatus.BAD_REQUEST);
      }
    }

    const schedule = this.scheduleRepository.create({
      ...createScheduleDto,
      creatorId: userId,
      participantIds: createScheduleDto.participantIds?.join(',') || null,
    });

    return this.scheduleRepository.save(schedule);
  }

  /**
   * 查询日程列表
   */
  async findAll(
    userId: number,
    query: QueryScheduleDto
  ): Promise<[Schedule[], number]> {
    const {
      startDate,
      endDate,
      type,
      status,
      creatorId,
      taskId,
      page = 1,
      pageSize = 10,
    } = query;

    const where: any = {
      creatorId: userId, // 默认只查询自己的日程
    };

    // 如果是管理员或指定查询他人日程
    if (creatorId && creatorId !== userId) {
      where.creatorId = creatorId;
    }

    if (startDate && endDate) {
      where.startTime = Between(new Date(startDate), new Date(endDate));
    }

    if (type) where.type = type;
    if (status) where.status = status;
    if (taskId) where.taskId = taskId;

    return this.scheduleRepository.findAndCount({
      where,
      order: { startTime: 'ASC' },
      skip: (page - 1) * pageSize,
      take: pageSize,
      relations: ['creator'],
    });
  }

  /**
   * 根据ID查询日程详情
   */
  async findOne(id: number, userId: number): Promise<Schedule> {
    const schedule = await this.scheduleRepository.findOne({
      where: { id },
      relations: ['creator'],
    });

    if (!schedule) {
      throw new HttpException('日程不存在', HttpStatus.NOT_FOUND);
    }

    // 权限检查：只能查看自己的日程或公开日程
    if (schedule.creatorId !== userId && schedule.isPrivate) {
      throw new HttpException('无权查看此日程', HttpStatus.FORBIDDEN);
    }

    return schedule;
  }

  /**
   * 更新日程
   */
  async update(
    id: number,
    userId: number,
    updateScheduleDto: UpdateScheduleDto
  ): Promise<Schedule> {
    const schedule = await this.scheduleRepository.findOne({ where: { id } });

    if (!schedule) {
      throw new HttpException('日程不存在', HttpStatus.NOT_FOUND);
    }

    // 权限检查：只能更新自己的日程
    if (schedule.creatorId !== userId) {
      throw new HttpException('无权修改此日程', HttpStatus.FORBIDDEN);
    }

    // 验证时间逻辑
    if (updateScheduleDto.startTime && updateScheduleDto.endTime) {
      if (
        new Date(updateScheduleDto.startTime) >=
        new Date(updateScheduleDto.endTime)
      ) {
        throw new HttpException(
          '开始时间必须早于结束时间',
          HttpStatus.BAD_REQUEST
        );
      }
    }

    const updatedSchedule = await this.scheduleRepository.save({
      ...schedule,
      ...updateScheduleDto,
      participantIds: updateScheduleDto.participantIds?.join(',') || null,
    });

    return updatedSchedule;
  }

  /**
   * 删除日程
   */
  async remove(id: number, userId: number): Promise<void> {
    const schedule = await this.scheduleRepository.findOne({ where: { id } });

    if (!schedule) {
      throw new HttpException('日程不存在', HttpStatus.NOT_FOUND);
    }

    // 权限检查：只能删除自己的日程
    if (schedule.creatorId !== userId) {
      throw new HttpException('无权删除此日程', HttpStatus.FORBIDDEN);
    }

    await this.scheduleRepository.remove(schedule);
  }

  /**
   * 检测时间冲突
   */
  async checkConflicts(
    userId: number,
    startTime: Date,
    endTime: Date,
    excludeId?: number
  ): Promise<Schedule[]> {
    const conflicts = await this.scheduleRepository
      .createQueryBuilder('schedule')
      .where('schedule.creatorId = :userId', { userId })
      .andWhere('schedule.startTime < :endTime', { endTime })
      .andWhere('schedule.endTime > :startTime', { startTime })
      .andWhere('schedule.status != :cancelled', { cancelled: 'cancelled' })
      .andWhere(excludeId ? 'schedule.id != :excludeId' : '1=1', { excludeId })
      .getMany();

    return conflicts;
  }

  /**
   * 获取用户空闲时间
   */
  async getFreeTime(
    userId: number,
    date: Date
  ): Promise<{ start: Date; end: Date }[]> {
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    const busySchedules = await this.scheduleRepository
      .createQueryBuilder('schedule')
      .where('schedule.creatorId = :userId', { userId })
      .andWhere('schedule.startTime <= :endOfDay', { endOfDay })
      .andWhere('schedule.endTime >= :startOfDay', { startOfDay })
      .andWhere('schedule.status != :cancelled', { cancelled: 'cancelled' })
      .orderBy('schedule.startTime', 'ASC')
      .getMany();

    // 计算空闲时间段
    const freeTimes: { start: Date; end: Date }[] = [];
    let currentTime = startOfDay;

    for (const schedule of busySchedules) {
      if (currentTime < schedule.startTime) {
        freeTimes.push({
          start: new Date(currentTime),
          end: new Date(schedule.startTime),
        });
      }
      if (schedule.endTime > currentTime) {
        currentTime = schedule.endTime;
      }
    }

    // 添加最后的空闲时间
    if (currentTime < endOfDay) {
      freeTimes.push({
        start: new Date(currentTime),
        end: endOfDay,
      });
    }

    return freeTimes;
  }

  /**
   * 获取团队日程概览
   */
  async getTeamSchedule(
    userIds: number[],
    startDate: Date,
    endDate: Date
  ): Promise<Schedule[]> {
    return this.scheduleRepository
      .createQueryBuilder('schedule')
      .where('schedule.creatorId IN (:...userIds)', { userIds })
      .andWhere('schedule.startTime <= :endDate', { endDate })
      .andWhere('schedule.endTime >= :startDate', { startDate })
      .andWhere('schedule.status != :cancelled', { cancelled: 'cancelled' })
      .andWhere('schedule.isPrivate = :isPrivate', { isPrivate: false })
      .orderBy('schedule.startTime', 'ASC')
      .getMany();
  }
}
