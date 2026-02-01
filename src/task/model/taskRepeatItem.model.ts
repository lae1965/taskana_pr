import { ApiProperty } from '@nestjs/swagger';
import { InferAttributes, InferCreationAttributes } from 'sequelize';
import {
  AutoIncrement,
  Column,
  DataType,
  Default,
  ForeignKey,
  Model,
  PrimaryKey,
  Table,
} from 'sequelize-typescript';
import { TaskRepeat } from './taskRepeat.model';

export enum RepeatType {
  BY_DATE = 'BY_DATE',
  EVERY_N_DAYS = 'EVERY_N_DAYS',
  WEEKLY = 'WEEKLY',
  MONTHLY = 'MONTHLY',
  MONTHLY_BY_NUMBER_AND_DAY_OF_WEEK = 'MONTHLY_BY_NUMBER_AND_DAY_OF_WEEK',
}

@Table({ tableName: 'task_repeat_items' })
export class TaskRepeatItem extends Model<
  InferAttributes<TaskRepeatItem>,
  InferCreationAttributes<TaskRepeatItem>
> {
  @ApiProperty()
  @PrimaryKey
  @AutoIncrement
  @Column({ type: DataType.INTEGER })
  declare id: number;

  @ApiProperty()
  @Default(RepeatType.BY_DATE)
  @Column({
    type: DataType.ENUM,
    values: [...Object.values(RepeatType)],
    allowNull: false,
  })
  declare repeatType: RepeatType;

  @ApiProperty()
  @Column({ type: DataType.INTEGER })
  declare repeatValue1: number;

  @ApiProperty()
  @Column({ type: DataType.INTEGER })
  declare repeatValue2: number;

  @ApiProperty()
  @Column({ type: DataType.DATE })
  declare repeatDate: Date;

  @ApiProperty()
  @ForeignKey(() => TaskRepeat)
  @Column
  declare taskRepeatId: number;
}
