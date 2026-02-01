import { ApiProperty } from '@nestjs/swagger';
import { IsEmail } from 'class-validator';

export class NewEmailDto {
  @ApiProperty()
  @IsEmail()
  newEmail: string;
}
