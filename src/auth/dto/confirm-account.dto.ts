import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNumberString, MaxLength, MinLength } from 'class-validator';

export class ConfirmAccountDto {
  @ApiProperty()
  @IsEmail()
  email: string;

  @ApiProperty()
  @IsNumberString()
  @MinLength(4)
  @MaxLength(4)
  activateCode: string;
}
