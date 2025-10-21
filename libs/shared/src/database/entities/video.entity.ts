import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, OneToMany, JoinColumn } from 'typeorm';
import { User } from './user.entity';
import { EncodingJob } from './encoding-job.entity';

@Entity('videos')
export class Video {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  userId: string;

  @ManyToOne(() => User, (user) => user.videos)
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column()
  title: string;

  @Column()
  originalFilename: string;

  @Column()
  minioKeyOriginal: string;

  @Column({ nullable: true })
  minioKeyProcessed: string;

  @Column({ nullable: true })
  minioKeyThumbnail: string;

  @Column({ default: 'uploaded' })
  status: string;

  @Column({ type: 'int', nullable: true })
  duration: number;

  @Column({ nullable: true })
  resolution: string;

  @Column({ nullable: true })
  codec: string;

  @Column({ type: 'bigint', nullable: true })
  fileSize: number;

  @CreateDateColumn()
  createdAt: Date;

  @OneToMany(() => EncodingJob, (job) => job.video)
  encodingJobs: EncodingJob[];
}
