import { RecoveryPasswordDTO } from './dto/recovery-password.dto';
import { NewEmailDto } from './dto/new-email.dto';
import { v4 } from 'uuid';
import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  ParseFilePipe,
  Patch,
  Post,
  Req,
  Res,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { UserService } from './user.service';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { RecoveryPasswordInitDto } from './dto/recovery-password-init.dto';
import { RecoveryPasswordConfirmDto } from './dto/recovery-password-confirm.dto';
import { AuthGuard } from 'src/auth/auth.guard';
import { UpdatePasswordDto } from './dto/update-password.dto';
import { UserRequest } from 'src/types';
import { UpdateUserDto } from './dto/update-user.dto';
import { Response } from 'express';
import { refreshTokenCookieName } from 'src/constants';
import { User } from './model/user.model';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { ConfirmCodeDto } from './dto/confirm-code.dto';
import { MessageResponseDto } from 'src/app-response.dto';
import { AvatarResponseDto } from './dto/response-dto/avatar-response.dto';

@ApiTags('User')
@Controller('user')
export class UserController {
  constructor(private readonly userService: UserService) {}
  @Post('recovery-password-init')
  @ApiOperation({
    summary: 'Восстановление пароля пользователя. Шаг 1. Создание кода.',
  })
  @ApiCreatedResponse({ type: MessageResponseDto })
  @HttpCode(HttpStatus.CREATED)
  async recoveryPasswordInit(
    @Body() { email }: RecoveryPasswordInitDto,
  ): Promise<MessageResponseDto> {
    return { message: await this.userService.recoveryPasswordInit(email) };
  }

  @Post('recovery-password-confirm')
  @ApiOperation({
    summary: 'Восстановление пароля пользователя. Шаг 2. Подтверждение кода.',
  })
  @ApiOkResponse({ type: MessageResponseDto })
  @HttpCode(HttpStatus.OK)
  async recoveryPasswordConfirm(
    @Body() { confirmCode }: RecoveryPasswordConfirmDto,
  ): Promise<MessageResponseDto> {
    return {
      message: await this.userService.recoveryPasswordConfirm(confirmCode),
    };
  }

  @Post('recovery-password')
  @ApiOperation({
    summary:
      'Восстановление пароля пользователя. Шаг 3. Сохранение нового пароля.',
  })
  @ApiOkResponse({ type: MessageResponseDto })
  @HttpCode(HttpStatus.OK)
  async recoveryPassword(
    @Body() { email, password }: RecoveryPasswordDTO,
  ): Promise<MessageResponseDto> {
    return {
      message: await this.userService.recoveryPassword(email, password),
    };
  }

  @Post('confirm-code-init')
  @ApiOperation({
    summary: 'Смена email. Шаг 1. Создание кода подтверждения.',
  })
  @ApiBearerAuth()
  @ApiCreatedResponse({ type: MessageResponseDto })
  @UseGuards(AuthGuard)
  async generateCodeForChangingEmail(
    @Body() { newEmail }: NewEmailDto,
    @Req() { userId }: UserRequest,
  ): Promise<MessageResponseDto> {
    return {
      message: await this.userService.generateCodeForChangingEmail(
        userId,
        newEmail,
      ),
    };
  }

  @Patch('change-email')
  @ApiOperation({
    summary: 'Смена email. Шаг 2. Проверка кода. Запись нового email',
  })
  @ApiBearerAuth()
  @ApiOkResponse({ type: MessageResponseDto })
  @UseGuards(AuthGuard)
  async confirmEmail(
    @Body() { confirmCode }: ConfirmCodeDto,
    @Req() { userId }: UserRequest,
  ): Promise<MessageResponseDto> {
    return {
      message: await this.userService.changeEmail(userId, confirmCode),
    };
  }

  @Patch('change-password')
  @ApiOperation({ summary: 'Смена пароля пользователя' })
  @ApiBearerAuth()
  @ApiOkResponse({ type: MessageResponseDto })
  @UseGuards(AuthGuard)
  async changePassword(
    @Body() updatePasswordDto: UpdatePasswordDto,
    @Req() { userId }: UserRequest,
  ): Promise<MessageResponseDto> {
    return {
      message: await this.userService.changePassword(userId, updatePasswordDto),
    };
  }

  @Patch('update')
  @ApiOperation({ summary: 'Редактирование пользователя' })
  @ApiBearerAuth()
  @ApiOkResponse({ type: User })
  @UseGuards(AuthGuard)
  async updateUser(
    @Body() updateUserDto: UpdateUserDto,
    @Req() { userId }: UserRequest,
  ): Promise<User> {
    return await this.userService.updateUser(userId, updateUserDto);
  }

  @Delete()
  @ApiOperation({ summary: 'Удаление пользователя' })
  @ApiBearerAuth()
  @ApiOkResponse({ type: Number })
  @UseGuards(AuthGuard)
  async deleteUser(
    @Req() { userId }: UserRequest,
    @Res({ passthrough: true }) res: Response,
  ): Promise<number> {
    try {
      const count = await this.userService.deleteUser(userId);
      res.clearCookie(refreshTokenCookieName);
      return count;
    } catch (e) {
      throw e;
    }
  }

  @Post('avatar')
  @ApiOperation({ summary: 'Создание/изменение аватара' })
  @ApiBearerAuth()
  @ApiCreatedResponse({ type: AvatarResponseDto })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
        },
      },
    },
  })
  @UseGuards(AuthGuard)
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: './public/avatars',
        filename: (req, file, callback) => {
          callback(null, `${v4()}${extname(file.originalname)}`);
        },
      }),
      fileFilter: (req, file, callback) => {
        if (/^image\/[a-z]+(?:\+[a-z]+)?$/.test(file.mimetype))
          callback(null, true);
        else
          return callback(
            new BadRequestException(
              'Неправильный mimetype файла. Загрузите изображение',
            ),
            false,
          );
      },
    }),
  )
  async uploadAvatar(
    @UploadedFile(new ParseFilePipe())
    file: Express.Multer.File,
    @Req() { userId }: UserRequest,
  ): Promise<AvatarResponseDto> {
    return {
      avatar: await this.userService.changeAvatar(userId, file.filename),
    };
  }

  @Delete('avatar')
  @ApiOperation({ summary: 'Удаление аватара пользователя' })
  @ApiBearerAuth()
  @ApiOkResponse({ type: MessageResponseDto })
  @UseGuards(AuthGuard)
  async deleteAvatar(
    @Req() { userId }: UserRequest,
  ): Promise<MessageResponseDto> {
    try {
      await this.userService.changeAvatar(userId);
      return { message: 'Аватар удалён' };
    } catch (e) {
      throw e;
    }
  }

  @Get()
  @ApiOperation({
    summary: 'Получение всех пользователей (эндпойнт для отладки)',
  })
  @ApiOkResponse({ type: [User] })
  async getAll() {
    return await this.userService.getAll();
  }
}
