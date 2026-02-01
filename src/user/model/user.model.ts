import { ApiProperty } from '@nestjs/swagger';
import { InferAttributes, InferCreationAttributes } from 'sequelize';
import {
  AutoIncrement,
  Column,
  Default,
  HasOne,
  HasMany,
  Model,
  PrimaryKey,
  Table,
  Unique,
  BeforeDestroy,
  DataType,
} from 'sequelize-typescript';
import { Confirmation } from 'src/confirm/model/confirm.model';
import { Token } from 'src/auth/model/auth.model';
import { Tag } from 'src/tag/model/tag.model';
import { Task } from 'src/task/model/task.model';
import { join } from 'path';
import { rmSync } from 'fs';

@Table({ tableName: 'users' })
export class User extends Model<
  InferAttributes<User>,
  InferCreationAttributes<User>
> {
  @ApiProperty()
  @PrimaryKey
  @AutoIncrement
  @Column({ type: DataType.INTEGER })
  declare id: number;

  @ApiProperty()
  @Unique
  @Column({ type: DataType.STRING })
  declare email: string;

  @ApiProperty()
  @Column({ type: DataType.STRING })
  declare password: string;

  @ApiProperty()
  @Default('')
  @Column({ type: DataType.STRING })
  declare name: string;

  @ApiProperty()
  @Default('')
  @Column({ type: DataType.STRING })
  declare theme: string;

  @ApiProperty()
  @Default('Europe/Moscow')
  @Column({ type: DataType.STRING })
  declare timeZone: string;

  @ApiProperty()
  @Default('')
  @Column({ type: DataType.STRING })
  declare avatar: string;

  @ApiProperty()
  @Default(false)
  @Column({ type: DataType.BOOLEAN })
  declare isActivate: boolean;

  @HasMany(() => Token, {
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE',
  })
  declare token: Token[];

  @HasMany(() => Task, {
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE',
  })
  declare tasks: Task[];

  @HasMany(() => Tag, {
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE',
  })
  declare tags: Tag[];

  @HasOne(() => Confirmation, {
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE',
  })
  declare confirmation: Confirmation;

  @BeforeDestroy
  static deleteAvatarFile(user: User) {
    console.log('\nI am in hook\n');

    if (user.avatar) {
      const filePath = join(process.cwd(), 'public', 'avatars', user.avatar);
      try {
        rmSync(filePath);
      } catch (e) {
        console.error(`Ошибка при удалении файла ${filePath}:`, e);
      }
    }
  }
}
