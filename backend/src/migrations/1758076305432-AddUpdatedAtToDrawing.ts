import { MigrationInterface, QueryRunner } from "typeorm";

export class AddUpdatedAtToDrawing1758076305432 implements MigrationInterface {

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            ALTER TABLE "drawings" 
            ADD COLUMN "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
        `);
        
        // 创建触发器以在每次更新时自动更新 updatedAt 字段
        await queryRunner.query(`
            CREATE OR REPLACE FUNCTION update_updated_at_column()
            RETURNS TRIGGER AS $$
            BEGIN
                NEW."updatedAt" = now();
                RETURN NEW;
            END;
            $$ language 'plpgsql'
        `);
        
        await queryRunner.query(`
            CREATE TRIGGER update_drawings_updated_at 
            BEFORE UPDATE ON "drawings" 
            FOR EACH ROW 
            EXECUTE FUNCTION update_updated_at_column()
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            DROP TRIGGER IF EXISTS update_drawings_updated_at ON "drawings"
        `);
        
        await queryRunner.query(`
            DROP FUNCTION IF EXISTS update_updated_at_column()
        `);
        
        await queryRunner.query(`
            ALTER TABLE "drawings" 
            DROP COLUMN "updatedAt"
        `);
    }

}