import { providers } from 'src/constants';
import { JsonFile } from './model/files.model';

export const filesProviders = [
  {
    provide: providers.FILE_REPOSITORY,
    useValue: JsonFile,
  },
];
