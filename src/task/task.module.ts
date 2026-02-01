import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { TaskService } from './task.service';
import { TaskController } from './task.controller';
import { taskProviders } from './task.provider';
import { JwtService } from '@nestjs/jwt';
import { ComplexQueryTransformMiddleware } from './middlware/complex-query-transform.middleware';

@Module({
  controllers: [TaskController],
  providers: [TaskService, JwtService, ...taskProviders],
})
export class TaskModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(ComplexQueryTransformMiddleware)
      .forRoutes('task/get-by-conditions');
  }
}
