import { InferAttributes, InferCreationAttributes } from 'sequelize';
import {
  AutoIncrement,
  Column,
  ForeignKey,
  Model,
  PrimaryKey,
  Table,
} from 'sequelize-typescript';
import { Tag } from './tag.model';
import { Task } from 'src/task/model/task.model';

@Table({ tableName: 'tags_tasks', timestamps: false })
export class TagTask extends Model<
  InferAttributes<TagTask>,
  InferCreationAttributes<TagTask>
> {
  @PrimaryKey
  @AutoIncrement
  @Column
  declare id: number;

  @ForeignKey(() => Tag)
  @Column
  declare tagId: number;

  @ForeignKey(() => Task)
  @Column
  declare taskId: number;
}
