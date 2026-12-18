DO $$ BEGIN
  IF EXISTS (
    SELECT 1
    FROM information_schema.tables
    WHERE table_schema = 'public'
      AND table_name = 'govams_users'
  ) THEN
    ALTER TABLE "govams_users" RENAME TO "users";
    ALTER TABLE "users" RENAME CONSTRAINT "govams_users_email_unique" TO "users_email_unique";
    ALTER TABLE "users" RENAME CONSTRAINT "govams_users_department_id_departments_id_fk" TO "users_department_id_departments_id_fk";
    ALTER TABLE "audit_logs" RENAME CONSTRAINT "audit_logs_user_id_govams_users_id_fk" TO "audit_logs_user_id_users_id_fk";
    ALTER TABLE "disposal_requests" RENAME CONSTRAINT "disposal_requests_requested_by_govams_users_id_fk" TO "disposal_requests_requested_by_users_id_fk";
    ALTER TABLE "transfers" RENAME CONSTRAINT "transfers_initiated_by_govams_users_id_fk" TO "transfers_initiated_by_users_id_fk";
    ALTER TABLE "maintenance_requests" RENAME CONSTRAINT "maintenance_requests_reported_by_govams_users_id_fk" TO "maintenance_requests_reported_by_users_id_fk";
  END IF;
END $$;
