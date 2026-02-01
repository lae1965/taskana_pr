import { OmitType } from '@nestjs/swagger';
import { CreateAuthDto } from './create-auth.dto';

export class LoginAuthDto extends OmitType(CreateAuthDto, ['name']) {}
