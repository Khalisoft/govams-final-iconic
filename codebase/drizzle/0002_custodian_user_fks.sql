ALTER TABLE "assets" ADD COLUMN IF NOT EXISTS "custodian_id" text;--> statement-breakpoint
UPDATE "assets" AS a
SET "custodian_id" = u.id
FROM "users" AS u
WHERE a."custodian_id" IS NULL
  AND a."custodian_name" = u.name;--> statement-breakpoint
UPDATE "assets" AS a
SET "custodian_id" = u.id
FROM "users" AS u
WHERE a."custodian_id" IS NULL
  AND a."department_id" = u."department_id"
  AND u."is_active" = true;--> statement-breakpoint
ALTER TABLE "assets" ALTER COLUMN "custodian_id" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "assets" ADD CONSTRAINT "assets_custodian_id_users_id_fk" FOREIGN KEY ("custodian_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "assets" DROP COLUMN "custodian_name";--> statement-breakpoint
ALTER TABLE "transfers" ADD COLUMN IF NOT EXISTS "from_custodian_id" text;--> statement-breakpoint
ALTER TABLE "transfers" ADD COLUMN IF NOT EXISTS "to_custodian_id" text;--> statement-breakpoint
UPDATE "transfers" AS t
SET "from_custodian_id" = u.id
FROM "users" AS u
WHERE t."from_custodian_id" IS NULL
  AND t."from_custodian" = u.name;--> statement-breakpoint
UPDATE "transfers" AS t
SET "to_custodian_id" = u.id
FROM "users" AS u
WHERE t."to_custodian_id" IS NULL
  AND t."to_custodian" = u.name;--> statement-breakpoint
UPDATE "transfers" AS t
SET "from_custodian_id" = u.id
FROM "users" AS u
WHERE t."from_custodian_id" IS NULL
  AND u.id = 'demo_officer_001';--> statement-breakpoint
UPDATE "transfers" AS t
SET "to_custodian_id" = u.id
FROM "users" AS u
WHERE t."to_custodian_id" IS NULL
  AND u.id = 'demo_dept_head_001';--> statement-breakpoint
ALTER TABLE "transfers" ALTER COLUMN "from_custodian_id" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "transfers" ALTER COLUMN "to_custodian_id" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "transfers" ADD CONSTRAINT "transfers_from_custodian_id_users_id_fk" FOREIGN KEY ("from_custodian_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "transfers" ADD CONSTRAINT "transfers_to_custodian_id_users_id_fk" FOREIGN KEY ("to_custodian_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "transfers" DROP COLUMN "from_custodian";--> statement-breakpoint
ALTER TABLE "transfers" DROP COLUMN "to_custodian";
