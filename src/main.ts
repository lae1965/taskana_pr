import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import * as cookieParser from 'cookie-parser';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

const PORT = process.env.PORT || 6060;

void (async () => {
  const app = await NestFactory.create(AppModule, { cors: true });
  app.setGlobalPrefix('api');
  app.use(cookieParser());

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  const config = new DocumentBuilder().setTitle('TASKANA_APP').addBearerAuth();

  const document = SwaggerModule.createDocument(app, config.build());

  SwaggerModule.setup('api/docs', app, document, {
    swaggerOptions: {
      // defaultModelsExpandDepth: -1,
      docExpansion: 'none',
      filter: true,
      syntaxHighlight: {
        theme: 'arta',
      },
      tryItOutEnabled: true,
    },
    customCssUrl: '/style.css',
  });

  await app.listen(PORT, () => {
    console.log(`Server had been started on port ${PORT}...`);
  });
})();
