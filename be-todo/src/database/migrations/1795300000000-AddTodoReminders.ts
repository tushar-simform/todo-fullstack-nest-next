import type { MigrationInterface, QueryRunner } from 'typeorm';

/** Reminder option per todo, user timezone, and a table of sent reminders so none is sent twice. */
export class AddTodoReminders1795300000000 implements MigrationInterface {
  name = 'AddTodoReminders1795300000000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "todos" ADD COLUMN "reminder_option" character varying(16)`,
    );
    await queryRunner.query(`
      ALTER TABLE "todos" ADD CONSTRAINT "todos_reminder_option_check"
        CHECK ("reminder_option" IS NULL OR "reminder_option" IN ('15m', '1h', 'morning'))
    `);
    await queryRunner.query(
      `ALTER TABLE "users" ADD COLUMN "timezone" character varying(64) NOT NULL DEFAULT 'UTC'`,
    );
    await queryRunner.query(`
      CREATE TABLE "todo_reminders" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "todo_id" uuid NOT NULL,
        "occurrence_date" date NOT NULL,
        "sent_at" TIMESTAMP WITH TIME ZONE,
        "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        CONSTRAINT "todo_reminders_pkey" PRIMARY KEY ("id"),
        CONSTRAINT "todo_reminders_todo_id_occurrence_date_key" UNIQUE ("todo_id", "occurrence_date"),
        CONSTRAINT "todo_reminders_todo_id_fkey" FOREIGN KEY ("todo_id")
          REFERENCES "todos" ("id") ON DELETE CASCADE
      )
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "todo_reminders"`);
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "timezone"`);
    await queryRunner.query(
      `ALTER TABLE "todos" DROP CONSTRAINT "todos_reminder_option_check"`,
    );
    await queryRunner.query(
      `ALTER TABLE "todos" DROP COLUMN "reminder_option"`,
    );
  }
}
