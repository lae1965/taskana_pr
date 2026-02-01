import { Module } from '@nestjs/common';
import { FilesService } from './files.service';
import { filesProviders } from './files.provider';
import { JwtService } from '@nestjs/jwt';
import { FilesController } from './files.controller';

@Module({
  controllers: [FilesController],
  providers: [FilesService, JwtService, ...filesProviders],
})
export class FilesModule {}
