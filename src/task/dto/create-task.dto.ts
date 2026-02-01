import { TerminationType } from './../model/taskRepeat.model';
import { ApiProperty, PartialType } from '@nestjs/swagger';
import { Priority } from '../model/task.model';
import { Mood } from '../model/task.model';
import {
  IsArray,
  IsDate,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsObject,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';
import { RepeatType } from '../model/taskRepeatItem.model';
import { Type } from 'class-transformer';

class CreateTaskRepeatItem {
  @ApiProperty({ enum: RepeatType })
  @IsEnum(RepeatType, { message: 'Incorrect type of repeat' })
  repeatType: RepeatType;

  @ApiProperty()
  @Type(() => Date)
  @IsDate()
  repeatDate: Date;

  @ApiProperty()
  @IsInt()
  daysBetwenRepeat: number;

  @ApiProperty()
  @IsInt()
  @Min(1)
  @Max(7)
  dayOfWeek: number;

  @ApiProperty()
  @IsInt()
  @Min(1)
  @Max(31)
  dayOfMonth: number;

  @ApiProperty()
  @IsInt()
  @Min(1)
  @Max(5)
  weekOfMonth: number;
}

export class CreateTaskRepeatItemDto extends PartialType(
  CreateTaskRepeatItem,
) {}

class CreateTaskRepeat {
  @ApiProperty({ enum: TerminationType })
  @IsEnum(TerminationType, { message: 'Incorrect type of termination' })
  terminationType: TerminationType;

  @ApiProperty()
  @IsInt()
  repetitionNumbers: number;

  @ApiProperty()
  @Type(() => Date)
  @IsDate()
  terminationDate: Date;

  @ApiProperty({ type: [CreateTaskRepeatItemDto] })
  taskRepeatItem: CreateTaskRepeatItemDto[];
}

export class CreateTaskRepeatDto extends PartialType(CreateTaskRepeat) {}

export class CreateTaskDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  title: string;

  @ApiProperty()
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiProperty({ enum: Priority })
  @IsOptional()
  @IsEnum(Priority, {
    message: 'Incorrect priority value',
  })
  priority?: Priority;

  @ApiProperty()
  @IsOptional()
  @IsInt()
  plannedDuration?: number;

  @ApiProperty({ type: Date })
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  plannedDate?: Date | null;

  @ApiProperty({ type: Number })
  @IsOptional()
  @IsInt()
  @Min(0)
  plannedWeek?: number | null;

  @ApiProperty({ enum: Mood })
  @IsOptional()
  @IsEnum(Mood, {
    message: 'Incorrect mood value',
  })
  mood?: Mood;

  @ApiProperty()
  @IsOptional()
  @IsString()
  moodNotes?: string;

  @ApiProperty({ type: Number })
  @IsOptional()
  @IsInt()
  projectId?: number | null;

  @ApiProperty({ type: CreateTaskRepeatDto })
  @IsOptional()
  @IsObject()
  taskRepeat?: CreateTaskRepeatDto;

  @ApiProperty()
  @IsOptional()
  @IsArray()
  @IsInt({ each: true })
  tagIds?: number[];
}
