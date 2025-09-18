import { MigrationInterface, QueryRunner } from "typeorm";

export class AddStatusToFileEntity1758076204567 implements MigrationInterface {

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            ALTER TABLE "files" 
            ADD COLUMN "status" character varying(32) NOT NULL DEFAULT 'pending'
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            ALTER TABLE "files" 
            DROP COLUMN "status"
        `);
    }

}