import { IsString, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UploadVideoDto {
  @ApiProperty({ example: 'My Awesome Video' })
  @IsString()
  title: string;

  @ApiProperty({ type: 'string', format: 'binary' })
  file: any;
}
