import { MigrationInterface, QueryRunner } from "typeorm";

export class ColumnBoardTableAndMore1756940451685 implements MigrationInterface {
    name = 'ColumnBoardTableAndMore1756940451685'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "column_board" ("id" SERIAL NOT NULL, "title" character varying(100) NOT NULL, "orderOnBoard" integer NOT NULL, "board_id" integer NOT NULL, CONSTRAINT "UQ_column_board_title" UNIQUE ("title"), CONSTRAINT "PK_42e034137daa3553487ded4122f" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "column_board" ADD CONSTRAINT "FK_af03a1e8d8f6a97d4f0017ab6cf" FOREIGN KEY ("board_id") REFERENCES "board"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "column_board" DROP CONSTRAINT "FK_af03a1e8d8f6a97d4f0017ab6cf"`);
        await queryRunner.query(`DROP TABLE "column_board"`);
    }

}
