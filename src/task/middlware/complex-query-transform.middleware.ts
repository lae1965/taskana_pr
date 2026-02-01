import { QueryByConditions } from './../../types';
import {
  BadRequestException,
  Injectable,
  NestMiddleware,
} from '@nestjs/common';
import { NextFunction, Request, Response } from 'express';
import { ParsedQs } from 'qs';

@Injectable()
export class ComplexQueryTransformMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    const query = req.query;
    const tranformBoolean = (
      key: string,
      value: string | ParsedQs | (string | ParsedQs)[] | undefined,
    ): boolean => key in query && (!value || value === 'true');
    const transformAndValidateDate = (dateString: string): Date | undefined => {
      if (!dateString) return undefined;
      const regExp = /^(20\d{2})-(0?[1-9]|1[0-2])-(0?[1-9]|[12][0-9]|3[01])$/;
      if (!regExp.test(dateString))
        throw new BadRequestException('Неправильный формат даты');

      const [year, month, day] = dateString.split('-').map(Number);
      const date = new Date(year, month - 1, day);

      if (
        date.getFullYear() !== year ||
        date.getMonth() + 1 !== month ||
        date.getDate() !== day
      )
        throw new BadRequestException(`Несуществующая дата ${dateString}`);

      return date;
    };

    const queryObj: QueryByConditions = {
      fragment: query.fragment as string | undefined,
      from: transformAndValidateDate(query.from as string),
      to: transformAndValidateDate(query.to as string),
      plannedWeek: (() => {
        if (!query.planned_week) return undefined;
        const week = +query.planned_week;
        if (isNaN(week) || week < 1 || week > 53)
          throw new BadRequestException(
            'planned_week должно быть целым числом в диапозоне от 1 до 53',
          );
        return week;
      })(),
      withNotes: tranformBoolean('with_notes', query.with_notes),
      expiried: tranformBoolean('expiried', query.expiried),
      incoming: tranformBoolean('incoming', query.incoming),
      withoutDate: tranformBoolean('without_date', query.without_date),
      underControl: tranformBoolean('under_control', query.under_control),
      suspect: tranformBoolean('suspect', query.suspect),
      isLastTime: tranformBoolean('is_last_time', query.is_last_time),
    };

    if (queryObj.to && !queryObj.from)
      throw new BadRequestException(
        'Параметр to не может быть без параметра from',
      );

    if (
      queryObj.from &&
      queryObj.to &&
      queryObj.from.getTime() > queryObj.to.getTime()
    )
      throw new BadRequestException(
        'Дата параметра to не может быть меньше даты параметра from',
      );

    if (queryObj.from && queryObj.incoming)
      throw new BadRequestException(
        'Параметры from и incoming несовместимы в одном запросе',
      );

    if (queryObj.from && queryObj.withoutDate)
      throw new BadRequestException(
        'Параметры from и without_date несовместимы в одном запросе',
      );

    if (queryObj.plannedWeek && queryObj.incoming)
      throw new BadRequestException(
        'Параметры from и incoming несовместимы в одном запросе',
      );

    if (queryObj.withNotes && queryObj.incoming)
      throw new BadRequestException(
        'Параметры with_notes и incoming несовместимы в одном запросе',
      );

    if (queryObj.expiried && queryObj.incoming)
      throw new BadRequestException(
        'Параметры expiried и incoming несовместимы в одном запросе',
      );

    if (queryObj.expiried && queryObj.withoutDate)
      throw new BadRequestException(
        'Параметры expiried и without_date несовместимы в одном запросе',
      );

    if (queryObj.incoming && queryObj.suspect)
      throw new BadRequestException(
        'Параметры incoming и suspect несовместимы в одном запросе',
      );

    req['queryDto'] = queryObj;
    next();
  }
}
