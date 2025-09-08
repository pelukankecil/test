CREATE TABLE "documents" (
	"id" serial PRIMARY KEY NOT NULL,
	"batch_id" varchar(256) NOT NULL,
	"title" varchar(256) NOT NULL,
	"filename" varchar(256) NOT NULL,
	"file_path" varchar(256) NOT NULL,
	"mime_type" varchar(100),
	"size_bytes" integer,
	"status" varchar(50) DEFAULT 'draft' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
