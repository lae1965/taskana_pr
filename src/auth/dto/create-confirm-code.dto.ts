import { ApiProperty } from '@nestjs/swagger';
import { IsEmail } from 'class-validator';

export class CreateConfirmCode {
  @ApiProperty()
  @IsEmail()
  email: string;
}
