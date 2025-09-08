ALTER TABLE "documents" ADD COLUMN "updated_at" timestamp;--> statement-breakpoint
ALTER TABLE "documents" ADD COLUMN "signers" jsonb DEFAULT '[]';