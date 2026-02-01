import { providers } from 'src/constants';
import { Confirmation } from './model/confirm.model';

export const confirmationProviders = [
  {
    provide: providers.CONFIRMATION_REPOSITORY,
    useValue: Confirmation,
  },
];
