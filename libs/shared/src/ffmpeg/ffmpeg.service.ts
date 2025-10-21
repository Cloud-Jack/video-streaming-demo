import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import * as ffmpeg from 'fluent-ffmpeg';
import { Readable, PassThrough } from 'stream';
import * as path from 'path';
import * as fs from 'fs';

export interface VideoMetadata {
  duration: number;
  resolution: string;
  codec: string;
  bitrate: number;
}

@Injectable()
export class FfmpegService implements OnModuleInit {
  private readonly logger = new Logger(FfmpegService.name);

  onModuleInit() {
    // Try to detect FFmpeg paths
    const commonPaths = [
      'C:\\ffmpeg\\bin\\ffmpeg.exe',
      'C:\\Program Files\\ffmpeg\\bin\\ffmpeg.exe',
      process.env.FFMPEG_PATH,
    ].filter(Boolean);

    const ffmpegPath = commonPaths.find(p => fs.existsSync(p as string));
    const ffprobePath = commonPaths.find(p => fs.existsSync((p as string).replace('ffmpeg.exe', 'ffprobe.exe')));

    if (ffmpegPath) {
      ffmpeg.setFfmpegPath(ffmpegPath);
      this.logger.log(`FFmpeg found at: ${ffmpegPath}`);
    }
    if (ffprobePath) {
      ffmpeg.setFfprobePath(ffprobePath);
      this.logger.log(`FFprobe found at: ${ffprobePath}`);
    }

    if (!ffmpegPath && !ffprobePath) {
      this.logger.warn('FFmpeg not found in common locations. Make sure FFmpeg is in PATH or set FFMPEG_PATH env variable.');
      this.logger.warn('Installation guide: See FFMPEG-SETUP.md');
    }
  }
  async extractMetadata(inputPath: string): Promise<VideoMetadata> {
    return new Promise((resolve, reject) => {
      ffmpeg.ffprobe(inputPath, (err, metadata) => {
        if (err) return reject(err);

        const videoStream = metadata.streams.find(s => s.codec_type === 'video');
        if (!videoStream) return reject(new Error('No video stream found'));

        resolve({
          duration: Math.floor(metadata.format.duration || 0),
          resolution: `${videoStream.width}x${videoStream.height}`,
          codec: videoStream.codec_name || 'unknown',
          bitrate: metadata.format.bit_rate || 0,
        });
      });
    });
  }

  async generateThumbnail(inputPath: string, outputPath: string): Promise<void> {
    return new Promise((resolve, reject) => {
      ffmpeg(inputPath)
        .screenshots({
          timestamps: ['10%'],
          filename: path.basename(outputPath),
          folder: path.dirname(outputPath),
          size: '1280x720',
        })
        .on('end', () => resolve())
        .on('error', (err) => reject(err));
    });
  }

  async encodeToHLS(
    inputPath: string,
    outputDir: string,
    onProgress?: (percent: number) => void,
  ): Promise<string> {
    return new Promise((resolve, reject) => {
      const outputPlaylist = path.join(outputDir, 'playlist.m3u8');

      if (!fs.existsSync(outputDir)) {
        fs.mkdirSync(outputDir, { recursive: true });
      }

      ffmpeg(inputPath)
        .outputOptions([
          '-profile:v baseline',
          '-level 3.0',
          '-start_number 0',
          '-hls_time 10',
          '-hls_list_size 0',
          '-f hls',
          '-preset fast',
          '-crf 23',
          '-vf scale=1920:1080:force_original_aspect_ratio=decrease',
          '-c:v libx264',
          '-c:a aac',
          '-b:a 128k',
        ])
        .output(outputPlaylist)
        .on('progress', (progress) => {
          if (onProgress && progress.percent) {
            onProgress(Math.floor(progress.percent));
          }
        })
        .on('end', () => resolve(outputPlaylist))
        .on('error', (err) => reject(err))
        .run();
    });
  }

  async getVideoDuration(inputPath: string): Promise<number> {
    const metadata = await this.extractMetadata(inputPath);
    return metadata.duration;
  }
}
