import { Injectable, OnModuleInit } from '@nestjs/common';
import * as Minio from 'minio';
import { Readable } from 'stream';

@Injectable()
export class MinioService implements OnModuleInit {
  private client: Minio.Client;

  constructor() {
    this.client = new Minio.Client({
      endPoint: process.env.MINIO_ENDPOINT || 'localhost',
      port: parseInt(process.env.MINIO_PORT || '9000'),
      useSSL: process.env.MINIO_USE_SSL === 'true',
      accessKey: process.env.MINIO_ACCESS_KEY || 'minioadmin',
      secretKey: process.env.MINIO_SECRET_KEY || 'minioadmin',
    });
  }

  async onModuleInit() {
    await this.ensureBuckets();
  }

  private async ensureBuckets() {
    const buckets = [
      process.env.MINIO_BUCKET_ORIGINAL || 'videos-original',
      process.env.MINIO_BUCKET_PROCESSED || 'videos-processed',
      process.env.MINIO_BUCKET_THUMBNAILS || 'videos-thumbnails',
    ];

    for (const bucket of buckets) {
      const exists = await this.client.bucketExists(bucket);
      if (!exists) {
        await this.client.makeBucket(bucket, 'us-east-1');
      }
    }
  }

  async uploadFile(
    bucketName: string,
    objectName: string,
    stream: Readable | Buffer,
    size?: number,
    metadata?: Record<string, string>,
  ): Promise<void> {
    await this.client.putObject(bucketName, objectName, stream, size, metadata);
  }

  async getFileUrl(bucketName: string, objectName: string, expiry: number = 7 * 24 * 60 * 60): Promise<string> {
    return this.client.presignedGetObject(bucketName, objectName, expiry);
  }

  async getFileStream(bucketName: string, objectName: string): Promise<Readable> {
    return this.client.getObject(bucketName, objectName);
  }

  async deleteFile(bucketName: string, objectName: string): Promise<void> {
    await this.client.removeObject(bucketName, objectName);
  }

  async getFileStat(bucketName: string, objectName: string) {
    return this.client.statObject(bucketName, objectName);
  }
}
