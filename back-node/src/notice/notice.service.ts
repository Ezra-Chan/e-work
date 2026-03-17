import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Notice } from './entities/notice.entity';
import { CreateNoticeDto } from './dto/notice.dto';
import { UpdateNoticeDto } from './dto/notice.dto';

@Injectable()
export class NoticeService {
  constructor(
    @InjectRepository(Notice) private noticeRepository: Repository<Notice>
  ) {}

  async create(
    createNoticeDto: CreateNoticeDto,
    userId: number
  ): Promise<Notice> {
    const notice = this.noticeRepository.create({
      ...createNoticeDto,
      userId,
      noticeTime: new Date(),
    });
    return this.noticeRepository.save(notice);
  }

  async findAll(
    page = 1,
    limit = 10,
    statusId?: number,
    isTop?: number
  ): Promise<[Notice[], number]> {
    const queryBuilder = this.noticeRepository
      .createQueryBuilder('notice')
      .orderBy('notice.is_top', 'DESC')
      .addOrderBy('notice.notice_time', 'DESC');

    if (statusId !== undefined) {
      queryBuilder.andWhere('notice.status_id = :statusId', { statusId });
    }

    if (isTop !== undefined) {
      queryBuilder.andWhere('notice.is_top = :isTop', { isTop });
    }

    return queryBuilder
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();
  }

  async findOne(id: number): Promise<Notice> {
    const notice = await this.noticeRepository.findOne({ where: { id } });
    if (!notice) {
      throw new NotFoundException(`公告ID ${id} 不存在`);
    }
    return notice;
  }

  async update(id: number, updateNoticeDto: UpdateNoticeDto): Promise<Notice> {
    const notice = await this.findOne(id);
    Object.assign(notice, updateNoticeDto);
    if (
      updateNoticeDto.hasOwnProperty('statusId') ||
      updateNoticeDto.hasOwnProperty('isTop')
    ) {
      notice.updatedAt = new Date();
    }
    return this.noticeRepository.save(notice);
  }

  async remove(id: number): Promise<void> {
    const notice = await this.findOne(id);
    await this.noticeRepository.remove(notice);
  }

  async search(
    keyword: string,
    page = 1,
    limit = 10
  ): Promise<[Notice[], number]> {
    return this.noticeRepository
      .createQueryBuilder('notice')
      .where('notice.title LIKE :keyword OR notice.content LIKE :keyword', {
        keyword: `%${keyword}%`,
      })
      .orderBy('notice.is_top', 'DESC')
      .addOrderBy('notice.notice_time', 'DESC')
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();
  }
}
