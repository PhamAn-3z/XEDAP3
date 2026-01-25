import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // BẬT VALIDATION GLOBAL (RẤT QUAN TRỌNG)
  // bật ValidationPipe global (để DTO + class-validator hoạt động).
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // chỉ cho field có trong DTO
      forbidNonWhitelisted: true, // gửi field lạ -> 400
      transform: true, // transform JSON -> DTO class
    }),
  );

  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();

