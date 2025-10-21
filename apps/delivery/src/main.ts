import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { DeliveryModule } from './delivery.module';

async function bootstrap() {
  const app = await NestFactory.create(DeliveryModule);
  app.enableCors();

  const config = new DocumentBuilder()
    .setTitle('Delivery Service API')
    .setDescription('HLS video streaming and delivery service')
    .setVersion('1.0')
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document);

  await app.listen(3004);
  console.log('Delivery service running on port 3004');
  console.log('Swagger docs available at http://localhost:3004/api');
}
bootstrap();
