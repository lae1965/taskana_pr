import { ApiProperty, PartialType } from '@nestjs/swagger';
import { IsBoolean, IsDate } from 'class-validator';
import { CreateTaskDto } from './create-task.dto';
import { TaskSession } from '../model/taskSession.model';

class UpdateTaskSession {
  @ApiProperty()
  @IsDate()
  startDate: Date;

  @ApiProperty()
  @IsDate()
  endDate: Date;
}

class UpdateTaskSessionDto extends PartialType(UpdateTaskSession) {}

export class UpdateTask extends PartialType(CreateTaskDto) {
  @ApiProperty()
  @IsBoolean()
  isDone: boolean;

  @ApiProperty()
  @IsBoolean()
  isTimerOn: boolean;

  @ApiProperty({ type: [UpdateTaskSessionDto] })
  taskSessions: TaskSession[];
}

export class UpdateTaskDto extends PartialType(UpdateTask) {}
