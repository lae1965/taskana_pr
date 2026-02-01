import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Query,
  Res,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiOperation,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';
import { Response } from 'express';
import { FilesService } from './files.service';
import { UploadDto } from './dto/upload.dto';
import { IsAdminGuard } from './is-admin.guard';
import { AuthGuard } from 'src/auth/auth.guard';

@ApiTags('Files')
@Controller('files')
@ApiBearerAuth()
@UseGuards(AuthGuard)
export class FilesController {
  constructor(private readonly filesService: FilesService) {}

  @Get('/:key/download')
  @ApiOperation({ summary: 'Получение' })
  @ApiResponse({ status: 200 })
  async downloadFile(@Param('key') key: string, @Res() res: Response) {
    const file = await this.filesService.get(key);

    res.setHeader(
      'Content-Disposition',
      `attachment; filename=${file.filename}.${file.extension}`,
    );
    res.setHeader('Content-Type', 'application/octet-stream');
    res.setHeader('Content-Length', file.size);

    res.send(file.content);
  }

  @Get('/all')
  @ApiOperation({ summary: 'Получение всех (tech)' })
  @ApiResponse({ status: 200 })
  @ApiQuery({ name: 'token', required: true, type: String })
  @UseGuards(IsAdminGuard)
  getAll() {
    return this.filesService.getAll();
  }

  @Post()
  @ApiOperation({ summary: 'Создание (tech)' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
        },
        filename: { type: 'string' },
        description: { type: 'string' },
      },
      required: ['file', 'filename'],
    },
  })
  @ApiQuery({ name: 'token', required: true, type: String })
  @UseGuards(IsAdminGuard)
  @UseInterceptors(FileInterceptor('file'))
  create(
    @Body() { filename, description }: UploadDto,
    @UploadedFile() file: Express.Multer.File,
  ) {
    return this.filesService.create(file, filename, description);
  }

  @Delete()
  @ApiOperation({ summary: 'Удаление (tech)' })
  @ApiResponse({ status: 200 })
  @ApiQuery({ name: 'token', required: true, type: String })
  @ApiQuery({ name: 'id', required: true, type: Number })
  @UseGuards(IsAdminGuard)
  destroy(@Query('id', ParseIntPipe) id: number) {
    return this.filesService.destroy(id);
  }
}
