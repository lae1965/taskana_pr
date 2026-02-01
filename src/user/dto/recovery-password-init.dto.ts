import { ApiProperty } from '@nestjs/swagger';
import { IsEmail } from 'class-validator';

export class RecoveryPasswordInitDto {
  @ApiProperty()
  @IsEmail()
  email: string;
}
