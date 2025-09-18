import { MigrationInterface, QueryRunner } from "typeorm";

export class AddReliabilityFieldsToDrawing1758076256789 implements MigrationInterface {

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            ALTER TABLE "drawings" 
            ADD COLUMN "parseAttempts" integer NOT NULL DEFAULT 0,
            ADD COLUMN "errorMessage" text,
            DROP COLUMN "status",
            ADD COLUMN "status" character varying(32) NOT NULL DEFAULT 'uploaded'
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            ALTER TABLE "drawings" 
            DROP COLUMN "parseAttempts",
            DROP COLUMN "errorMessage",
            DROP COLUMN "status",
            ADD COLUMN "status" character varying(32) NOT NULL DEFAULT 'uploaded'
        `);
    }

}