CREATE TABLE "xp_ledger_entries" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "idempotency_key" VARCHAR(160) NOT NULL,
    "event_type" VARCHAR(120) NOT NULL,
    "delta" INTEGER NOT NULL,
    "metadata" JSONB NOT NULL DEFAULT '{}',
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "xp_ledger_entries_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "xp_ledger_entries_user_id_idempotency_key_key"
    ON "xp_ledger_entries"("user_id", "idempotency_key");
CREATE INDEX "xp_ledger_entries_user_id_created_at_id_idx"
    ON "xp_ledger_entries"("user_id", "created_at", "id");

ALTER TABLE "xp_ledger_entries"
    ADD CONSTRAINT "xp_ledger_entries_user_id_fkey"
    FOREIGN KEY ("user_id") REFERENCES "users"("id")
    ON DELETE RESTRICT ON UPDATE CASCADE;

-- Ledger rows are audit records: ordinary application/database roles cannot amend or erase them.
CREATE FUNCTION reject_xp_ledger_mutation() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
    RAISE EXCEPTION 'xp ledger entries are append-only';
END;
$$;

CREATE TRIGGER "xp_ledger_entries_append_only"
    BEFORE UPDATE OR DELETE ON "xp_ledger_entries"
    FOR EACH ROW EXECUTE FUNCTION reject_xp_ledger_mutation();
