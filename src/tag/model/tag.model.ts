import { ApiProperty } from '@nestjs/swagger';
import { InferAttributes, InferCreationAttributes } from 'sequelize';
import {
  AutoIncrement,
  BelongsToMany,
  Column,
  DataType,
  ForeignKey,
  Model,
  PrimaryKey,
  Table,
} from 'sequelize-typescript';
import { Task } from 'src/task/model/task.model';
import { User } from 'src/user/model/user.model';
import { TagTask } from './tag_task.model';

@Table({ tableName: 'tags' })
export class Tag extends Model<
  InferAttributes<Tag>,
  InferCreationAttributes<Tag>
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
  @ForeignKey(() => User)
  @Column
  declare userId: number;

  @BelongsToMany(() => Task, () => TagTask)
  declare tasks: Task[];
}
