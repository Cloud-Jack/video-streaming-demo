import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DeliveryController } from './delivery.controller';
import { DeliveryService } from './delivery.service';
import { MinioModule } from '@app/shared';
import { DatabaseModule, Video } from '@app/shared/database';

@Module({
  imports: [
    ConfigModule.forRoot(),
    DatabaseModule,
    MinioModule,
    TypeOrmModule.forFeature([Video]),
  ],
  controllers: [DeliveryController],
  providers: [DeliveryService],
})
export class DeliveryModule {}
