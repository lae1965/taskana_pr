import { UpdateTagDto } from './dto/updateTag.dto';
import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { TagService } from './tag.service';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { Tag } from './model/tag.model';
import { AuthGuard } from 'src/auth/auth.guard';
import { UserRequest } from 'src/types';
import { CreateTagDto } from './dto/createTag.dto';
import { MessageResponseDto } from 'src/app-response.dto';

@ApiTags('Tag')
@Controller('tag')
@ApiBearerAuth()
@UseGuards(AuthGuard)
export class TagController {
  constructor(private readonly tagService: TagService) {}

  @Post('create')
  @ApiOperation({ summary: 'Создание тега пользователя' })
  @ApiCreatedResponse({ type: Tag })
  async createTag(
    @Body() { title }: CreateTagDto,
    @Req() { userId }: UserRequest,
  ) {
    return await this.tagService.createTag(userId, title);
  }

  @Patch('change')
  @ApiOperation({ summary: 'Изменение тега пользователя' })
  @ApiOkResponse({ type: Tag })
  async changeTag(
    @Body() { id, title }: UpdateTagDto,
    @Req() { userId }: UserRequest,
  ) {
    return await this.tagService.changeTag(userId, id, title);
  }

  @Delete('delete/:id')
  @ApiOperation({ summary: 'Удаление тега пользователя' })
  @ApiOkResponse({ type: MessageResponseDto })
  async deleteTad(@Param('id', ParseIntPipe) id: number) {
    return await this.tagService.deleteTag(id);
  }

  @Get()
  @ApiOperation({ summary: 'Получение всех тегов пользователя' })
  @ApiOkResponse({ type: [Tag] })
  async getAllUserTags(@Req() { userId }: UserRequest) {
    return await this.tagService.getAllUserTags(userId);
  }
}
