import { MailerService } from '@nestjs-modules/mailer';
import { Injectable } from '@nestjs/common';

@Injectable()
export class MailService {
  constructor(private mailerService: MailerService) {}

  //TODO Для тестирования. Из продакшена убрать!!!!!
  private correctUserEmail(email: string) {
    const [name, domen] = email.split('@');
    return `${name.split('+')[0]}@${domen}`;
  }

  async sendEmailToActivateAccount(
    email: string,
    code: string,
    forEmail: boolean,
  ) {
    const to = this.correctUserEmail(email);
    await this.mailerService.sendMail({
      to,
      subject: 'Активация аккаунта в taskanaApp',
      html: `<p>Ваш код для активации ${forEmail ? 'новой почты' : 'аккаунта'}: <b>${code}</b></p>`,
    });
  }

  async sendEmailToRestorePassword(email: string, code: string) {
    const to = this.correctUserEmail(email);
    await this.mailerService.sendMail({
      to,
      subject: 'Восстановление пароля',
      html: `<p>Ваш код для восстановления пароля: <b>${code}</b></p>`,
    });
  }
}
