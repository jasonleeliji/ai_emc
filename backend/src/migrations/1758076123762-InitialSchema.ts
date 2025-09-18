import { MigrationInterface, QueryRunner } from "typeorm";

export class InitialSchema1758076123762 implements MigrationInterface {
    name = 'InitialSchema1758076123762'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "ai_tasks" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "taskType" character varying NOT NULL, "status" character varying NOT NULL DEFAULT 'pending', "payload" jsonb NOT NULL, "rawOcrResult" text, "structuredResult" jsonb, "error" text, "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_d5885f99508841410eeaeb87163" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "contours" ALTER COLUMN "geom" TYPE geometry(Polygon)`);
        await queryRunner.query(`ALTER TABLE "devices" ALTER COLUMN "position" TYPE geometry(Point)`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "devices" ALTER COLUMN "position" TYPE geometry(POINT,0)`);
        await queryRunner.query(`ALTER TABLE "contours" ALTER COLUMN "geom" TYPE geometry(POLYGON,0)`);
        await queryRunner.query(`DROP TABLE "ai_tasks"`);
    }

}
