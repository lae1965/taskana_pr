import { MailService } from 'src/mail/mail.service';
import { Module } from '@nestjs/common';
import { UserService } from './user.service';
import { UserController } from './user.controller';
import { userProviders } from './user.provider';
import { JwtService } from '@nestjs/jwt';
import { ConfirmModule } from 'src/confirm/confirm.module';
import { ConfirmService } from 'src/confirm/confirm.service';

@Module({
  imports: [ConfirmModule],
  controllers: [UserController],
  providers: [
    UserService,
    ConfirmService,
    MailService,
    JwtService,
    ...userProviders,
  ],
  exports: [UserService],
})
export class UserModule {}
