import { providers } from 'src/constants';
import { Token } from './model/auth.model';

export const tokenProviders = [
  {
    provide: providers.TOKEN_REPOSITORY,
    useValue: Token,
  },
];
