import { MigrationInterface, QueryRunner } from "typeorm";

export class ProjectMembersTable1756846334526 implements MigrationInterface {
    name = 'ProjectMembersTable1756846334526'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TYPE "public"."projects-members_role_enum" AS ENUM('OWNER', 'MEMBER', 'INVITED')`);
        await queryRunner.query(`CREATE TABLE "projects-members" ("id" SERIAL NOT NULL, "role" "public"."projects-members_role_enum" NOT NULL DEFAULT 'MEMBER', "project_id" integer NOT NULL, "user_id" integer NOT NULL, CONSTRAINT "PK_ae3d9b693df2bc342da2b222a17" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "projects-members" ADD CONSTRAINT "FK_32d8bdab9418feb3d3ed31331e7" FOREIGN KEY ("project_id") REFERENCES "projects"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "projects-members" ADD CONSTRAINT "FK_f75b704a9ff2d0c6a0c73eeae4b" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "projects-members" DROP CONSTRAINT "FK_f75b704a9ff2d0c6a0c73eeae4b"`);
        await queryRunner.query(`ALTER TABLE "projects-members" DROP CONSTRAINT "FK_32d8bdab9418feb3d3ed31331e7"`);
        await queryRunner.query(`DROP TABLE "projects-members"`);
        await queryRunner.query(`DROP TYPE "public"."projects-members_role_enum"`);
    }

}
