import { MigrationInterface, QueryRunner } from "typeorm";

export class InitialSchema1758074438674 implements MigrationInterface {
    name = 'InitialSchema1758074438674'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "contours" ALTER COLUMN "geom" TYPE geometry(Polygon)`);
        await queryRunner.query(`ALTER TABLE "devices" ALTER COLUMN "position" TYPE geometry(Point)`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "devices" ALTER COLUMN "position" TYPE geometry(POINT,0)`);
        await queryRunner.query(`ALTER TABLE "contours" ALTER COLUMN "geom" TYPE geometry(POLYGON,0)`);
    }

}
