import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { providers } from '../constants';
import { v4 as uuidv4 } from 'uuid';
import { JsonFile } from './model/files.model';
import { CreationAttributes } from 'sequelize';
import { extname } from 'path';

@Injectable()
export class FilesService {
  constructor(
    @Inject(providers.FILE_REPOSITORY)
    private fileRepository: typeof JsonFile,
  ) {}

  async create(
    file: Express.Multer.File,
    filename: string,
    description?: string,
  ) {
    await this.fileRepository.create({
      filename,
      extension: extname(file.originalname).slice(1),
      description,
      size: `${(file.size / 1024).toFixed(2)} KB`,
      content: file.buffer,
      key: uuidv4(),
    } as CreationAttributes<JsonFile>);
  }

  async getAll(): Promise<JsonFile[]> {
    return await this.fileRepository.findAll({
      attributes: { exclude: ['content'] },
    });
  }

  async get(key: string): Promise<JsonFile> {
    const file = await this.fileRepository.findOne({
      where: { key },
    });
    if (!file) {
      throw new BadRequestException('Файл не найден');
    }
    return file;
  }

  async destroy(id: number) {
    return await this.fileRepository.destroy({ where: { id } });
  }
}
