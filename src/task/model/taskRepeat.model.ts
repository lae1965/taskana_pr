import { ApiProperty } from '@nestjs/swagger';
import { InferAttributes, InferCreationAttributes } from 'sequelize';
import {
  AutoIncrement,
  Column,
  DataType,
  Default,
  ForeignKey,
  HasMany,
  Model,
  PrimaryKey,
  Table,
} from 'sequelize-typescript';
import { Task } from './task.model';
import { TaskRepeatItem } from './taskRepeatItem.model';

export enum TerminationType {
  NEVER = 'NEVER',
  AFTER_N_REPEATS = 'AFTER_N_REPEATS',
  AFTER_DATE = 'AFTER_DATE',
}

@Table({ tableName: 'task_repeats' })
export class TaskRepeat extends Model<
  InferAttributes<TaskRepeat>,
  InferCreationAttributes<TaskRepeat>
> {
  @ApiProperty()
  @PrimaryKey
  @AutoIncrement
  @Column({ type: DataType.INTEGER })
  declare id: number;

  @ApiProperty()
  @Default(TerminationType.NEVER)
  @Column({
    type: DataType.ENUM,
    values: [...Object.values(TerminationType)],
    allowNull: false,
  })
  declare terminationType: TerminationType;

  @ApiProperty()
  @Column({ type: DataType.INTEGER })
  declare repetitionCounts: number;

  @ApiProperty()
  @Column({ type: DataType.DATE })
  declare terminationDate: Date;

  @ApiProperty()
  @ForeignKey(() => Task)
  @Column
  declare taskId: number;

  @HasMany(() => TaskRepeatItem, {
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE',
  })
  declare taskRepeatItem: TaskRepeatItem[];
}
