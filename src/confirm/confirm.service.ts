import {
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { providers } from 'src/constants';
import { Confirmation } from './model/confirm.model';
import { MailService } from 'src/mail/mail.service';

@Injectable()
export class ConfirmService {
  private readonly confirmationTime = 10 * 60 * 1000; // 10 минут
  constructor(
    @Inject(providers.CONFIRMATION_REPOSITORY)
    private confirmationRepository: typeof Confirmation,
    private readonly mailService: MailService,
  ) {}

  private generateCode() {
    return (Math.floor(Math.random() * 9000) + 1000).toString(); // от 1000 до 9999
  }

  async recoveryPasswordInit(userId: number, email: string) {
    try {
      const code = this.generateCode();

      const [recovery] = await this.confirmationRepository.findOrCreate({
        where: { userId },
      });
      await recovery.update({
        code,
        isConfirmed: false,
        codeUpdatedAt: Date.now(),
      });

      await this.mailService.sendEmailToRestorePassword(email, code);

      return `Код подтверждения создан и отправлен на email ${email}.`;
    } catch (e) {
      throw e;
    }
  }

  async recoveryPasswordConfirm(code: string) {
    try {
      const recovery = await this.confirmationRepository.findOne({
        where: { code },
      });
      if (!recovery)
        throw new NotFoundException('Такого кода подтверждения не существует');
      if (Date.now() - recovery.codeUpdatedAt > this.confirmationTime)
        throw new ConflictException('Код просрочен');
      if (recovery.isConfirmed)
        throw new ConflictException(
          'Код был подтвержден ранее и уже не актуален',
        );

      await recovery.update({
        isConfirmed: true,
        codeUpdatedAt: Date.now(),
      });

      return 'Код успешно подтверждён.';
    } catch (e) {
      throw e;
    }
  }

  async recoveryPassword(confirmation: Confirmation) {
    try {
      if (!confirmation?.code)
        throw new NotFoundException('Кода подтверждения не существует');

      if (Date.now() - confirmation.codeUpdatedAt > this.confirmationTime)
        throw new ConflictException('Код подтверждения просрочен');

      await confirmation.update({
        code: '',
        codeUpdatedAt: 0,
      });
    } catch (e) {
      throw e;
    }
  }

  async createConfirmationAccountCode(
    userId: number,
    email: string,
    forEmail: boolean = false,
  ) {
    try {
      const code = this.generateCode();

      const [confirm] = await this.confirmationRepository.findOrCreate({
        where: { userId },
      });

      await confirm.update({
        code,
        email,
        isConfirmed: false,
        codeUpdatedAt: Date.now(),
      });

      await this.mailService.sendEmailToActivateAccount(email, code, forEmail);
    } catch (e) {
      throw e;
    }
  }

  async confirmationOfAccountCode(userId: number, code: string) {
    try {
      const confirm = await this.confirmationRepository.findOne({
        where: { userId, code },
      });
      if (!confirm)
        throw new NotFoundException('Такого кода активации не существует');
      if (Date.now() - confirm.codeUpdatedAt > this.confirmationTime)
        throw new ConflictException('Код активации просрочен');
      if (confirm.isConfirmed)
        throw new ConflictException(
          'Код был подтвержден ранее и уже не актуален',
        );

      await confirm.update({
        isConfirmed: true,
        codeUpdatedAt: 0,
      });

      return confirm.email;
    } catch (e) {
      throw e;
    }
  }
}
