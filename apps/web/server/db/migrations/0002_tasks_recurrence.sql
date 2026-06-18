-- Custom SQL migration file, put your code below! --
ALTER TABLE "tasks" ADD COLUMN "recurrence_rule" text;
ALTER TABLE "tasks" ADD COLUMN "recurrence_end_date" timestamp;
ALTER TABLE "tasks" ADD COLUMN "parent_task_id" uuid;
DO $$ BEGIN
 ALTER TABLE "tasks" ADD CONSTRAINT "tasks_parent_task_id_tasks_id_fk" FOREIGN KEY ("parent_task_id") REFERENCES "tasks"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;