import {
  RepeatType,
  TaskRepeatItem,
} from 'src/task/model/taskRepeatItem.model';
import { TaskRepeat, TerminationType } from 'src/task/model/taskRepeat.model';
import { UpdateTaskDto } from './dto/update-task.dto';
import {
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { providers } from 'src/constants';
import { Mood, Task } from './model/task.model';
import { CreateTaskDto, CreateTaskRepeatItemDto } from './dto/create-task.dto';
import sequelize, {
  CreationAttributes,
  Model,
  Op,
  Transaction,
  WhereOptions,
} from 'sequelize';
import { TaskSession } from './model/taskSession.model';
import * as moment from 'moment';
import { Tag } from 'src/tag/model/tag.model';
import { QueryByConditions } from 'src/types';
import * as util from 'util';

moment().format();

@Injectable()
export class TaskService {
  constructor(
    @Inject(providers.TASK_REPOSITORY) private taskRepository: typeof Task,
    @Inject(providers.TASK_REPEAT_REPOSITORY)
    private taskRepeatRepository: typeof TaskRepeat,
    @Inject(providers.TASK_REPEAT_ITEM_REPOSITORY)
    private taskRepeatItemRepository: typeof TaskRepeatItem,
    @Inject(providers.TASK_SESSION_REPOSITORY)
    private taskSessionRepository: typeof TaskSession,
  ) {}

  private async rewriteRepository<T extends Model, P>(
    repository: {
      findAll: (options: { where: { [key: string]: any } }) => Promise<T[]>;
      create: (data: CreationAttributes<T>) => Promise<T>;
    },
    itemsData: Partial<P>[] | undefined,
    parentId: number,
    parentIdFieldName: string,
  ) {
    try {
      const existingItems = await repository.findAll({
        where: { [parentIdFieldName]: parentId },
      });

      if (itemsData) {
        let index: number = -1;
        if (itemsData.length) {
          await Promise.all(
            itemsData.map(async (itemData, i: number) => {
              const existingItem = existingItems[i];
              index = i;
              if (existingItem) await existingItem.update(itemData);
              else
                await repository.create({
                  [parentIdFieldName]: parentId,
                  ...itemData,
                } as unknown as CreationAttributes<T>);
            }),
          );
        }
        await Promise.all(
          existingItems.slice(index + 1).map(async (item) => {
            await item.destroy();
          }),
        );
      }
    } catch (e) {
      throw e;
    }
  }

  private prepareTaskToDatabase<T extends CreateTaskDto | UpdateTaskDto>(
    taskDto: T,
  ): T {
    const taskData: T = { ...taskDto };
    if (taskDto instanceof UpdateTaskDto && taskDto.taskSessions)
      (taskData as UpdateTaskDto).taskSessions = [...taskDto.taskSessions];
    if (taskDto.tagIds) taskData.tagIds = [...taskDto.tagIds];
    if (taskDto.taskRepeat && Object.keys(taskDto.taskRepeat).length) {
      taskData.taskRepeat = { ...taskDto.taskRepeat };
      if (taskDto.taskRepeat.taskRepeatItem) {
        taskData.taskRepeat.taskRepeatItem =
          taskDto.taskRepeat?.taskRepeatItem?.map(
            (item: CreateTaskRepeatItemDto) => {
              const repeatItem: Partial<TaskRepeatItem> = { ...item };
              switch (item.repeatType) {
                case RepeatType.BY_DATE:
                  repeatItem.repeatDate = item.repeatDate;
                  break;
                case RepeatType.EVERY_N_DAYS:
                  repeatItem.repeatValue1 = item.daysBetwenRepeat;
                  break;
                case RepeatType.WEEKLY:
                  repeatItem.repeatValue1 = item.dayOfWeek;
                  break;
                case RepeatType.MONTHLY:
                  repeatItem.repeatValue1 = item.dayOfMonth;
                  break;
                case RepeatType.MONTHLY_BY_NUMBER_AND_DAY_OF_WEEK:
                  repeatItem.repeatValue1 = item.weekOfMonth;
                  repeatItem.repeatValue2 = item.dayOfWeek;
                  break;
              }
              return repeatItem;
            },
          );
      }
    }

    return taskData;
  }

  private prepareTaskToClient(taskResponse: Task) {
    taskResponse = taskResponse.toJSON();

    return {
      ...taskResponse,
      taskSessions: [...(taskResponse.taskSessions || [])],
      taskRepeat: taskResponse.taskRepeat
        ? {
            ...taskResponse.taskRepeat,
            taskRepeatItem:
              taskResponse.taskRepeat?.taskRepeatItem?.map(
                (item: TaskRepeatItem) => {
                  const repeatItem: Partial<
                    CreateTaskRepeatItemDto & { id: number }
                  > = {
                    repeatType: item.repeatType,
                    id: item.id,
                  };
                  switch (item.repeatType) {
                    case RepeatType.BY_DATE:
                      repeatItem.repeatDate = item.repeatDate;
                      break;
                    case RepeatType.EVERY_N_DAYS:
                      repeatItem.daysBetwenRepeat = item.repeatValue1;
                      break;
                    case RepeatType.WEEKLY:
                      repeatItem.dayOfWeek = item.repeatValue1;
                      break;
                    case RepeatType.MONTHLY:
                      repeatItem.dayOfMonth = item.repeatValue1;
                      break;
                    case RepeatType.MONTHLY_BY_NUMBER_AND_DAY_OF_WEEK:
                      repeatItem.weekOfMonth = item.repeatValue1;
                      repeatItem.dayOfWeek = item.repeatValue2;
                      break;
                  }
                  return repeatItem;
                },
              ) || [],
          }
        : {},
    };
  }

  async createTask(userId: number, createTaskDto: CreateTaskDto) {
    let transaction: Transaction | undefined;
    try {
      const taskDate = this.prepareTaskToDatabase(createTaskDto);

      transaction = await this.taskRepository.sequelize?.transaction();

      const taskResponse = await this.taskRepository.create(
        { userId, ...taskDate } as unknown as CreationAttributes<Task>,
        {
          include: [{ model: TaskRepeat, include: [TaskRepeatItem] }],
          transaction,
        },
      );

      if (taskDate.tagIds)
        await taskResponse.$set('tags', taskDate.tagIds, { transaction });

      await transaction?.commit();

      return await this.getOneTask(taskResponse.id);
    } catch (e) {
      await transaction?.rollback();
      throw e;
    }
  }

  async updateTask(taskId: number, updateTaskDto: UpdateTaskDto) {
    try {
      const taskFullData: UpdateTaskDto =
        this.prepareTaskToDatabase(updateTaskDto);

      const {
        taskRepeat: repeat,
        taskSessions: taskDataSessions,
        tagIds,
        ...taskData
      } = taskFullData;

      const task = await this.taskRepository.findByPk(taskId);
      if (!task)
        throw new NotFoundException(`Задача с taskId = ${taskId} не найдена`);
      await task.update(taskData);

      await this.rewriteRepository(
        this.taskSessionRepository,
        taskDataSessions,
        task.id,
        'taskId',
      );

      if (tagIds) await task.$set('tags', tagIds);

      if (repeat) {
        let taskRepeat = await this.taskRepeatRepository.findOne({
          where: { taskId },
        });
        if (Object.keys(repeat).length) {
          const { taskRepeatItem: taskDataRepeatItem, ...taskDataRepeat } =
            repeat;

          if (!taskRepeat)
            taskRepeat = await this.taskRepeatRepository.create({
              taskId,
              ...taskDataRepeat,
            } as CreationAttributes<TaskRepeat>);
          else await taskRepeat.update(taskDataRepeat);

          await this.rewriteRepository(
            this.taskRepeatItemRepository,
            taskDataRepeatItem,
            taskRepeat.id,
            'taskRepeatId',
          );
        } else if (taskRepeat) await taskRepeat.destroy();
      }

      return await this.getOneTask(taskId);
    } catch (e) {
      throw e;
    }
  }

  async deleteTask(id: number) {
    try {
      await this.taskRepository.destroy({ where: { id } });
    } catch (e) {
      throw e;
    }
  }

  async cloneTaskAfterFinishing(parentTaskId: number) {
    const getPlannedDate = (
      taskRepeat: Partial<TaskRepeat>,
      taskRepeatItem: TaskRepeatItem[],
    ) => {
      const currentDate = moment().startOf('day');

      switch (taskRepeat.terminationType) {
        case TerminationType.AFTER_DATE:
          if (
            moment(taskRepeat.terminationDate)
              .startOf('day')
              .isSameOrBefore(currentDate)
          )
            return null;
          break;
        case TerminationType.AFTER_N_REPEATS:
          if (taskRepeat.repetitionCounts! < 1) return null;
          taskRepeat.repetitionCounts!--;
          break;
        default:
          break;
      }

      const dates = taskRepeatItem.map((item) => {
        switch (item.repeatType) {
          case RepeatType.BY_DATE:
            return moment(item.repeatDate).startOf('day');
          case RepeatType.EVERY_N_DAYS:
            return currentDate.add(item.repeatValue1, 'days');
          case RepeatType.WEEKLY:
            return currentDate.add(
              (item.repeatValue1 - currentDate.isoWeekday() + 7) % 7 || 7,
              'days',
            );
          case RepeatType.MONTHLY: {
            const repeatDays = item.repeatValue1;
            let repeatDate = currentDate
              .startOf('month')
              .add(repeatDays, 'days');
            let repeatMonth = currentDate.month();

            if (repeatDate.isSameOrBefore(currentDate)) {
              repeatDate = repeatDate.add(1, 'months');
              repeatMonth++;
              if (repeatMonth === 12) repeatMonth = 0;
            }

            //Если количество дней в месяце меньше даты повтора, устанавливаем дату повтора на последний день месяца
            if (repeatDate.month() !== repeatMonth)
              repeatDate = repeatDate.subtract(1, 'months').endOf('month');
            return repeatDate;
          }
          case RepeatType.MONTHLY_BY_NUMBER_AND_DAY_OF_WEEK: {
            let firstDayOfMonth = currentDate.startOf('month');
            const repeatWeek = item.repeatValue1;
            const repeatDayOfWeek = item.repeatValue2;
            const currentWeek =
              currentDate.isoWeek() - firstDayOfMonth.isoWeek() + 1;
            const currentDayOfWeek = currentDate.isoWeekday();
            if (
              currentWeek > repeatWeek ||
              (currentWeek === repeatWeek &&
                currentDayOfWeek >= repeatDayOfWeek)
            )
              firstDayOfMonth = firstDayOfMonth.add(1, 'months');

            let firstDayOfWeek = firstDayOfMonth.isoWeekday(repeatDayOfWeek);
            if (firstDayOfWeek.month() < firstDayOfMonth.month())
              firstDayOfWeek = firstDayOfWeek.add(1, 'weeks');

            let repeatDate = firstDayOfWeek.add(repeatWeek - 1, 'weeks');
            while (repeatDate.month() > firstDayOfMonth.month())
              repeatDate = repeatDate.subtract(1, 'weeks');

            return repeatDate;
          }
        }
      });
      if (!dates.length) return null;

      const plannedDate = moment.min(dates as unknown as moment.Moment);
      if (
        taskRepeat.terminationType === TerminationType.AFTER_DATE &&
        moment(taskRepeat.terminationDate)
          .startOf('day')
          .isSameOrBefore(plannedDate)
      )
        return null;

      return plannedDate.toDate();
    };

    try {
      const taskResponse = await this.taskRepository.findByPk(parentTaskId, {
        attributes: {
          exclude: [
            'id',
            'totalTime',
            'timeDifference',
            'createdAt',
            'updatedAt',
          ],
        },
        include: [
          {
            model: TaskRepeat,
            attributes: { exclude: ['id', 'taskId', 'createdAt', 'updatedAt'] },
            include: [
              {
                model: TaskRepeatItem,
                attributes: {
                  exclude: ['id', 'taskRepeatId', 'createdAt', 'updatedAt'],
                },
              },
            ],
          },
        ],
      });

      if (!taskResponse)
        throw new NotFoundException(
          `Задача с taskId = ${parentTaskId} не найдена`,
        );

      const { taskRepeat: taskFullRepeat, ...task } = taskResponse.toJSON();
      if (!taskFullRepeat || !Object.keys(taskFullRepeat).length) return null;

      const { taskRepeatItem, ...taskRepeat } = taskFullRepeat;
      const plannedDate = getPlannedDate(taskRepeat, taskRepeatItem);
      if (!plannedDate) return null;

      const newTaskObject: CreateTaskDto & {
        isDone: boolean;
        isTimerOn: boolean;
        mood: Mood;
        moodNotes: string;
        userId: number;
      } = {
        ...task,
        isDone: false,
        plannedDate,
        isTimerOn: false,
        mood: Mood.NO_HOW,
        moodNotes: '',
        taskRepeat: {
          ...taskRepeat,
          taskRepeatItem: [...taskRepeatItem],
        },
      };

      const newTask = await this.createTask(
        newTaskObject.userId,
        newTaskObject,
      );

      return newTask;
    } catch (e) {
      throw e;
    }
  }

  async getOneTask(id: number) {
    try {
      const task = await this.taskRepository.findByPk(id, {
        include: [
          {
            model: TaskSession,
            required: false,
          },
          {
            model: TaskRepeat,
            required: false,
            include: [TaskRepeatItem],
          },
          {
            model: Tag,
            through: { attributes: [] },
            required: false,
          },
        ],
      });
      if (!task)
        throw new NotFoundException(`Задача с taskId = ${id} не найдена`);
      return this.prepareTaskToClient(task);
    } catch (e) {
      throw e;
    }
  }

  async getAllTasksOfUser(userId: number) {
    try {
      const tasks = await this.taskRepository.findAll({
        where: { userId },
        include: [
          {
            model: TaskSession,
            required: false,
          },
          {
            model: TaskRepeat,
            required: false,
            include: [TaskRepeatItem],
          },
        ],
      });
      return tasks.map((task) => this.prepareTaskToClient(task));
    } catch {
      return [];
    }
  }

  async toggleTimer(taskId: number) {
    try {
      const task = await this.taskRepository.findByPk(taskId, {
        include: [
          {
            model: TaskSession,
            where: { endDate: null },
            required: false,
          },
        ],
      });
      if (!task)
        throw new NotFoundException(`Задача с id = ${taskId} не найдена`);

      let taskSession: TaskSession;
      let message: string;
      if (task.isTimerOn) {
        if (!task.taskSessions.length)
          throw new ConflictException(
            'У этой задачи отсутствуют открытые сессии',
          );
        taskSession = task.taskSessions[0];
        taskSession.endDate = new Date(Date.now());
        message = 'Session just has been closed';
      } else {
        taskSession = await task.createTaskSession!({
          startDate: new Date(Date.now()),
        });
        message = 'New session just has been opened';
      }

      await taskSession.save();
      task.isTimerOn = !task.isTimerOn;
      await task.save();
      return message;
    } catch (e) {
      throw e;
    }
  }

  async getTasksByConditions(userId: number, query: QueryByConditions) {
    const controlTag = 'Контроль';
    const limit = 10;
    const tagSQL = (text: string) =>
      `(SELECT "taskId" FROM "tags_tasks" JOIN "tags" ON "tags"."id" = "tags_tasks"."tagId" WHERE "tags"."title" ILIKE '${text}')`;
    try {
      const conditions: WhereOptions = [{ userId }];

      // По совпадению фрагмента ищем и в заголовке, и в заметках, и в заметках к настроению, и в тегах
      if (query.fragment) {
        const fragment = query.fragment;
        conditions.push({
          [Op.or]: [
            { title: { [Op.iLike]: `%${fragment}%` } },
            { notes: { [Op.iLike]: `%${fragment}%` } },
            { moodNotes: { [Op.iLike]: `%${fragment}%` } },
            { id: { [Op.in]: sequelize.literal(tagSQL(`%${fragment}%`)) } }, // '$tags.id$': { [Op.iLike]: `%${fragment}%` }
          ],
        });
      }

      // Если присутствует только from, ищем на точное соответсвие дате, если и from, и to - в диапозоне дат
      if (query.from) {
        if (query.to)
          conditions.push({
            plannedDate: { [Op.between]: [query.from, query.to] },
          });
        else conditions.push({ plannedDate: query.from });
      }

      // Задачи с заметками
      if (query.withNotes)
        conditions.push({
          notes: {
            [Op.and]: [{ [Op.not]: null }, { [Op.ne]: '' }],
          },
        });

      // Просроченные задачи
      if (query.expiried)
        conditions.push({
          [Op.and]: [
            { isDone: false },
            { plannedDate: { [Op.lt]: new Date() } },
          ],
        });

      // Задачи без планируемой даты выполнения
      if (query.withoutDate) conditions.push({ plannedDate: null });

      // Входящие задачи (без даты выполнения, не привязанные к проектам и без тегов)
      if (query.incoming) {
        conditions.push({ plannedDate: null });
        conditions.push({ plannedWeek: null });
        conditions.push({ projectId: null });
        conditions.push({
          [Op.and]: [
            sequelize.literal(
              `NOT EXISTS (SELECT 1 FROM "tags_tasks" WHERE "tags_tasks"."taskId" = "Task"."id")`, // '$tags.id$': null
            ),
          ],
        });
      }

      // Задачи под контролем
      if (query.underControl)
        conditions.push({
          id: {
            [Op.in]: sequelize.literal(tagSQL(controlTag)),
          },
        });

      // Сомнительные задачи
      if (query.suspect)
        conditions.push({ _dateChangesCount: { [Op.gte]: 5 } });

      console.log(
        'conditions =',
        util.inspect(conditions, {
          showHidden: false,
          depth: null,
          colors: true,
        }),
      );

      const tasks = await this.taskRepository.findAll({
        include: [
          {
            model: Tag,
            through: { attributes: [] },
            required: false,
          },
          {
            model: TaskSession,
            required: false,
          },
          {
            model: TaskRepeat,
            required: false,
            include: [TaskRepeatItem],
          },
        ],
        where: { [Op.and]: conditions },
        ...(query.isLastTime && {
          order: [['createdAt', 'DESC']],
          limit,
        }),
      });
      return tasks.map((task) => this.prepareTaskToClient(task));
    } catch (e) {
      throw e;
    }
  }
}
