import { ApiProperty } from '@nestjs/swagger';
import { IsString, MaxLength, MinLength } from 'class-validator';

export class ConfirmCodeDto {
  @ApiProperty()
  @IsString()
  @MinLength(4)
  @MaxLength(4)
  confirmCode: string;
}
