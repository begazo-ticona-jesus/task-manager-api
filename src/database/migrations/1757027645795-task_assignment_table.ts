import { MigrationInterface, QueryRunner } from "typeorm";

export class TaskAssignmentTable1757027645795 implements MigrationInterface {
    name = 'TaskAssignmentTable1757027645795'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "task_assignment" ("id" SERIAL NOT NULL, "task_id" integer NOT NULL, "user_id" integer NOT NULL, CONSTRAINT "PK_bbd5007caf5731217005cccdc0d" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "task_assignment" ADD CONSTRAINT "FK_5f8544ee8cfca009e58e0e52d89" FOREIGN KEY ("task_id") REFERENCES "task"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "task_assignment" ADD CONSTRAINT "FK_579d61b631951292a9f51f67272" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "task_assignment" DROP CONSTRAINT "FK_579d61b631951292a9f51f67272"`);
        await queryRunner.query(`ALTER TABLE "task_assignment" DROP CONSTRAINT "FK_5f8544ee8cfca009e58e0e52d89"`);
        await queryRunner.query(`DROP TABLE "task_assignment"`);
    }

}
