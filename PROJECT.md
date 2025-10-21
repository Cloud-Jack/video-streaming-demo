# Video Streaming Service

Production-ready local video streaming demo, cloud friendly.

## Architecture
- **Upload Service**: Handle video file uploads (multipart)
- **Delivery Service**: Stream videos to clients (HLS)
- **Encoding Service**: Process videos using FFmpeg (1080p HLS)
- **Queue**: BullMQ for background processing
- **Auth**: JWT-based authentication
- **Storage**: MinIO (S3-compatible object storage)
- **DB**: PostgreSQL (shared across services)
- **Communication**: gRPC for inter-service communication

## Tech Stack
- NestJS (TypeScript monorepo)
- JWT authentication (Passport)
- BullMQ + Redis (job queue)
- FFmpeg (video processing, thumbnail generation)
- PostgreSQL + TypeORM
- MinIO (S3-compatible storage)
- gRPC (service-to-service)

## Video Processing
- Input: Any common video format
- Output: HLS (m3u8 + segments) at 1080p
- Thumbnails: Generate preview images
- Metadata: Extract duration, resolution, codec info
