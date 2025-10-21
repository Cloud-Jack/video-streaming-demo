import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EncodingService } from './encoding.service';
import { VideoEncodingProcessor } from './processors/video-encoding.processor';
import { 
  MinioModule, 
  FfmpegModule, 
  QueueModule, 
  QUEUE_NAMES,
} from '@app/shared';
import { DatabaseModule, Video, EncodingJob } from '@app/shared/database';
import { BullModule } from '@nestjs/bull';

@Module({
  imports: [
    ConfigModule.forRoot(),
    DatabaseModule,
    MinioModule,
    FfmpegModule,
    QueueModule,
    TypeOrmModule.forFeature([Video, EncodingJob]),
    BullModule.registerQueue({
      name: QUEUE_NAMES.VIDEO_ENCODING,
    }),
  ],
  providers: [EncodingService, VideoEncodingProcessor],
})
export class EncodingModule {}
