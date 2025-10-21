import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PassportModule } from '@nestjs/passport';
import { JwtModule } from '@nestjs/jwt';
import { BullModule } from '@nestjs/bull';
import { UploadController } from './upload.controller';
import { UploadService } from './upload.service';
import { MinioModule, QueueModule, QUEUE_NAMES, JwtStrategy } from '@app/shared';
import { DatabaseModule, Video, User } from '@app/shared/database';

@Module({
  imports: [
    ConfigModule.forRoot(),
    DatabaseModule,
    MinioModule,
    QueueModule,
    PassportModule,
    JwtModule.register({
      secret: process.env.JWT_SECRET || 'dev-secret-key-not-for-production',
      signOptions: { expiresIn: process.env.JWT_EXPIRES_IN || '7d' },
    }),
    TypeOrmModule.forFeature([Video, User]),
    BullModule.registerQueue({
      name: QUEUE_NAMES.VIDEO_ENCODING,
    }),
  ],
  controllers: [UploadController],
  providers: [UploadService, JwtStrategy],
})
export class UploadModule {}
