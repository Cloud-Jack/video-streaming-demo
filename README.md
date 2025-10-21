# Video Streaming Service

NestJS microservices-based video streaming platform with HLS support.

## Quick Start

1. **Start infrastructure**
```bash
docker-compose up -d
```

2. **Install dependencies**
```bash
npm install
```

3. **Run services** (with hot reload)
```bash
npm run dev:all          # All services
npm run dev:auth         # Auth only
npm run dev:upload       # Upload only
npm run dev:encoding     # Encoding only
npm run dev:delivery     # Delivery only
```

## Services

- **Auth** (3001): User authentication, JWT
- **Upload** (3002): Video file uploads to MinIO
- **Encoding** (3003): Background FFmpeg processing
- **Delivery** (3004): HLS video streaming

## Infrastructure

- **PostgreSQL** (5432): Main database
- **Redis** (6379): BullMQ job queue
- **MinIO** (9000, 9001): S3-compatible storage
  - Console: http://localhost:9001 (minioadmin/minioadmin)

## Tech Stack

- NestJS + TypeScript
- TypeORM + PostgreSQL
- BullMQ + Redis
- MinIO S3
- FFmpeg (HLS encoding)
- gRPC (inter-service)
- JWT Auth

## Project Structure

```
apps/          - Microservices
  auth/        - Authentication service
  upload/      - Upload service
  encoding/    - Video encoding worker
  delivery/    - Streaming delivery service
libs/
  shared/      - Shared code
    database/  - TypeORM entities
    minio/     - MinIO client
    common/    - Constants, utils
```
