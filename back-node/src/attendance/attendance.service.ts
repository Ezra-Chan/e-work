import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, Like } from 'typeorm';
import {
  AttendanceRecord,
  AttendanceType,
  AttendanceStatus,
} from './entities/attendance.entity';
import {
  CreateAttendanceDto,
  UpdateAttendanceDto,
  ClockInDto,
  AttendanceQueryDto,
  AttendanceStatsDto,
} from './dto/attendance.dto';

@Injectable()
export class AttendanceService {
  constructor(
    @InjectRepository(AttendanceRecord)
    private attendanceRepository: Repository<AttendanceRecord>
  ) {}

  /**
   * 创建考勤记录
   */
  async create(
    createAttendanceDto: CreateAttendanceDto
  ): Promise<AttendanceRecord> {
    const attendance = this.attendanceRepository.create(createAttendanceDto);
    return await this.attendanceRepository.save(attendance);
  }

  /**
   * 打卡（上班/下班）
   */
  async clockIn(
    userId: number,
    clockInDto: ClockInDto
  ): Promise<AttendanceRecord> {
    const today = new Date().toISOString().split('T')[0];

    // 查找今天的考勤记录
    let attendance = await this.attendanceRepository.findOne({
      where: {
        userId,
        attendanceDate: today,
        attendanceType:
          clockInDto.type === 'clock_in'
            ? AttendanceType.CLOCK_IN
            : AttendanceType.CLOCK_OUT,
      },
    });

    if (!attendance) {
      // 创建新的考勤记录
      attendance = this.attendanceRepository.create({
        userId,
        attendanceDate: today,
        attendanceType:
          clockInDto.type === 'clock_in'
            ? AttendanceType.CLOCK_IN
            : AttendanceType.CLOCK_OUT,
        clockTime: new Date(),
        location: clockInDto.location,
        remark: clockInDto.remark,
        status: AttendanceStatus.NORMAL,
      });
    } else {
      // 更新现有记录
      attendance.clockTime = new Date();
      attendance.location = clockInDto.location;
      attendance.remark = clockInDto.remark;
    }

    return await this.attendanceRepository.save(attendance);
  }

  /**
   * 查询考勤记录列表
   */
  async findAll(query: AttendanceQueryDto) {
    const { userId, startDate, endDate, status, page = 1, limit = 10 } = query;

    const where: any = {};

    if (userId) where.userId = userId;
    if (status) where.status = status;

    if (startDate && endDate) {
      where.attendanceDate = Between(startDate, endDate);
    } else if (startDate) {
      where.attendanceDate = Between(startDate, startDate);
    }

    const [items, total] = await this.attendanceRepository.findAndCount({
      where,
      order: { attendanceDate: 'DESC', clockTime: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
      relations: ['user'],
    });

    return {
      items,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  /**
   * 查询单个考勤记录
   */
  async findOne(id: number): Promise<AttendanceRecord> {
    return await this.attendanceRepository.findOne({
      where: { id },
      relations: ['user'],
    });
  }

  /**
   * 更新考勤记录
   */
  async update(
    id: number,
    updateAttendanceDto: UpdateAttendanceDto
  ): Promise<AttendanceRecord> {
    await this.attendanceRepository.update(id, updateAttendanceDto);
    return await this.findOne(id);
  }

  /**
   * 删除考勤记录
   */
  async remove(id: number): Promise<void> {
    await this.attendanceRepository.delete(id);
  }

  /**
   * 获取考勤统计
   */
  async getStatistics(statsDto: AttendanceStatsDto) {
    const { startDate, endDate, userId, departmentId } = statsDto;

    const where: any = {
      attendanceDate: Between(startDate, endDate),
    };

    if (userId) where.userId = userId;
    // 如果有部门ID，需要关联用户表查询，这里简化处理

    const records = await this.attendanceRepository.find({ where });

    // 统计计算
    const totalRecords = records.length;
    const normalCount = records.filter(
      r => r.status === AttendanceStatus.NORMAL
    ).length;
    const lateCount = records.filter(
      r => r.status === AttendanceStatus.LATE
    ).length;
    const earlyCount = records.filter(
      r => r.status === AttendanceStatus.EARLY
    ).length;
    const absentCount = records.filter(
      r => r.status === AttendanceStatus.ABSENT
    ).length;

    // 计算平均工作时长
    const workDurations = records
      .filter(r => r.workDuration !== null)
      .map(r => r.workDuration);

    const avgWorkDuration =
      workDurations.length > 0
        ? workDurations.reduce((sum, duration) => sum + duration, 0) /
          workDurations.length
        : 0;

    return {
      totalRecords,
      normalCount,
      lateCount,
      earlyCount,
      absentCount,
      avgWorkDuration: Math.round(avgWorkDuration),
      attendanceRate:
        totalRecords > 0
          ? Math.round((normalCount / totalRecords) * 10000) / 100
          : 0,
    };
  }

  /**
   * 获取用户考勤概览
   */
  async getUserAttendanceOverview(userId: number, year: number, month: number) {
    const startDate = `${year}-${String(month).padStart(2, '0')}-01`;
    const endDate = `${year}-${String(month).padStart(2, '0')}-${new Date(
      year,
      month,
      0
    ).getDate()}`;

    const records = await this.attendanceRepository.find({
      where: {
        userId,
        attendanceDate: Between(startDate, endDate),
      },
      order: { attendanceDate: 'ASC' },
    });

    // 按日期分组统计
    const dailyStats: any = {};
    records.forEach(record => {
      const date = record.attendanceDate;
      if (!dailyStats[date]) {
        dailyStats[date] = {
          date,
          clockIn: null,
          clockOut: null,
          status: AttendanceStatus.ABSENT,
          workDuration: 0,
        };
      }

      if (record.attendanceType === AttendanceType.CLOCK_IN) {
        dailyStats[date].clockIn = record.clockTime;
      } else if (record.attendanceType === AttendanceType.CLOCK_OUT) {
        dailyStats[date].clockOut = record.clockTime;
        dailyStats[date].workDuration = record.workDuration || 0;
      }

      dailyStats[date].status = record.status;
    });

    return Object.values(dailyStats);
  }

  /**
   * 检查是否存在考勤冲突
   */
  async checkAttendanceConflict(
    userId: number,
    date: string
  ): Promise<boolean> {
    const existing = await this.attendanceRepository.findOne({
      where: {
        userId,
        attendanceDate: date,
        attendanceType: AttendanceType.CLOCK_IN,
      },
    });

    return !!existing;
  }
}
