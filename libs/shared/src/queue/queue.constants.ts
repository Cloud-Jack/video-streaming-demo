export const QUEUE_NAMES = {
  VIDEO_ENCODING: 'video-encoding',
} as const;

export interface VideoEncodingJob {
  videoId: string;
  userId: string;
  minioKeyOriginal: string;
}
