import { providers } from 'src/constants';
import { Task } from './model/task.model';
import { TaskRepeat } from './model/taskRepeat.model';
import { TaskRepeatItem } from './model/taskRepeatItem.model';
import { TaskSession } from './model/taskSession.model';

export const taskProviders = [
  {
    provide: providers.TASK_REPOSITORY,
    useValue: Task,
  },
  {
    provide: providers.TASK_REPEAT_REPOSITORY,
    useValue: TaskRepeat,
  },
  {
    provide: providers.TASK_REPEAT_ITEM_REPOSITORY,
    useValue: TaskRepeatItem,
  },
  {
    provide: providers.TASK_SESSION_REPOSITORY,
    useValue: TaskSession,
  },
];
