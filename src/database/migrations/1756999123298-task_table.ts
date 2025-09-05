import { MigrationInterface, QueryRunner } from "typeorm";

export class TaskTable1756999123298 implements MigrationInterface {
    name = 'TaskTable1756999123298'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "task" ("id" SERIAL NOT NULL, "title" character varying(100) NOT NULL, "description" text, "orderOnColumn" integer NOT NULL, "column_board_id" integer NOT NULL, CONSTRAINT "PK_fb213f79ee45060ba925ecd576e" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "task" ADD CONSTRAINT "FK_5b64d12597a42064ea6b3e24b64" FOREIGN KEY ("column_board_id") REFERENCES "column_board"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "task" DROP CONSTRAINT "FK_5b64d12597a42064ea6b3e24b64"`);
        await queryRunner.query(`DROP TABLE "task"`);
    }

}
