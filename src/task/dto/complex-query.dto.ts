import { ApiProperty, PartialType } from '@nestjs/swagger';

class ComplexQuery {
  @ApiProperty()
  fragment?: string;

  @ApiProperty()
  from?: Date;

  @ApiProperty()
  to?: Date;

  @ApiProperty()
  planned_week?: number;

  @ApiProperty()
  with_notes?: boolean;

  @ApiProperty()
  expiried?: boolean;

  @ApiProperty()
  incoming?: boolean;

  @ApiProperty()
  without_date?: boolean;

  @ApiProperty()
  under_control?: boolean;

  @ApiProperty()
  suspect?: boolean;

  @ApiProperty()
  is_last_time?: boolean;
}

export class ComplexQueryDto extends PartialType(ComplexQuery) {}
