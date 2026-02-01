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
import { Task } from './task.model';

@Table({ tableName: 'task_sessions' })
export class TaskSession extends Model<
  InferAttributes<TaskSession>,
  InferCreationAttributes<TaskSession>
> {
  @ApiProperty()
  @PrimaryKey
  @AutoIncrement
  @Column({ type: DataType.INTEGER })
  declare id: number;

  @ApiProperty()
  @Default(new Date(Date.now()))
  @Column({ type: DataType.DATE })
  declare startDate: Date;

  @ApiProperty()
  @Column({
    type: DataType.DATE,
    allowNull: true,
    defaultValue: null,
  })
  declare endDate: Date | null;

  @ApiProperty()
  @Default(false)
  @Column({ type: DataType.BOOLEAN })
  declare isManualEntry: boolean;

  @ApiProperty()
  @ForeignKey(() => Task)
  @Column
  declare taskId: number;
}
