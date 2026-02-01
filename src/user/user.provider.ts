import { providers } from 'src/constants';
import { User } from './model/user.model';
import { Confirmation } from 'src/confirm/model/confirm.model';

export const userProviders = [
  {
    provide: providers.USER_REPOSITORY,
    useValue: User,
  },
  {
    provide: providers.CONFIRMATION_REPOSITORY,
    useValue: Confirmation,
  },
];
