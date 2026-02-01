import { ApiProperty } from '@nestjs/swagger';
import { InferAttributes, InferCreationAttributes } from 'sequelize';
import {
  AutoIncrement,
  Column,
  DataType,
  ForeignKey,
  HasMany,
  Model,
  PrimaryKey,
  Table,
} from 'sequelize-typescript';
import { Task } from 'src/task/model/task.model';
import { User } from 'src/user/model/user.model';

@Table({ tableName: 'projects' })
export class Project extends Model<
  InferAttributes<Project>,
  InferCreationAttributes<Project>
> {
  @ApiProperty()
  @PrimaryKey
  @AutoIncrement
  @Column({ type: DataType.INTEGER })
  declare id: number;

  @ApiProperty()
  @Column({ type: DataType.STRING })
  declare title: string;

  @ApiProperty()
  @Column({ type: DataType.STRING })
  declare description: string;

  @ApiProperty()
  @Column({ type: DataType.DATE })
  declare deadline: Date;

  @ApiProperty()
  @ForeignKey(() => User)
  @Column
  declare userId: number;

  @HasMany(() => Task, {
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE',
  })
  declare tasks: Task[];
}
