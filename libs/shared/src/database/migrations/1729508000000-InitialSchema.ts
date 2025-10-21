export class InitialSchema1729508000000 {
    name = 'InitialSchema1729508000000'

    public async up(queryRunner: any): Promise<void> {
        await queryRunner.query(`
            CREATE TABLE "users" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "email" character varying NOT NULL,
                "password" character varying NOT NULL,
                "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
                CONSTRAINT "UQ_users_email" UNIQUE ("email"),
                CONSTRAINT "PK_users_id" PRIMARY KEY ("id")
            )
        `);

        await queryRunner.query(`
            CREATE TABLE "videos" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "userId" uuid NOT NULL,
                "title" character varying NOT NULL,
                "originalFilename" character varying NOT NULL,
                "minioKeyOriginal" character varying NOT NULL,
                "minioKeyProcessed" character varying,
                "minioKeyThumbnail" character varying,
                "status" character varying NOT NULL DEFAULT 'uploaded',
                "duration" integer,
                "resolution" character varying,
                "codec" character varying,
                "fileSize" bigint,
                "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
                CONSTRAINT "PK_videos_id" PRIMARY KEY ("id")
            )
        `);

        await queryRunner.query(`
            CREATE TABLE "encoding_jobs" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "videoId" uuid NOT NULL,
                "status" character varying NOT NULL DEFAULT 'pending',
                "progress" integer NOT NULL DEFAULT 0,
                "errorMessage" text,
                "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
                "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
                "completedAt" TIMESTAMP,
                CONSTRAINT "PK_encoding_jobs_id" PRIMARY KEY ("id")
            )
        `);

        await queryRunner.query(`
            ALTER TABLE "videos" 
            ADD CONSTRAINT "FK_videos_userId" 
            FOREIGN KEY ("userId") REFERENCES "users"("id") 
            ON DELETE CASCADE ON UPDATE NO ACTION
        `);

        await queryRunner.query(`
            ALTER TABLE "encoding_jobs" 
            ADD CONSTRAINT "FK_encoding_jobs_videoId" 
            FOREIGN KEY ("videoId") REFERENCES "videos"("id") 
            ON DELETE CASCADE ON UPDATE NO ACTION
        `);

        await queryRunner.query(`
            CREATE INDEX "IDX_videos_userId" ON "videos" ("userId")
        `);

        await queryRunner.query(`
            CREATE INDEX "IDX_videos_status" ON "videos" ("status")
        `);

        await queryRunner.query(`
            CREATE INDEX "IDX_encoding_jobs_videoId" ON "encoding_jobs" ("videoId")
        `);

        await queryRunner.query(`
            CREATE INDEX "IDX_encoding_jobs_status" ON "encoding_jobs" ("status")
        `);
    }

    public async down(queryRunner: any): Promise<void> {
        await queryRunner.query(`DROP INDEX "IDX_encoding_jobs_status"`);
        await queryRunner.query(`DROP INDEX "IDX_encoding_jobs_videoId"`);
        await queryRunner.query(`DROP INDEX "IDX_videos_status"`);
        await queryRunner.query(`DROP INDEX "IDX_videos_userId"`);
        await queryRunner.query(`ALTER TABLE "encoding_jobs" DROP CONSTRAINT "FK_encoding_jobs_videoId"`);
        await queryRunner.query(`ALTER TABLE "videos" DROP CONSTRAINT "FK_videos_userId"`);
        await queryRunner.query(`DROP TABLE "encoding_jobs"`);
        await queryRunner.query(`DROP TABLE "videos"`);
        await queryRunner.query(`DROP TABLE "users"`);
    }
}
