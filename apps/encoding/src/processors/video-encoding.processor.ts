import { Process, Processor } from '@nestjs/bull';
import { Job } from 'bull';
import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as path from 'path';
import * as fs from 'fs';
import * as os from 'os';
import { 
  QUEUE_NAMES, 
  VideoEncodingJob, 
  MinioService, 
  FfmpegService,
  VIDEO_STATUS,
  JOB_STATUS,
} from '@app/shared';
import { Video, EncodingJob } from '@app/shared/database';

@Processor(QUEUE_NAMES.VIDEO_ENCODING)
@Injectable()
export class VideoEncodingProcessor {
  private readonly logger = new Logger(VideoEncodingProcessor.name);

  constructor(
    @InjectRepository(Video)
    private videoRepository: Repository<Video>,
    @InjectRepository(EncodingJob)
    private encodingJobRepository: Repository<EncodingJob>,
    private minioService: MinioService,
    private ffmpegService: FfmpegService,
  ) {}

  @Process()
  async processVideo(job: Job<VideoEncodingJob>) {
    const { videoId, userId, minioKeyOriginal } = job.data;
    this.logger.log(`Starting encoding for video ${videoId}`);

    let encodingJobRecord: EncodingJob | null = null;
    const tempDir = path.join(os.tmpdir(), `video-${videoId}`);
    const inputPath = path.join(tempDir, 'input.mp4');
    const outputDir = path.join(tempDir, 'output');
    const thumbnailPath = path.join(tempDir, 'thumbnail.jpg');

    try {
      const video = await this.videoRepository.findOne({ where: { id: videoId } });
      if (!video) {
        throw new Error(`Video ${videoId} not found`);
      }

      encodingJobRecord = this.encodingJobRepository.create({
        videoId,
        status: JOB_STATUS.PROCESSING,
      });
      await this.encodingJobRepository.save(encodingJobRecord);

      await this.videoRepository.update(videoId, { status: VIDEO_STATUS.PROCESSING });

      if (!fs.existsSync(tempDir)) {
        fs.mkdirSync(tempDir, { recursive: true });
      }

      this.logger.log(`Downloading video from MinIO: ${minioKeyOriginal}`);
      const bucketOriginal = process.env.MINIO_BUCKET_ORIGINAL || 'videos-original';
      const stream = await this.minioService.getFileStream(bucketOriginal, minioKeyOriginal);
      const writeStream = fs.createWriteStream(inputPath);
      await new Promise((resolve, reject) => {
        stream.pipe(writeStream);
        stream.on('end', resolve);
        stream.on('error', reject);
      });

      this.logger.log('Extracting metadata...');
      const metadata = await this.ffmpegService.extractMetadata(inputPath);
      await this.videoRepository.update(videoId, {
        duration: metadata.duration,
        resolution: metadata.resolution,
        codec: metadata.codec,
      });

      this.logger.log('Generating thumbnail...');
      await this.ffmpegService.generateThumbnail(inputPath, thumbnailPath);
      
      const bucketThumbnails = process.env.MINIO_BUCKET_THUMBNAILS || 'videos-thumbnails';
      const thumbnailKey = `${userId}/${videoId}/thumbnail.jpg`;
      await this.minioService.uploadFile(
        bucketThumbnails,
        thumbnailKey,
        fs.createReadStream(thumbnailPath),
        fs.statSync(thumbnailPath).size,
        { 'Content-Type': 'image/jpeg' },
      );
      
      await this.videoRepository.update(videoId, { minioKeyThumbnail: thumbnailKey });

      this.logger.log('Encoding to HLS...');
      await this.ffmpegService.encodeToHLS(inputPath, outputDir, (percent) => {
        job.progress(percent);
        this.encodingJobRepository.update(encodingJobRecord!.id, { progress: percent });
      });

      this.logger.log('Uploading HLS files to MinIO...');
      const bucketProcessed = process.env.MINIO_BUCKET_PROCESSED || 'videos-processed';
      const hlsFiles = fs.readdirSync(outputDir);
      
      for (const file of hlsFiles) {
        const filePath = path.join(outputDir, file);
        const minioKey = `${userId}/${videoId}/${file}`;
        await this.minioService.uploadFile(
          bucketProcessed,
          minioKey,
          fs.createReadStream(filePath),
          fs.statSync(filePath).size,
          { 'Content-Type': file.endsWith('.m3u8') ? 'application/vnd.apple.mpegurl' : 'video/mp2t' },
        );
      }

      const playlistKey = `${userId}/${videoId}/playlist.m3u8`;
      await this.videoRepository.update(videoId, {
        minioKeyProcessed: playlistKey,
        status: VIDEO_STATUS.COMPLETED,
      });

      await this.encodingJobRepository.update(encodingJobRecord.id, {
        status: JOB_STATUS.COMPLETED,
        progress: 100,
        completedAt: new Date(),
      });

      this.logger.log(`Successfully encoded video ${videoId}`);
    } catch (error) {
      this.logger.error(`Failed to encode video ${videoId}:`, error);

      await this.videoRepository.update(videoId, { status: VIDEO_STATUS.FAILED });

      if (encodingJobRecord) {
        await this.encodingJobRepository.update(encodingJobRecord.id, {
          status: JOB_STATUS.FAILED,
          errorMessage: error.message,
          completedAt: new Date(),
        });
      }

      throw error;
    } finally {
      if (fs.existsSync(tempDir)) {
        fs.rmSync(tempDir, { recursive: true, force: true });
      }
    }
  }
}
