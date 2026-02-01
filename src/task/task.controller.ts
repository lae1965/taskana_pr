import { MessageResponseDto } from 'src/app-response.dto';
import {
  Body,
  Controller,
  Delete,
  Get,
  HttpStatus,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { TaskService } from './task.service';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { AuthGuard } from 'src/auth/auth.guard';
import { CreateTaskDto } from './dto/create-task.dto';
import { UserRequest } from 'src/types';
import { UpdateTaskDto } from './dto/update-task.dto';
import { Task } from './model/task.model';
import { Response } from 'express';
import { ComplexQueryDto } from './dto/complex-query.dto';

interface TaskRequest extends UserRequest {
  queryDto: ComplexQueryDto;
}

@ApiTags('Task')
@ApiBearerAuth()
@UseGuards(AuthGuard)
@Controller('task')
export class TaskController {
  constructor(private readonly taskService: TaskService) {}

  @Post('create')
  @ApiOperation({ summary: 'Создание задачи' })
  @ApiCreatedResponse({ type: CreateTaskDto })
  async createTask(
    @Body() createTaskDto: CreateTaskDto,
    @Req() req: UserRequest,
  ) {
    return await this.taskService.createTask(req.userId, createTaskDto);
  }

  @Patch('update/:taskId')
  @ApiOperation({ summary: 'Редактирование задачи' })
  @ApiOkResponse({ type: Task })
  @ApiParam({
    name: 'taskId',
    type: Number,
    description: 'Identificator of task',
  })
  async updateTask(
    @Param('taskId', ParseIntPipe) taskId: number,
    @Body() updateTaskDto: UpdateTaskDto,
  ) {
    return await this.taskService.updateTask(taskId, updateTaskDto);
  }

  @Delete(':taskId')
  @ApiOperation({ summary: 'Удаление задачи' })
  @ApiNoContentResponse()
  @ApiParam({
    name: 'taskId',
    type: Number,
    description: 'Identificator of task',
  })
  async deleteTask(
    @Param('taskId', ParseIntPipe) taskId: number,
  ): Promise<void> {
    await this.taskService.deleteTask(taskId);
    return;
  }

  @Post('clone/:taskId')
  @ApiOperation({ summary: 'Клонирование задачи при её завершении' })
  @ApiCreatedResponse({
    type: UpdateTaskDto,
    description: 'Задача склонирована',
  })
  @ApiOkResponse({
    type: MessageResponseDto,
    description: 'Клонирование не требуется',
  })
  @ApiParam({
    name: 'taskId',
    type: Number,
    description: 'Identificator of task',
  })
  async cloneAfterFinishing(
    @Param('taskId', ParseIntPipe) taskId: number,
    @Res({ passthrough: true }) res: Response,
  ) {
    const newTask = await this.taskService.cloneTaskAfterFinishing(taskId);
    if (newTask) {
      res.status(HttpStatus.CREATED);
      return newTask;
    }
    res.status(HttpStatus.OK);
    return {
      message: 'Задача больше не имеет повторов, клонирование не произведено',
    };
  }

  @Get('get-one/:taskId')
  @ApiOperation({ summary: 'Получение задачи по id' })
  @ApiOkResponse({ type: Task })
  @ApiParam({
    name: 'taskId',
    type: Number,
    description: 'Identificator of task',
  })
  async getOneTask(@Param('taskId', ParseIntPipe) taskId: number) {
    return await this.taskService.getOneTask(taskId);
  }

  @Get('get-all')
  @ApiOperation({ summary: 'Получение всех задачи пользователя' })
  @ApiOkResponse({ type: [Task] })
  async getAllTasksOfUser(@Req() { userId }: UserRequest) {
    return await this.taskService.getAllTasksOfUser(userId);
  }

  @Patch('toggle-timer/:taskId')
  @ApiOperation({ summary: 'Создание/закрытие сессии по выполнению задачи' })
  @ApiOkResponse({ type: MessageResponseDto })
  @ApiParam({
    name: 'taskId',
    type: Number,
    description: 'Identificator of task',
  })
  async toggleTimer(@Param('taskId', ParseIntPipe) taskId: number) {
    return { message: await this.taskService.toggleTimer(taskId) };
  }

  @Get('get-by-conditions')
  @ApiOperation({ summary: 'получение задач по параметрам' })
  @ApiOkResponse({ type: [Task] })
  @ApiQuery({ name: 'fragment', required: false, type: String })
  @ApiQuery({ name: 'from', required: false, type: Date })
  @ApiQuery({ name: 'to', required: false, type: Date })
  @ApiQuery({ name: 'planned_week', required: false, type: Number })
  @ApiQuery({ name: 'with_notes', required: false, type: Boolean })
  @ApiQuery({ name: 'expired', required: false, type: Boolean })
  @ApiQuery({ name: 'incoming', required: false, type: Boolean })
  @ApiQuery({ name: 'without_date', required: false, type: Boolean })
  @ApiQuery({ name: 'under_control', required: false, type: Boolean })
  @ApiQuery({ name: 'suspect', required: false, type: Boolean })
  @ApiQuery({ name: 'is_last_time', required: false, type: Boolean })
  async getTasksByConditions(@Req() { userId, queryDto }: TaskRequest) {
    return await this.taskService.getTasksByConditions(userId, queryDto);
  }
}
