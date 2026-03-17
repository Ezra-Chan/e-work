import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { AttendanceController } from './attendance.controller';
import { LeaveController } from './leave.controller';
import { AttendanceService } from './attendance.service';
import { LeaveService } from './leave.service';
import { AttendanceRecord } from './entities/attendance.entity';
import { LeaveApplication } from './entities/leave.entity';
import { OvertimeRecord } from './entities/overtime.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      AttendanceRecord,
      LeaveApplication,
      OvertimeRecord,
    ]),
    JwtModule.register({
      secret: process.env.JWT_SECRET || 'default_secret',
      signOptions: { expiresIn: '7d' },
    }),
  ],
  controllers: [AttendanceController, LeaveController],
  providers: [AttendanceService, LeaveService],
  exports: [AttendanceService, LeaveService],
})
export class AttendanceModule {}
