import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Request } from 'express';
import { Observable } from 'rxjs';
import { TokenPayload } from 'src/types';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private jwtService: JwtService) {}

  canActivate(
    context: ExecutionContext,
  ): boolean | Promise<boolean> | Observable<boolean> {
    const request: Request = context.switchToHttp().getRequest();
    const [type, token] = request.headers.authorization?.split(' ') ?? [];
    if (type !== 'Bearer' || !token)
      throw new UnauthorizedException('Ошибка заголовка Authorization');

    try {
      const payload: TokenPayload = this.jwtService.verify(token, {
        secret: process.env.ACCESS_KEY,
      });
      request['userId'] = payload.userId;
    } catch {
      throw new UnauthorizedException('Токен просрочен');
    }

    return true;
  }
}
