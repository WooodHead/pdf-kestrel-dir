CREATE TABLE budget_presets (
  account_id TEXT NOT NULL,
  id TEXT NOT NULL,
  name TEXT NOT NULL CHECK (length(name) BETWEEN 1 AND 60),
  request_json TEXT NOT NULL CHECK (json_valid(request_json)),
  updated_at INTEGER NOT NULL DEFAULT (unixepoch()),
  PRIMARY KEY (account_id, id),
  UNIQUE (account_id, name)
);
CREATE INDEX presets_recent ON budget_presets(account_id, updated_at DESC);
