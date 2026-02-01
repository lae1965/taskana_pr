import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
} from '@nestjs/common';
import { providers } from 'src/constants';
import { Tag } from './model/tag.model';
import { CreationAttributes } from 'sequelize';

@Injectable()
export class TagService {
  constructor(
    @Inject(providers.TAG_REPOSITORY) private tagRepository: typeof Tag,
  ) {}

  async createTag(userId: number, title: string) {
    try {
      const matchingTag = await this.tagRepository.findOne({
        where: { userId, title },
      });
      if (matchingTag)
        throw new ConflictException(
          `Тег "${title}" у данного user'а уже существует`,
        );

      const tag = await this.tagRepository.create({
        userId,
        title,
      } as CreationAttributes<Tag>);
      if (!tag)
        throw new BadRequestException(
          'Тег не создан. Возможно, неправильный useId.',
        );

      const parsedTag: Partial<Tag> = tag.toJSON();
      delete parsedTag.userId;
      return parsedTag;
    } catch (e) {
      throw e;
    }
  }

  async changeTag(userId: number, tagId: number, title: string) {
    try {
      const matchingTag = await this.tagRepository.findOne({
        where: { userId, title },
      });
      if (matchingTag)
        throw new ConflictException(
          `Тег "${title}" у данного user'а уже существует`,
        );

      const isUpdated = !!(
        await this.tagRepository.update({ title }, { where: { id: tagId } })
      )?.[0];
      if (!isUpdated)
        throw new BadRequestException(
          'Тег не изменён. Возможно, неправильный id.',
        );
      return { id: tagId, title };
    } catch (e) {
      throw e;
    }
  }

  async deleteTag(tagId: number) {
    try {
      const isDelete = !!(await this.tagRepository.destroy({
        where: { id: tagId },
      }));
      if (!isDelete)
        throw new BadRequestException(
          'Тег не удалён. Возможно, неправильный id.',
        );
      return 'Тег успешно удалён';
    } catch (e) {
      return `Ошибка: ${e}`;
    }
  }

  async getAllUserTags(userId: number) {
    try {
      const tags = await this.tagRepository.findAll({
        where: { userId },
        attributes: ['id', 'title'],
      });
      if (!tags)
        throw new BadRequestException(
          'Теги не найдены. Возможно, неправильный userId',
        );
      return tags;
    } catch (e) {
      throw e;
    }
  }
}
