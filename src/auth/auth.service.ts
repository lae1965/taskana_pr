import { ConfirmService } from 'src/confirm/confirm.service';
import {
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { CreateAuthDto } from './dto/create-auth.dto';
import * as bcrypt from 'bcrypt';
import { UserService } from 'src/user/user.service';
import { JwtService } from '@nestjs/jwt';
import { providers } from 'src/constants';
import { Token } from './model/auth.model';
import { CreationAttributes } from 'sequelize';
import { Cron, CronExpression } from '@nestjs/schedule';
import { TokenPayload } from 'src/types';
import { LoginAuthDto } from './dto/login-auth.dto';

@Injectable()
export class AuthService {
  constructor(
    @Inject(providers.TOKEN_REPOSITORY) private tokenRepository: typeof Token,
    private readonly userService: UserService,
    private readonly confirmService: ConfirmService,
    private jwtService: JwtService,
  ) {}

  private generateTokens(payload: TokenPayload) {
    const accessToken = this.jwtService.sign(payload, {
      secret: process.env.ACCESS_KEY,
      expiresIn: process.env.ACCESS_LIVE,
    });
    const refreshToken = this.jwtService.sign(payload, {
      secret: process.env.REFRESH_KEY,
      expiresIn: process.env.REFRESH_LIVE,
    });
    return { accessToken, refreshToken };
  }

  private async createTokens(payload: TokenPayload) {
    try {
      const tokens = this.generateTokens(payload);
      const { refreshToken } = tokens;
      const { userId } = payload;

      const refreshTokenEntry = await this.tokenRepository.findOne({
        where: { userId, refreshToken },
      });
      if (refreshTokenEntry) {
        refreshTokenEntry.refreshToken = refreshToken;
        await refreshTokenEntry.save();
      } else
        await this.tokenRepository.create({
          userId,
          refreshToken,
        } as CreationAttributes<Token>);

      return tokens;
    } catch (e) {
      throw e;
    }
  }

  async registration({ email, password, name }: CreateAuthDto) {
    try {
      const hashPassword = await bcrypt.hash(password, +process.env.SALT!);
      const id = await this.userService.createUser(email, hashPassword, name);
      await this.confirmService.createConfirmationAccountCode(id, email);
      return { id, email, name };
    } catch (e) {
      throw e;
    }
  }

  async accountConfirmation(email: string, activateCode: string) {
    try {
      const user = await this.userService.getUserByEmail(email);
      if (!user)
        throw new NotFoundException(`Пользователь с почтой ${email} не найден`);

      await this.confirmService.confirmationOfAccountCode(
        user.id,
        activateCode,
      );

      const tokens = await this.createTokens({
        userId: user.id,
        email: user.email,
      });

      await user.update({ isActivate: true });

      const { password: _, ...userWithoutPassword } = user.toJSON();

      return { ...tokens, user: userWithoutPassword };
    } catch (e) {
      throw e;
    }
  }

  async createActivationCode(email: string) {
    try {
      const { id } = await this.userService.getUserByEmail(email);
      await this.confirmService.createConfirmationAccountCode(id, email);
    } catch (e) {
      throw e;
    }
  }

  async login({ email, password }: LoginAuthDto) {
    try {
      const { password: hashPassword, ...user } =
        await this.userService.getUserByEmail(email, true);

      if (!(await bcrypt.compare(password, hashPassword)))
        throw new ConflictException('Введён неправильный пароль');

      if (!user.isActivate)
        throw new UnauthorizedException('Аккаунт не активирован');

      const tokens = await this.createTokens({ userId: user.id, email });

      return { ...tokens, user };
    } catch (e) {
      throw e;
    }
  }

  async logout(refreshToken: string) {
    try {
      await this.tokenRepository.destroy({ where: { refreshToken } });
    } catch (e) {
      throw e;
    }
  }

  async refresh(refreshToken: string) {
    try {
      if (!refreshToken) throw new UnauthorizedException('Токен не существует');

      let payload: TokenPayload;
      try {
        payload = this.jwtService.verify(refreshToken, {
          secret: process.env.REFRESH_KEY,
        });
      } catch {
        throw new UnauthorizedException('Токен просрочен');
      }

      const { userId, email } = payload;

      const refreshTokenFromDB = await this.tokenRepository.findOne({
        where: { userId, refreshToken },
      });
      if (!refreshTokenFromDB)
        throw new UnauthorizedException('Токен не существует');

      const userFromDB = await this.userService.getUserById(userId, true);

      const tokens = await this.createTokens({ userId, email });

      return { ...tokens, user: userFromDB };
    } catch (e) {
      throw e;
    }
  }

  @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT)
  async clearExpiredToken() {
    const tokenList = await this.tokenRepository.findAll();
    const secret = process.env.REFRESH_KEY;

    for (const token of tokenList) {
      try {
        this.jwtService.verify(token.refreshToken, { secret });
      } catch {
        await token.destroy();
      }
    }
  }
}
