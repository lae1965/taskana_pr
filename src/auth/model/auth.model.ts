import { ApiProperty } from '@nestjs/swagger';
import { InferAttributes, InferCreationAttributes } from 'sequelize';
import {
  AutoIncrement,
  Column,
  DataType,
  ForeignKey,
  Model,
  PrimaryKey,
  Table,
} from 'sequelize-typescript';
import { User } from 'src/user/model/user.model';

@Table({ tableName: 'tokens' })
export class Token extends Model<
  InferAttributes<Token>,
  InferCreationAttributes<Token>
> {
  @ApiProperty()
  @PrimaryKey
  @AutoIncrement
  @Column({ type: DataType.INTEGER })
  declare id: number;

  @ApiProperty()
  @Column({ type: DataType.STRING })
  declare refreshToken: string;

  @ApiProperty()
  @ForeignKey(() => User)
  @Column
  declare userId: number;
}
