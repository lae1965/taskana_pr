import { ApiProperty, PartialType } from '@nestjs/swagger';
import { IsString } from 'class-validator';
import { IsTimeZone } from 'src/decorators/is-time-zone.decorator';

class UpdateUser {
  @ApiProperty()
  @IsString()
  name: string;

  @ApiProperty()
  @IsString()
  theme: string;

  @ApiProperty()
  @IsTimeZone()
  timeZone: string;
}

export class UpdateUserDto extends PartialType(UpdateUser) {}
