import { Sequelize } from 'sequelize-typescript';
import { Token } from 'src/auth/model/auth.model';
import { Confirmation } from 'src/confirm/model/confirm.model';
import { JsonFile } from 'src/files/model/files.model';
import { Project } from 'src/project/model/project.model';
import { Tag } from 'src/tag/model/tag.model';
import { TagTask } from 'src/tag/model/tag_task.model';
import { Task } from 'src/task/model/task.model';
import { TaskRepeat } from 'src/task/model/taskRepeat.model';
import { TaskRepeatItem } from 'src/task/model/taskRepeatItem.model';
import { TaskSession } from 'src/task/model/taskSession.model';
import { User } from 'src/user/model/user.model';

export const DatabaseProvider = [
  {
    provide: 'SEQUELIZE',
    useFactory: async () => {
      const sequelize = new Sequelize({
        dialect: 'postgres',
        port: +process.env.POSTGRES_PORT!,
        host: process.env.POSTGRES_HOST,
        username: process.env.POSTGRES_USER,
        password: process.env.POSTGRES_PASSWORD,
        database: process.env.POSTGRES_DB,
        logging: true,
      });
      sequelize.addModels([
        User,
        Token,
        Confirmation,
        Task,
        TaskRepeat,
        TaskRepeatItem,
        TaskSession,
        Project,
        Tag,
        TagTask,
        JsonFile,
      ]);
      await sequelize.sync({ alter: true });
      return sequelize;
    },
  },
];
