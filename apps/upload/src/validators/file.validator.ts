import { BadRequestException } from '@nestjs/common';

export const videoFileFilter = (req: any, file: Express.Multer.File, callback: any) => {
  const allowedMimeTypes = [
    'video/mp4',
    'video/mpeg',
    'video/quicktime',  // .mov files
    'video/x-msvideo',  // .avi files
    'video/x-matroska', // .mkv files
    'video/webm',
    'video/x-flv',
  ];

  const allowedExtensions = ['.mp4', '.mov', '.avi', '.mkv', '.webm', '.flv', '.mpeg', '.mpg'];
  const fileExtension = file.originalname.toLowerCase().slice(file.originalname.lastIndexOf('.'));

  if (!allowedMimeTypes.includes(file.mimetype) && !allowedExtensions.includes(fileExtension)) {
    return callback(new BadRequestException('Only video files are allowed (mp4, mov, avi, mkv, webm, flv, mpeg)'), false);
  }

  callback(null, true);
};

export const maxFileSize = 2 * 1024 * 1024 * 1024; // 2GB
