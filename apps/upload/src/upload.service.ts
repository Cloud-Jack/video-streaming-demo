import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';
import { v4 as uuidv4 } from 'uuid';
import { MinioService, QUEUE_NAMES, VideoEncodingJob, VIDEO_STATUS } from '@app/shared';
import { Video } from '@app/shared/database';

@Injectable()
export class UploadService {
  constructor(
    @InjectRepository(Video)
    private videoRepository: Repository<Video>,
    private minioService: MinioService,
    @InjectQueue(QUEUE_NAMES.VIDEO_ENCODING)
    private videoEncodingQueue: Queue<VideoEncodingJob>,
  ) {}

  async uploadVideo(
    userId: string,
    title: string,
    file: Express.Multer.File,
  ) {
    const fileExtension = file.originalname.split('.').pop();
    const minioKey = `${userId}/${uuidv4()}.${fileExtension}`;
    const bucketName = process.env.MINIO_BUCKET_ORIGINAL || 'videos-original';

    await this.minioService.uploadFile(
      bucketName,
      minioKey,
      file.buffer,
      file.size,
      { 'Content-Type': file.mimetype },
    );

    const video = this.videoRepository.create({
      userId,
      title,
      originalFilename: file.originalname,
      minioKeyOriginal: minioKey,
      status: VIDEO_STATUS.UPLOADED,
      fileSize: file.size,
    });

    await this.videoRepository.save(video);

    await this.videoEncodingQueue.add({
      videoId: video.id,
      userId: video.userId,
      minioKeyOriginal: minioKey,
    });

    return {
      id: video.id,
      title: video.title,
      status: video.status,
      createdAt: video.createdAt,
    };
  }

  async getUserVideos(userId: string) {
    return this.videoRepository.find({
      where: { userId },
      order: { createdAt: 'DESC' },
    });
  }

  async getVideoById(videoId: string, userId: string) {
    return this.videoRepository.findOne({
      where: { id: videoId, userId },
    });
  }
}
