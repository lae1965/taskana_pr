import { Module } from '@nestjs/common';
import { MailService } from './mail.service';
import { MailerModule } from '@nestjs-modules/mailer';

@Module({
  providers: [MailService],
  imports: [
    MailerModule.forRoot({
      transport: {
        host: 'smtp.mail.ru',
        secure: true,
        port: 465,
        auth: {
          user: 'admin@preax.ru',
          pass: 'YzQ1hfXsUJndeB40PfAV',
        },
      },
      defaults: {
        from: `"PREAX (no reply)" <admin@preax.ru>`,
      },
    }),
  ],
  exports: [MailService],
})
export class MailModule {}
