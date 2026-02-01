import {
  Controller,
  Get,
  Post,
  Body,
  HttpStatus,
  HttpCode,
  Res,
  Req,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { CreateAuthDto } from './dto/create-auth.dto';
import {
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { Request, Response } from 'express';
import { refreshTokenCookieName } from 'src/constants';
import { ConfirmAccountDto } from './dto/confirm-account.dto';
import { CreateConfirmCode } from './dto/create-confirm-code.dto';
import { LoginAuthDto } from './dto/login-auth.dto';
import { RegistrationResponseDto } from './dto/response-dto/registration-response.dto';
import { UserResponseDto } from './dto/response-dto/user-response.dto';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  maxAge = 60 * 24 * 60 * 60 * 1000;
  constructor(private readonly authService: AuthService) {}

  @Post('registration')
  @ApiOperation({
    summary:
      'Регистрация пользователя. Шаг 1. Создание аккаунта и кода подтверждения',
  })
  @ApiCreatedResponse({ type: RegistrationResponseDto })
  async registration(
    @Body() createAuthDto: CreateAuthDto,
  ): Promise<RegistrationResponseDto> {
    return await this.authService.registration(createAuthDto);
  }

  @Post('account-confirmation')
  @ApiOperation({
    summary: 'Регистрация пользователя. Шаг 2. Подтверждение аккаунта',
  })
  @ApiOkResponse({ type: UserResponseDto })
  @HttpCode(HttpStatus.OK)
  async accauntConfirmation(
    @Body() { email, activateCode }: ConfirmAccountDto,
    @Res({ passthrough: true }) res: Response,
  ): Promise<UserResponseDto> {
    const { user, accessToken, refreshToken } =
      await this.authService.accountConfirmation(email, activateCode);

    res.cookie(refreshTokenCookieName, refreshToken, {
      httpOnly: true,
      maxAge: this.maxAge,
    });

    return { user, accessToken };
  }

  @Post('create-activation-code')
  @ApiOperation({ summary: 'Повторное создание кода активации аккаунта' })
  @ApiNoContentResponse()
  @HttpCode(HttpStatus.NO_CONTENT)
  async createActivationCode(@Body() { email }: CreateConfirmCode) {
    return await this.authService.createActivationCode(email);
  }

  @Post('login')
  @ApiOperation({ summary: 'Вход пользователя' })
  @ApiOkResponse({ type: UserResponseDto })
  @HttpCode(HttpStatus.OK)
  async login(
    @Body() loginAuthDto: LoginAuthDto,
    @Res({ passthrough: true }) res: Response,
  ): Promise<UserResponseDto> {
    const { user, accessToken, refreshToken } =
      await this.authService.login(loginAuthDto);

    res.cookie(refreshTokenCookieName, refreshToken, {
      httpOnly: true,
      maxAge: this.maxAge,
    });

    return { user, accessToken };
  }

  @Post('logout')
  @ApiOperation({ summary: 'Выход пользователя' })
  @ApiNoContentResponse()
  @HttpCode(HttpStatus.NO_CONTENT)
  async logout(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    await this.authService.logout(
      req.cookies[refreshTokenCookieName] as string,
    );
    res.clearCookie(refreshTokenCookieName);
    return;
  }

  @Get('refresh')
  @ApiOperation({ summary: 'Проверка/смена токена' })
  @ApiOkResponse({ type: UserResponseDto })
  async refresh(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ): Promise<UserResponseDto> {
    const { user, accessToken, refreshToken } = await this.authService.refresh(
      req.cookies[refreshTokenCookieName] as string,
    );

    res.cookie(refreshTokenCookieName, refreshToken, {
      httpOnly: true,
      maxAge: this.maxAge,
    });

    return { user, accessToken };
  }
}
