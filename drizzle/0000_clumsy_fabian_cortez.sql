CREATE TABLE "ai_usage" (
	"day" date PRIMARY KEY NOT NULL,
	"count" integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE "player_elements" (
	"player_id" integer NOT NULL,
	"element_id" integer NOT NULL,
	"earned_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "player_elements_player_id_element_id_pk" PRIMARY KEY("player_id","element_id")
);
--> statement-breakpoint
CREATE TABLE "daily_usage" (
	"player_id" integer NOT NULL,
	"day" date NOT NULL,
	"free_used" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "daily_usage_player_id_day_pk" PRIMARY KEY("player_id","day"),
	CONSTRAINT "free_ok" CHECK (free_used>=0)
);
--> statement-breakpoint
CREATE TABLE "global_ingredients" (
	"day" date PRIMARY KEY NOT NULL,
	"element_id" integer NOT NULL,
	"chosen_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE "elements" (
	"id" serial PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"name" text NOT NULL,
	"emoji" text NOT NULL,
	"depth" integer DEFAULT 0 NOT NULL,
	"is_start" boolean DEFAULT false NOT NULL,
	"discovered_by" integer,
	"discovered_at" timestamp with time zone,
	"discovery_recipe_id" integer,
	"discovery_day" date,
	"craft_count" integer DEFAULT 0 NOT NULL,
	"token_id" integer,
	"sound_recipe" jsonb,
	CONSTRAINT "elements_slug_unique" UNIQUE("slug"),
	CONSTRAINT "elements_token_id_unique" UNIQUE("token_id")
);
--> statement-breakpoint
CREATE TABLE "mint_usage" (
	"day" date PRIMARY KEY NOT NULL,
	"reserved_wei" numeric NOT NULL
);
--> statement-breakpoint
CREATE TABLE "mint_jobs" (
	"element_id" integer PRIMARY KEY NOT NULL,
	"to_wallet" text NOT NULL,
	"status" text DEFAULT 'queued' NOT NULL,
	"attempts" integer DEFAULT 0 NOT NULL,
	"last_error" text,
	"raw_tx" text,
	"tx_hash" text,
	"token_id" integer,
	"sent_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now(),
	"reserved_fee_wei" numeric,
	"budget_day" date,
	CONSTRAINT "mint_status" CHECK (status in ('queued','sent','done','failed'))
);
--> statement-breakpoint
CREATE TABLE "locks" (
	"name" text PRIMARY KEY NOT NULL,
	"lease_until" timestamp with time zone NOT NULL,
	"owner" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "auth_nonces" (
	"nonce" text PRIMARY KEY NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"used_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "players" (
	"id" serial PRIMARY KEY NOT NULL,
	"wallet" text NOT NULL,
	"handle" text NOT NULL,
	"pack_balance" integer DEFAULT 0 NOT NULL,
	"rate_second" bigint,
	"rate_count" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "players_wallet_unique" UNIQUE("wallet"),
	CONSTRAINT "pack_balance_ok" CHECK ("players"."pack_balance">=0)
);
--> statement-breakpoint
CREATE TABLE "recipes" (
	"id" serial PRIMARY KEY NOT NULL,
	"a_id" integer NOT NULL,
	"b_id" integer NOT NULL,
	"result_id" integer NOT NULL,
	CONSTRAINT "recipes_a_id_b_id_unique" UNIQUE("a_id","b_id"),
	CONSTRAINT "ordered" CHECK ("recipes"."a_id"<="recipes"."b_id")
);
--> statement-breakpoint
CREATE TABLE "combine_reservations" (
	"id" text PRIMARY KEY NOT NULL,
	"player_id" integer NOT NULL,
	"source" text NOT NULL,
	"day" date NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL,
	CONSTRAINT "valid_spend" CHECK (source in ('free','pack') and status in ('pending','settled','refunded'))
);
--> statement-breakpoint
CREATE TABLE "player_recipes" (
	"player_id" integer NOT NULL,
	"recipe_id" integer NOT NULL,
	CONSTRAINT "player_recipes_player_id_recipe_id_pk" PRIMARY KEY("player_id","recipe_id")
);
--> statement-breakpoint
CREATE TABLE "pack_splits" (
	"player_id" integer NOT NULL,
	"recipe_id" integer NOT NULL,
	"payer_wallet" text NOT NULL,
	"day" date NOT NULL,
	"borrowed_a" boolean DEFAULT false NOT NULL,
	"borrowed_b" boolean DEFAULT false NOT NULL,
	"snapshot_block" bigint,
	"team_satang" integer NOT NULL,
	"a_wallet" text,
	"b_wallet" text,
	"result_wallet" text,
	"a_satang" integer DEFAULT 0 NOT NULL,
	"b_satang" integer DEFAULT 0 NOT NULL,
	"result_satang" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "pack_splits_player_id_recipe_id_pk" PRIMARY KEY("player_id","recipe_id"),
	CONSTRAINT "conserve" CHECK (least(team_satang,a_satang,b_satang,result_satang)>=0 and team_satang+a_satang+b_satang+result_satang=20)
);
--> statement-breakpoint
ALTER TABLE "player_elements" ADD CONSTRAINT "player_elements_player_id_players_id_fk" FOREIGN KEY ("player_id") REFERENCES "public"."players"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "player_elements" ADD CONSTRAINT "player_elements_element_id_elements_id_fk" FOREIGN KEY ("element_id") REFERENCES "public"."elements"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "daily_usage" ADD CONSTRAINT "daily_usage_player_id_players_id_fk" FOREIGN KEY ("player_id") REFERENCES "public"."players"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "global_ingredients" ADD CONSTRAINT "global_ingredients_element_id_elements_id_fk" FOREIGN KEY ("element_id") REFERENCES "public"."elements"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "elements" ADD CONSTRAINT "elements_discovered_by_players_id_fk" FOREIGN KEY ("discovered_by") REFERENCES "public"."players"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "elements" ADD CONSTRAINT "elements_discovery_recipe_id_recipes_id_fk" FOREIGN KEY ("discovery_recipe_id") REFERENCES "public"."recipes"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "mint_jobs" ADD CONSTRAINT "mint_jobs_element_id_elements_id_fk" FOREIGN KEY ("element_id") REFERENCES "public"."elements"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "recipes" ADD CONSTRAINT "recipes_a_id_elements_id_fk" FOREIGN KEY ("a_id") REFERENCES "public"."elements"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "recipes" ADD CONSTRAINT "recipes_b_id_elements_id_fk" FOREIGN KEY ("b_id") REFERENCES "public"."elements"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "recipes" ADD CONSTRAINT "recipes_result_id_elements_id_fk" FOREIGN KEY ("result_id") REFERENCES "public"."elements"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "combine_reservations" ADD CONSTRAINT "combine_reservations_player_id_players_id_fk" FOREIGN KEY ("player_id") REFERENCES "public"."players"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "player_recipes" ADD CONSTRAINT "player_recipes_player_id_players_id_fk" FOREIGN KEY ("player_id") REFERENCES "public"."players"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "player_recipes" ADD CONSTRAINT "player_recipes_recipe_id_recipes_id_fk" FOREIGN KEY ("recipe_id") REFERENCES "public"."recipes"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "pack_splits" ADD CONSTRAINT "pack_splits_player_id_players_id_fk" FOREIGN KEY ("player_id") REFERENCES "public"."players"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "pack_splits" ADD CONSTRAINT "pack_splits_recipe_id_recipes_id_fk" FOREIGN KEY ("recipe_id") REFERENCES "public"."recipes"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "wins" ON "elements" USING btree ("discovery_day","discovered_at");--> statement-breakpoint
CREATE INDEX "latest" ON "elements" USING btree ("discovered_at");--> statement-breakpoint
CREATE INDEX "pending" ON "combine_reservations" USING btree ("player_id","expires_at") WHERE status='pending';