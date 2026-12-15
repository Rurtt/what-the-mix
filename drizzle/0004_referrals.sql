CREATE TABLE "referral_days" (
	"player_id" integer NOT NULL,
	"day" date NOT NULL,
	"credited" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "referral_days_player_id_day_pk" PRIMARY KEY("player_id","day")
);
--> statement-breakpoint
ALTER TABLE "combine_reservations" DROP CONSTRAINT "valid_spend";--> statement-breakpoint
ALTER TABLE "players" ADD COLUMN "invite_code" uuid DEFAULT gen_random_uuid() NOT NULL;--> statement-breakpoint
ALTER TABLE "players" ADD COLUMN "invited_by" integer;--> statement-breakpoint
ALTER TABLE "players" ADD COLUMN "invite_processed" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "players" ADD COLUMN "bonus_balance" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "referral_days" ADD CONSTRAINT "referral_days_player_id_players_id_fk" FOREIGN KEY ("player_id") REFERENCES "public"."players"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "players" ADD CONSTRAINT "players_invited_by_players_id_fk" FOREIGN KEY ("invited_by") REFERENCES "public"."players"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "players" ADD CONSTRAINT "players_invite_code_unique" UNIQUE("invite_code");--> statement-breakpoint
ALTER TABLE "players" ADD CONSTRAINT "no_self_invite" CHECK (invited_by is null or invited_by<>id);--> statement-breakpoint
ALTER TABLE "players" ADD CONSTRAINT "bonus_balance_ok" CHECK (bonus_balance>=0);--> statement-breakpoint
ALTER TABLE "combine_reservations" ADD CONSTRAINT "valid_spend" CHECK (source in ('free','pack','paid','bonus') and status in ('pending','settled','refunded'));