import { ApiProperty } from '@nestjs/swagger';
import { IsOptional } from 'class-validator';

class UserResponse {
  @ApiProperty()
  id: number;

  @ApiProperty()
  email: string;

  @ApiProperty()
  name: string;

  @ApiProperty()
  theme: string;

  @ApiProperty()
  isActivate: boolean;

  @ApiProperty()
  timeZone: string;

  @ApiProperty()
  avatar: string;

  @ApiProperty()
  @IsOptional()
  createdAt?: Date;

  @ApiProperty()
  @IsOptional()
  updatedAt?: Date;
}

export class UserResponseDto {
  @ApiProperty({ type: UserResponse })
  user: UserResponse;

  @ApiProperty()
  accessToken: string;
}
