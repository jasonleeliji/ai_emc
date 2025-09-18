import { MigrationInterface, QueryRunner } from "typeorm";

export class RemoveFormSchemaConcept1758087300000 implements MigrationInterface {
    name = 'RemoveFormSchemaConcept1758087300000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        // 删除form_schemas表
        await queryRunner.query(`DROP TABLE IF EXISTS "form_schemas"`);
        
        // 从survey_tasks表中删除formSchemaId列
        await queryRunner.query(`ALTER TABLE "survey_tasks" DROP COLUMN IF EXISTS "formSchemaId"`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        // 重新创建form_schemas表
        await queryRunner.query(`
            CREATE TABLE "form_schemas" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "name" character varying NOT NULL,
                "schema" jsonb NOT NULL,
                CONSTRAINT "PK_form_schemas_id" PRIMARY KEY ("id"),
                CONSTRAINT "UQ_form_schemas_name" UNIQUE ("name")
            )
        `);
        
        // 重新添加formSchemaId列到survey_tasks表
        await queryRunner.query(`
            ALTER TABLE "survey_tasks" 
            ADD COLUMN "formSchemaId" uuid
        `);
    }
}