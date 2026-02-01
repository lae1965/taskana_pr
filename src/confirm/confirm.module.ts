import { Module } from '@nestjs/common';
import { ConfirmService } from './confirm.service';
import { confirmationProviders } from './confirm.provider';
import { MailModule } from 'src/mail/mail.module';

@Module({
  imports: [MailModule],
  providers: [ConfirmService, ...confirmationProviders],
  exports: [ConfirmService],
})
export class ConfirmModule {}
