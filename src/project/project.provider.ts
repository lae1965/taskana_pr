import { providers } from 'src/constants';
import { Project } from './model/project.model';

export const projectProviders = [
  {
    provide: providers.PROJECT_REPOSITORY,
    useValue: Project,
  },
];
