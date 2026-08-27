-- Hotel Web App schema. Idempotent: safe to run repeatedly.

CREATE TABLE IF NOT EXISTS rooms (
  id          SERIAL PRIMARY KEY,
  name        TEXT NOT NULL UNIQUE,
  capacity    INTEGER NOT NULL CHECK (capacity BETWEEN 1 AND 2),
  description TEXT NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS admin_users (
  id            SERIAL PRIMARY KEY,
  email         TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL
);

-- A booking covers [check_in, check_out) - check_out is the departure day and is
-- NOT itself an occupied night. guests is 1 or 2, must fit the room capacity.
CREATE TABLE IF NOT EXISTS bookings (
  id            SERIAL PRIMARY KEY,
  reference     TEXT NOT NULL UNIQUE,
  room_id       INTEGER NOT NULL REFERENCES rooms(id),
  guest_name    TEXT NOT NULL,
  guest_email   TEXT NOT NULL,
  check_in      DATE NOT NULL,
  check_out     DATE NOT NULL,
  guests        INTEGER NOT NULL CHECK (guests BETWEEN 1 AND 2),
  status        TEXT NOT NULL DEFAULT 'confirmed' CHECK (status IN ('confirmed', 'cancelled')),
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT valid_range CHECK (check_out > check_in)
);

-- Prevent double-booking a room for overlapping nights (confirmed bookings only).
CREATE EXTENSION IF NOT EXISTS btree_gist;
ALTER TABLE bookings DROP CONSTRAINT IF EXISTS no_overlap;
ALTER TABLE bookings ADD CONSTRAINT no_overlap
  EXCLUDE USING gist (
    room_id WITH =,
    daterange(check_in, check_out, '[)') WITH &&
  ) WHERE (status = 'confirmed');

CREATE INDEX IF NOT EXISTS bookings_room_dates_idx ON bookings (room_id, check_in, check_out);

-- One dinner opt-in row per booking per night. Presence of a row => having dinner.
CREATE TABLE IF NOT EXISTS booking_dinners (
  booking_id  INTEGER NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
  dinner_date DATE NOT NULL,
  PRIMARY KEY (booking_id, dinner_date)
);

CREATE INDEX IF NOT EXISTS booking_dinners_date_idx ON booking_dinners (dinner_date);

-- Exactly one review per booking, only after the stay is over.
CREATE TABLE IF NOT EXISTS reviews (
  id          SERIAL PRIMARY KEY,
  booking_id  INTEGER NOT NULL UNIQUE REFERENCES bookings(id) ON DELETE CASCADE,
  rating      INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment     TEXT NOT NULL DEFAULT '',
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
