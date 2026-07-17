CREATE TABLE IF NOT EXISTS cooldown_vaults (
  chain_id bigint NOT NULL,
  factory_address text NOT NULL,
  owner_address text NOT NULL,
  vault_address text NOT NULL,
  discovered_block bigint,
  last_verified_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (chain_id, factory_address, owner_address),
  UNIQUE (chain_id, factory_address, vault_address)
);

CREATE TABLE IF NOT EXISTS cooldown_transactions (
  chain_id bigint NOT NULL,
  transaction_hash text NOT NULL,
  block_number bigint,
  block_hash text,
  status text NOT NULL CHECK (status IN ('pending', 'success', 'failed', 'replaced', 'reorged')),
  sender text,
  recipient text,
  nonce bigint,
  replacement_hash text,
  confirmation_count integer NOT NULL DEFAULT 0,
  confirmation_state text NOT NULL CHECK (confirmation_state IN ('pending', 'confirmed', 'final')),
  first_seen_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (chain_id, transaction_hash)
);

CREATE TABLE IF NOT EXISTS cooldown_chain_events (
  chain_id bigint NOT NULL,
  contract_address text NOT NULL,
  transaction_hash text NOT NULL,
  log_index integer NOT NULL,
  event_type text NOT NULL,
  block_number bigint,
  block_hash text,
  status text NOT NULL,
  sender text,
  recipient text,
  value_wei numeric(78, 0),
  token text NOT NULL DEFAULT 'native:MON',
  vault_address text,
  block_timestamp timestamptz,
  confirmation_count integer NOT NULL DEFAULT 0,
  confirmation_state text NOT NULL CHECK (confirmation_state IN ('pending', 'confirmed', 'final')),
  canonical boolean NOT NULL DEFAULT true,
  raw_event jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (chain_id, transaction_hash, log_index, event_type)
);

CREATE INDEX IF NOT EXISTS cooldown_chain_events_vault_idx
  ON cooldown_chain_events (chain_id, vault_address, block_number DESC);

CREATE TABLE IF NOT EXISTS cooldown_chain_sync_state (
  chain_id bigint NOT NULL,
  factory_address text NOT NULL,
  last_scanned_block bigint NOT NULL,
  last_scanned_hash text,
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (chain_id, factory_address)
);
