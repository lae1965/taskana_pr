import { providers } from 'src/constants';
import { Tag } from './model/tag.model';

export const tagProviders = [
  {
    provide: providers.TAG_REPOSITORY,
    useValue: Tag,
  },
];
