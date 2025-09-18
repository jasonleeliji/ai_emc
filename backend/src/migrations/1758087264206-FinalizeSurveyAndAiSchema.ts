import { MigrationInterface, QueryRunner } from "typeorm";

export class FinalizeSurveyAndAiSchema1758087264206 implements MigrationInterface {
    name = 'FinalizeSurveyAndAiSchema1758087264206'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "form_schemas" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" character varying NOT NULL, "schema" jsonb NOT NULL, CONSTRAINT "UQ_c034ff8dc2021e190a96daf9465" UNIQUE ("name"), CONSTRAINT "PK_de572f40814e98f791c16be73a3" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "ai_raw_results" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "aiTaskId" uuid NOT NULL, "sourceType" character varying NOT NULL, "fileKey" text NOT NULL, "rawText" text NOT NULL, "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_2fd39cc335d3f174a511bc6490c" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "ai_tasks" DROP COLUMN "rawOcrResult"`);
        await queryRunner.query(`ALTER TABLE "survey_tasks" ADD "formSchemaId" uuid`);
        await queryRunner.query(`ALTER TABLE "contours" ALTER COLUMN "geom" TYPE geometry(Polygon)`);
        await queryRunner.query(`ALTER TABLE "devices" ALTER COLUMN "position" TYPE geometry(Point)`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "devices" ALTER COLUMN "position" TYPE geometry(POINT,0)`);
        await queryRunner.query(`ALTER TABLE "contours" ALTER COLUMN "geom" TYPE geometry(POLYGON,0)`);
        await queryRunner.query(`ALTER TABLE "survey_tasks" DROP COLUMN "formSchemaId"`);
        await queryRunner.query(`ALTER TABLE "ai_tasks" ADD "rawOcrResult" text`);
        await queryRunner.query(`DROP TABLE "ai_raw_results"`);
        await queryRunner.query(`DROP TABLE "form_schemas"`);
    }

}
