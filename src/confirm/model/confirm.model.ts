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

@Table({ tableName: 'confirmation', timestamps: false })
export class Confirmation extends Model<
  InferAttributes<Confirmation>,
  InferCreationAttributes<Confirmation>
> {
  @ApiProperty()
  @PrimaryKey
  @AutoIncrement
  @Column({ type: DataType.INTEGER })
  declare id: number;

  @ApiProperty()
  @Column({ type: DataType.STRING })
  declare code: string;

  @ApiProperty()
  @Column({ type: DataType.BOOLEAN })
  declare isConfirmed: boolean;

  @ApiProperty()
  @Column({ type: DataType.BIGINT })
  declare codeUpdatedAt: number;

  @ApiProperty()
  @Column({ type: DataType.STRING })
  declare email: string;

  @ApiProperty()
  @ForeignKey(() => User)
  @Column
  declare userId: number;
}
