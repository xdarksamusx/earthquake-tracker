CREATE TABLE regions (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL UNIQUE
);

CREATE TABLE earthquakes (
  id TEXT PRIMARY KEY,
  region_id INTEGER REFERENCES regions(id),
  magnitude NUMERIC(3,1),
  place TEXT,
  latitude DOUBLE PRECISION NOT NULL,
  longitude DOUBLE PRECISION NOT NULL,
  depth_km DOUBLE PRECISION,
  occurred_at TIMESTAMPTZ NOT NULL,
  url TEXT
);
CREATE INDEX idx_earthquakes_occurred_at ON earthquakes (occurred_at DESC);
CREATE INDEX idx_earthquakes_magnitude ON earthquakes (magnitude);

CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE watchlist (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  region_id INTEGER NOT NULL REFERENCES regions(id) ON DELETE CASCADE,
  min_magnitude NUMERIC(3,1) NOT NULL DEFAULT 4.0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, region_id)
);