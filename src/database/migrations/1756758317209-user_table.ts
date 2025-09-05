import { MigrationInterface, QueryRunner } from "typeorm";

export class UserTable1756758317209 implements MigrationInterface {
    name = 'UserTable1756758317209'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "users" ("id" SERIAL NOT NULL, "nombre" character varying(50) NOT NULL, "user_name" character varying(50) NOT NULL, "email" character varying(100) NOT NULL, "passwordHash" character varying(100) NOT NULL, CONSTRAINT "UQ_user_email" UNIQUE ("email"), CONSTRAINT "UQ_user_user_name" UNIQUE ("user_name"), CONSTRAINT "PK_a3ffb1c0c8416b9fc6f907b7433" PRIMARY KEY ("id"))`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE "users"`);
    }

}
