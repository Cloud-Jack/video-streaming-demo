import { NestFactory } from '@nestjs/core';
import { Logger } from '@nestjs/common';
import { EncodingModule } from './encoding.module';

async function bootstrap() {
  const app = await NestFactory.create(EncodingModule);
  const logger = new Logger('EncodingService');
  
  await app.listen(3003);
  logger.log('Encoding service running on port 3003');
  logger.log('Listening for video encoding jobs...');
}
bootstrap();
