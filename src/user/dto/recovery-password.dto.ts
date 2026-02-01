import { OmitType } from '@nestjs/swagger';
import { CreateAuthDto } from 'src/auth/dto/create-auth.dto';

export class RecoveryPasswordDTO extends OmitType(CreateAuthDto, ['name']) {}
