import { 
  Controller, 
  Post, 
  Get, 
  Param, 
  UseGuards, 
  UseInterceptors, 
  UploadedFile,
  Body,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiConsumes } from '@nestjs/swagger';
import { UploadService } from './upload.service';
import { JwtAuthGuard, CurrentUser } from '@app/shared';
import { User } from '@app/shared/database';
import { UploadVideoDto } from './dto/upload-video.dto';
import { videoFileFilter, maxFileSize } from './validators/file.validator';

@ApiTags('Video Upload')
@Controller('videos')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class UploadController {
  constructor(private readonly uploadService: UploadService) {}

  @Post('upload')
  @ApiOperation({ summary: 'Upload a video file' })
  @ApiConsumes('multipart/form-data')
  @ApiResponse({ status: 201, description: 'Video uploaded successfully' })
  @ApiResponse({ status: 400, description: 'Invalid file or data' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @UseInterceptors(FileInterceptor('file', {
    fileFilter: videoFileFilter,
    limits: { fileSize: maxFileSize },
  }))
  async uploadVideo(
    @CurrentUser() user: User,
    @Body() uploadVideoDto: UploadVideoDto,
    @UploadedFile() file: Express.Multer.File,
  ) {
    if (!file) {
      throw new BadRequestException('No file uploaded');
    }

    return this.uploadService.uploadVideo(user.id, uploadVideoDto.title, file);
  }

  @Get()
  @ApiOperation({ summary: 'Get all videos for current user' })
  @ApiResponse({ status: 200, description: 'List of user videos' })
  async getUserVideos(@CurrentUser() user: User) {
    return this.uploadService.getUserVideos(user.id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get video by ID' })
  @ApiResponse({ status: 200, description: 'Video details' })
  @ApiResponse({ status: 404, description: 'Video not found' })
  async getVideo(@Param('id') id: string, @CurrentUser() user: User) {
    return this.uploadService.getVideoById(id, user.id);
  }
}
