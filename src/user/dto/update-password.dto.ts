import { ApiProperty } from '@nestjs/swagger';
import { IsString, Matches, MinLength } from 'class-validator';

export class UpdatePasswordDto {
  @ApiProperty()
  @IsString()
  oldPassword: string;

  @ApiProperty()
  @IsString()
  @MinLength(8)
  @Matches(
    /(?=(?:.*[A-ZА-ЯЙЁ]){2})(?=(?:.*[!@#$%^&*()_+\-=[\]{};:"\\|,.<>/?`~]){2})(?!\s)/,
    {
      message:
        'password must contain at least 2 capital letters and 2 special characters',
    },
  )
  newPassword: string;
}
