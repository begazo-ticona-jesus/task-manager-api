import { MigrationInterface, QueryRunner } from "typeorm";

export class BoardTable1756916817752 implements MigrationInterface {
    name = 'BoardTable1756916817752'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "board" ("id" SERIAL NOT NULL, "nombre" character varying(100) NOT NULL, "project_id" integer NOT NULL, CONSTRAINT "UQ_8c0e5bed52a8e95c9eee0b141fb" UNIQUE ("nombre"), CONSTRAINT "UQ_board_nombre" UNIQUE ("nombre"), CONSTRAINT "PK_865a0f2e22c140d261b1df80eb1" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "board" ADD CONSTRAINT "FK_82669bdc9b6ff6943d29de98499" FOREIGN KEY ("project_id") REFERENCES "projects"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "board" DROP CONSTRAINT "FK_82669bdc9b6ff6943d29de98499"`);
        await queryRunner.query(`DROP TABLE "board"`);
    }

}
