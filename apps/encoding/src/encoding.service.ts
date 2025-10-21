import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { EncodingJob, Video } from '@app/shared/database';

@Injectable()
export class EncodingService {
  private readonly logger = new Logger(EncodingService.name);

  constructor(
    @InjectRepository(EncodingJob)
    private encodingJobRepository: Repository<EncodingJob>,
    @InjectRepository(Video)
    private videoRepository: Repository<Video>,
  ) {
    this.logger.log('Encoding Service initialized and ready to process jobs');
  }

  async getJobStatus(jobId: string) {
    return this.encodingJobRepository.findOne({ where: { id: jobId } });
  }

  async getVideoJobs(videoId: string) {
    return this.encodingJobRepository.find({
      where: { videoId },
      order: { createdAt: 'DESC' },
    });
  }
}
