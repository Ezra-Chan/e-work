import { ClassSerializerInterceptor, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { ServeStaticModule } from '@nestjs/serve-static';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UserModule } from './user/user.module';
import { AuthModule } from './auth/auth.module';
import { RoleModule } from './role/role.module';
import { DepartmentModule } from './department/department.module';
import { UploadModule } from './file/file.module';
import { FaceModule } from './face/face.module';
import { NationModule } from './dictionaryTable/nation/nation.module';
import { PositionModule } from './position/position.module';
import { MenuModule } from './menu/menu.module';
import { TaskModule } from './task/task.module';
import { ScheduleModule } from './schedule/schedule.module';
import { AttendanceModule } from './attendance/attendance.module';
import { NoticeModule } from './notice/notice.module';
import { ProcessModule } from './process/process.module';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'mysql',
      host: process.env.DB_HOST || 'localhost',
      port: +process.env.DB_PORT || 3306,
      username: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || 'root',
      database: process.env.DB_DATABASE || 'ework',
      synchronize: true,
      autoLoadEntities: true,
    }),
    // 将文件存储到指定路径
    ServeStaticModule.forRoot({
      rootPath: process.env.FILE_UPLOAD_PATH,
      serveRoot: '/files',
    }),
    UserModule,
    AuthModule,
    RoleModule,
    DepartmentModule,
    UploadModule,
    FaceModule,
    NationModule,
    PositionModule,
    MenuModule,
    TaskModule,
    ScheduleModule,
    AttendanceModule,
    NoticeModule,
    ProcessModule,
  ],
  controllers: [AppController],
  providers: [
    {
      provide: APP_INTERCEPTOR,
      useClass: ClassSerializerInterceptor,
    },
    AppService,
  ],
})
export class AppModule {}
