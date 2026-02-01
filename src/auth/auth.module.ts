import { ConfirmModule } from 'src/confirm/confirm.module';
import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { tokenProviders } from './auth.provider';
import { UserModule } from 'src/user/user.module';
import { JwtService } from '@nestjs/jwt';
import { ScheduleModule } from '@nestjs/schedule';

@Module({
  imports: [UserModule, ConfirmModule, ScheduleModule.forRoot()],
  controllers: [AuthController],
  providers: [AuthService, JwtService, ...tokenProviders],
})
export class AuthModule {}
