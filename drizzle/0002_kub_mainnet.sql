CREATE TABLE "foils" (
	"nonce" text PRIMARY KEY NOT NULL,
	"player_id" integer NOT NULL,
	"element_id" integer NOT NULL,
	"scope" text NOT NULL,
	"signer" text NOT NULL,
	"memo" text NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"signature" text,
	CONSTRAINT "foils_signature_unique" UNIQUE("signature")
);
--> statement-breakpoint
CREATE TABLE "orders" (
	"id" text PRIMARY KEY NOT NULL,
	"player_id" integer NOT NULL,
	"scope" text NOT NULL,
	"amount" text NOT NULL,
	"proof" text,
	CONSTRAINT "orders_proof_unique" UNIQUE("proof")
);
--> statement-breakpoint
ALTER TABLE "combine_reservations" DROP CONSTRAINT "valid_spend";--> statement-breakpoint
ALTER TABLE "mint_jobs" ADD COLUMN "scope" text;--> statement-breakpoint
ALTER TABLE "mint_jobs" ADD COLUMN "pending_nonce" integer;--> statement-breakpoint
ALTER TABLE "players" ADD COLUMN "paid_balance" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "players" ADD COLUMN "badge_id" integer;--> statement-breakpoint
ALTER TABLE "foils" ADD CONSTRAINT "foils_player_id_players_id_fk" FOREIGN KEY ("player_id") REFERENCES "public"."players"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "foils" ADD CONSTRAINT "foils_element_id_elements_id_fk" FOREIGN KEY ("element_id") REFERENCES "public"."elements"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "orders" ADD CONSTRAINT "orders_player_id_players_id_fk" FOREIGN KEY ("player_id") REFERENCES "public"."players"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "combine_reservations" ADD CONSTRAINT "valid_spend" CHECK (source in ('free','pack','paid') and status in ('pending','settled','refunded'));