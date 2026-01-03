import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule); // Create the app using the root Module
  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
