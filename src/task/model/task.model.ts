import { ApiProperty } from '@nestjs/swagger';
import { InferAttributes, InferCreationAttributes } from 'sequelize';
import {
  AllowNull,
  AutoIncrement,
  BeforeUpdate,
  BelongsToMany,
  Column,
  DataType,
  Default,
  ForeignKey,
  HasMany,
  HasOne,
  Model,
  PrimaryKey,
  Table,
} from 'sequelize-typescript';
import { User } from 'src/user/model/user.model';
import { TaskRepeat } from './taskRepeat.model';
import { TaskSession } from './taskSession.model';
import { Tag } from 'src/tag/model/tag.model';
import { TagTask } from 'src/tag/model/tag_task.model';
import { Project } from 'src/project/model/project.model';

export enum Priority {
  BASE = 'BASE',
  IMPORTANT = 'IMPORTANT',
  CRITICAL = 'CRITICAL',
}

export enum Mood {
  TERRIBLY = 'TERRIBLY',
  UNHAPPY = 'UNHAPPY',
  NO_HOW = 'NO_HOW',
  RELAXED = 'RELAXED',
  SUPER = 'SUPER',
}

@Table({ tableName: 'tasks' })
export class Task extends Model<
  InferAttributes<Task>,
  InferCreationAttributes<Task>
> {
  @ApiProperty()
  @PrimaryKey
  @AutoIncrement
  @Column({ type: DataType.INTEGER })
  declare id: number;

  @ApiProperty()
  @Default(false)
  @Column({ type: DataType.BOOLEAN })
  declare isDone: boolean;

  @ApiProperty()
  @Default(Priority.BASE)
  @Column({
    type: DataType.ENUM,
    values: [...Object.values(Priority)],
    allowNull: false,
  })
  declare priority: Priority;

  @ApiProperty()
  @Column({ type: DataType.STRING })
  declare title: string;

  @ApiProperty()
  @Column({ type: DataType.STRING })
  declare notes: string;

  @ApiProperty()
  @Column({ type: DataType.INTEGER })
  declare plannedDuration: number;

  @ApiProperty()
  @AllowNull(true)
  @Column(DataType.DATE)
  declare plannedDate: Date | null;

  @ApiProperty()
  @Column(DataType.INTEGER)
  declare plannedWeek: number | null;

  @ApiProperty()
  @Default(false)
  @Column({ type: DataType.BOOLEAN })
  declare isTimerOn: boolean;

  @ApiProperty()
  @Default(Mood.NO_HOW)
  @Column({
    type: DataType.ENUM,
    values: [...Object.values(Mood)],
    allowNull: false,
  })
  declare mood: Mood;

  @ApiProperty()
  @Column({ type: DataType.STRING })
  declare moodNotes: string;

  @ApiProperty()
  @Default(0)
  @Column({ type: DataType.INTEGER })
  declare _dateChangesCount: number;

  @ApiProperty()
  @ForeignKey(() => User)
  @Column
  declare userId: number;

  @ApiProperty()
  @ForeignKey(() => Project)
  @AllowNull(true)
  @Column({ type: DataType.INTEGER })
  declare projectId: number | null;

  @HasOne(() => TaskRepeat, {
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE',
  })
  declare taskRepeat: TaskRepeat;

  @HasMany(() => TaskSession, {
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE',
  })
  declare taskSessions: TaskSession[];

  @BelongsToMany(() => Tag, () => TagTask)
  declare tags: Tag[];

  @ApiProperty()
  @Column(DataType.VIRTUAL)
  get totalTime(): number {
    return (
      this.taskSessions?.reduce((sum, session) => {
        const endDate = session.endDate ? session.endDate : new Date();
        return sum + (endDate.getTime() - session.startDate.getTime());
      }, 0) || 0
    );
  }

  @ApiProperty()
  @Column(DataType.VIRTUAL)
  get timeDifference(): number {
    return this.plannedDuration - this.totalTime;
  }

  @BeforeUpdate
  static icnrementDateChangeCount(instance: Task) {
    const plannedDate = 'plannedDate';
    if (
      instance.changed(plannedDate) &&
      instance.previous(plannedDate) !== null
    )
      instance._dateChangesCount++;
  }

  createTaskSession?(options?: Partial<TaskSession>): Promise<TaskSession>;
}
