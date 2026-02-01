import { UpdateUserDto } from './dto/update-user.dto';
import { ConfirmService } from './../confirm/confirm.service';
import {
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { providers } from 'src/constants';
import { User } from './model/user.model';
import { CreationAttributes, DatabaseError } from 'sequelize';
import { Confirmation } from 'src/confirm/model/confirm.model';
import { compare, hash } from 'bcrypt';
import { UpdatePasswordDto } from './dto/update-password.dto';
import * as path from 'path';
import * as fs from 'fs';

@Injectable()
export class UserService {
  constructor(
    @Inject(providers.USER_REPOSITORY) private userRepositiry: typeof User,
    private readonly confirmService: ConfirmService,
  ) {}

  async createUser(email: string, hashPassword: string, name: string) {
    try {
      const newUser: User = await this.userRepositiry.create({
        email,
        password: hashPassword,
        name,
      } as CreationAttributes<User>);

      return newUser.id;
    } catch (e) {
      if (
        e instanceof Error &&
        (e as DatabaseError).name === 'SequelizeUniqueConstraintError'
      ) {
        throw new ConflictException(
          `Пользователь c email ${email} уже существует`,
        );
      }
      throw e;
    }
  }

  async getUserByEmail(email: string, raw: boolean = false) {
    try {
      const user = await this.userRepositiry.findOne({
        where: { email },
        raw,
      });
      if (!user)
        throw new NotFoundException(
          `Пользователь с email ${email} не существует`,
        );

      return user;
    } catch (e) {
      throw e;
    }
  }

  async getUserById(id: number, raw: boolean = false) {
    try {
      const user = await this.userRepositiry.findByPk(id, {
        raw,
        attributes: { exclude: ['password'] },
      });
      if (!user)
        throw new NotFoundException(`Пользователь с id = ${id} не найден`);

      return user;
    } catch (e) {
      throw e;
    }
  }

  async recoveryPasswordInit(email: string) {
    try {
      const { id } = await this.getUserByEmail(email);
      return await this.confirmService.recoveryPasswordInit(id, email);
    } catch (e) {
      throw e;
    }
  }

  async recoveryPasswordConfirm(confirmCode: string) {
    return await this.confirmService.recoveryPasswordConfirm(confirmCode);
  }

  async recoveryPassword(email: string, password: string) {
    try {
      const user = await this.userRepositiry.findOne({
        where: { email },
        include: [{ model: Confirmation }],
      });
      if (!user)
        throw new NotFoundException(
          `Пользователь с email ${email} не существует.`,
        );

      await this.confirmService.recoveryPassword(user.confirmation);

      user.password = await hash(password, +process.env.SALT!);
      await user.save();

      return 'Пароль успешно обновлён';
    } catch (e) {
      throw e;
    }
  }

  async changePassword(
    userId: number,
    { oldPassword, newPassword }: UpdatePasswordDto,
  ) {
    try {
      const user = await this.userRepositiry.findByPk(userId);
      if (!user) throw new NotFoundException('Пользователь не найден');

      const isEqual = await compare(oldPassword, user.password);
      if (!isEqual) throw new ConflictException('Неправильный старый пароль');

      user.password = await hash(newPassword, +process.env.SALT!);
      await user.save();

      return 'Замена пароля прошла успешно';
    } catch (e) {
      throw e;
    }
  }

  async generateCodeForChangingEmail(userId: number, newEmail: string) {
    try {
      await this.getUserById(userId); // Для проверки существования пользователя с userId (если нет, выкинет 404)

      await this.confirmService.createConfirmationAccountCode(
        userId,
        newEmail,
        true,
      );
      return 'Код подтверждения создан';
    } catch (e) {
      throw e;
    }
  }

  async changeEmail(userId: number, confirmCode: string) {
    try {
      const user = await this.getUserById(userId);

      const newEmail = await this.confirmService.confirmationOfAccountCode(
        userId,
        confirmCode,
      );

      await user.update({ email: newEmail });
      return 'Email изменён';
    } catch (e) {
      throw e;
    }
  }

  async updateUser(userId: number, updateUserDto: UpdateUserDto) {
    try {
      const user = await this.getUserById(userId);

      await user.update(updateUserDto);

      return user;
    } catch (e) {
      throw e;
    }
  }

  async deleteUser(userId: number) {
    try {
      const count = await this.userRepositiry.destroy({
        where: { id: userId },
        individualHooks: true,
      });
      if (!count)
        throw new ConflictException(
          'Пользователь не удален. Возможно, неправильный id',
        );
      return count;
    } catch (e) {
      throw e;
    }
  }

  async changeAvatar(userId: number, filename?: string) {
    try {
      const user = await this.getUserById(userId);

      if (user.avatar)
        fs.rmSync(path.join(process.cwd(), 'public', 'avatars', user.avatar));

      await user.update({
        avatar: filename || '',
      });
      return user.avatar
        ? `${process.env.API_HOST}:${process.env.PORT}/avatars/${user.avatar}`
        : '';
    } catch (e) {
      throw e;
    }
  }

  async getAll() {
    const userList = await this.userRepositiry.findAll({
      attributes: { exclude: ['password'] },
      raw: true,
    });

    return userList.map((user) => ({
      ...user,
      avatar: user.avatar
        ? `${process.env.API_HOST}:${process.env.PORT}/avatars/${user.avatar}`
        : '',
    }));
  }
}
