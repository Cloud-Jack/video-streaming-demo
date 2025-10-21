import { Controller, Get, Param, Res, Query, StreamableFile } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam } from '@nestjs/swagger';
import { Response } from 'express';
import { DeliveryService } from './delivery.service';

@ApiTags('Video Delivery')
@Controller('stream')
export class DeliveryController {
  constructor(private readonly deliveryService: DeliveryService) {}

  @Get('videos')
  @ApiOperation({ summary: 'Get all processed videos' })
  @ApiResponse({ status: 200, description: 'List of videos' })
  async getAllVideos(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 20,
  ) {
    return this.deliveryService.getAllVideos(page, limit);
  }

  @Get('videos/:videoId')
  @ApiOperation({ summary: 'Get video metadata' })
  @ApiParam({ name: 'videoId', description: 'Video ID' })
  @ApiResponse({ status: 200, description: 'Video metadata' })
  @ApiResponse({ status: 404, description: 'Video not found' })
  async getVideoMetadata(@Param('videoId') videoId: string) {
    return this.deliveryService.getVideoMetadata(videoId);
  }

  @Get('videos/:videoId/playlist.m3u8')
  @ApiOperation({ summary: 'Get HLS playlist for video streaming' })
  @ApiParam({ name: 'videoId', description: 'Video ID' })
  @ApiResponse({ status: 200, description: 'HLS playlist' })
  @ApiResponse({ status: 404, description: 'Video not found or not processed' })
  async getPlaylist(
    @Param('videoId') videoId: string,
    @Res() res: Response,
  ) {
    const { stream, contentType } = await this.deliveryService.getPlaylist(videoId);
    
    res.set({
      'Content-Type': contentType,
      'Cache-Control': 'no-cache',
    });

    stream.pipe(res);
  }

  @Get('videos/:videoId/:segment')
  @ApiOperation({ summary: 'Get HLS video segment' })
  @ApiParam({ name: 'videoId', description: 'Video ID' })
  @ApiParam({ name: 'segment', description: 'Segment filename (e.g., segment0.ts)' })
  @ApiResponse({ status: 200, description: 'Video segment' })
  async getSegment(
    @Param('videoId') videoId: string,
    @Param('segment') segment: string,
    @Res() res: Response,
  ) {
    const { stream, contentType } = await this.deliveryService.getSegment(videoId, segment);
    
    res.set({
      'Content-Type': contentType,
      'Cache-Control': 'public, max-age=31536000',
    });

    stream.pipe(res);
  }

  @Get('videos/:videoId/thumbnail')
  @ApiOperation({ summary: 'Get video thumbnail' })
  @ApiParam({ name: 'videoId', description: 'Video ID' })
  @ApiResponse({ status: 200, description: 'Thumbnail image' })
  @ApiResponse({ status: 404, description: 'Thumbnail not available' })
  async getThumbnail(
    @Param('videoId') videoId: string,
    @Res() res: Response,
  ) {
    const { stream, contentType } = await this.deliveryService.getThumbnail(videoId);
    
    res.set({
      'Content-Type': contentType,
      'Cache-Control': 'public, max-age=86400',
    });

    stream.pipe(res);
  }
}
