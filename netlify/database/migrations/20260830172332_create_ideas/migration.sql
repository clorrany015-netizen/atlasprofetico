CREATE TABLE "ideas" (
	"id" text PRIMARY KEY,
	"idea" text NOT NULL,
	"character" text DEFAULT '' NOT NULL,
	"problem" text DEFAULT '' NOT NULL,
	"theme" text DEFAULT '' NOT NULL,
	"pillar" text DEFAULT '' NOT NULL,
	"promise" text DEFAULT '' NOT NULL,
	"hypothesis" text DEFAULT '' NOT NULL,
	"priority" text DEFAULT '' NOT NULL,
	"status" text DEFAULT 'NÃO TESTADO' NOT NULL,
	"position" integer NOT NULL
);
