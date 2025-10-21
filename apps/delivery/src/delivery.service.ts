import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { MinioService } from '@app/shared';
import { Video } from '@app/shared/database';
import { Readable } from 'stream';

@Injectable()
export class DeliveryService {
  constructor(
    @InjectRepository(Video)
    private videoRepository: Repository<Video>,
    private minioService: MinioService,
  ) {}

  async getVideo(videoId: string) {
    const video = await this.videoRepository.findOne({ where: { id: videoId } });
    if (!video) {
      throw new NotFoundException('Video not found');
    }
    return video;
  }

  async getPlaylist(videoId: string): Promise<{ stream: Readable; contentType: string }> {
    const video = await this.getVideo(videoId);
    
    if (!video.minioKeyProcessed) {
      throw new NotFoundException('Video not yet processed');
    }

    const bucket = process.env.MINIO_BUCKET_PROCESSED || 'videos-processed';
    const stream = await this.minioService.getFileStream(bucket, video.minioKeyProcessed);

    return {
      stream,
      contentType: 'application/vnd.apple.mpegurl',
    };
  }

  async getSegment(videoId: string, segmentName: string): Promise<{ stream: Readable; contentType: string }> {
    const video = await this.getVideo(videoId);
    
    if (!video.minioKeyProcessed) {
      throw new NotFoundException('Video not yet processed');
    }

    const bucket = process.env.MINIO_BUCKET_PROCESSED || 'videos-processed';
    const segmentKey = video.minioKeyProcessed.replace('playlist.m3u8', segmentName);
    const stream = await this.minioService.getFileStream(bucket, segmentKey);

    return {
      stream,
      contentType: 'video/mp2t',
    };
  }

  async getThumbnail(videoId: string): Promise<{ stream: Readable; contentType: string }> {
    const video = await this.getVideo(videoId);
    
    if (!video.minioKeyThumbnail) {
      throw new NotFoundException('Thumbnail not available');
    }

    const bucket = process.env.MINIO_BUCKET_THUMBNAILS || 'videos-thumbnails';
    const stream = await this.minioService.getFileStream(bucket, video.minioKeyThumbnail);

    return {
      stream,
      contentType: 'image/jpeg',
    };
  }

  async getVideoMetadata(videoId: string) {
    const video = await this.getVideo(videoId);
    
    return {
      id: video.id,
      title: video.title,
      status: video.status,
      duration: video.duration,
      resolution: video.resolution,
      codec: video.codec,
      fileSize: video.fileSize,
      createdAt: video.createdAt,
      isProcessed: !!video.minioKeyProcessed,
      hasThumbnail: !!video.minioKeyThumbnail,
    };
  }

  async getAllVideos(page: number = 1, limit: number = 20) {
    const [videos, total] = await this.videoRepository.findAndCount({
      where: { status: 'completed' },
      order: { createdAt: 'DESC' },
      take: limit,
      skip: (page - 1) * limit,
    });

    return {
      videos: videos.map(v => ({
        id: v.id,
        title: v.title,
        duration: v.duration,
        resolution: v.resolution,
        createdAt: v.createdAt,
      })),
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }
}
