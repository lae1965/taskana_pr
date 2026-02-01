import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { DatabaseModule } from './database/database.module';
import { UserModule } from './user/user.module';
import { AuthModule } from './auth/auth.module';
import { TaskModule } from './task/task.module';
import { ProjectModule } from './project/project.module';
import { TagModule } from './tag/tag.module';
import { MailModule } from './mail/mail.module';
import { ConfirmModule } from './confirm/confirm.module';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'path';
import { FilesModule } from './files/files.module';

@Module({
  imports: [
    ServeStaticModule.forRoot({
      rootPath: join(__dirname, '..', 'public'),
    }),
    ConfigModule.forRoot({
      envFilePath: `.${process.env.NODE_ENV}.env`,
      isGlobal: true,
    }),
    UserModule,
    DatabaseModule,
    AuthModule,
    TaskModule,
    ProjectModule,
    TagModule,
    MailModule,
    ConfirmModule,
    FilesModule,
  ],
})
export class AppModule {}
