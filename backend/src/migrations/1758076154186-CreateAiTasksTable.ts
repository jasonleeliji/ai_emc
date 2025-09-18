import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateAiTasksTable1758076154186 implements MigrationInterface {

    public async up(queryRunner: QueryRunner): Promise<void> {
        // 使用 CREATE TABLE IF NOT EXISTS 来避免重复创建表的错误
        await queryRunner.query(`
            CREATE TABLE IF NOT EXISTS "ai_tasks" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "taskType" character varying NOT NULL,
                "status" character varying NOT NULL DEFAULT 'pending',
                "payload" jsonb NOT NULL,
                "rawOcrResult" text,
                "structuredResult" jsonb,
                "error" text,
                "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                CONSTRAINT "PK_5a58e617be6d02a1ab77d023c80" PRIMARY KEY ("id")
            )
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        // 使用 DROP TABLE IF EXISTS 来避免表不存在的错误
        await queryRunner.query(`DROP TABLE IF EXISTS "ai_tasks"`);
    }

}