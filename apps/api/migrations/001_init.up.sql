CREATE TABLE users (
  id text PRIMARY KEY,
  email text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE books (
  id text PRIMARY KEY,
  owner_id text NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE book_members (
  book_id text NOT NULL REFERENCES books (id) ON DELETE CASCADE,
  user_id text NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  role text NOT NULL CHECK (role IN ('owner', 'editor', 'reader')),
  PRIMARY KEY (book_id, user_id)
);
CREATE INDEX book_members_user ON book_members (user_id);

CREATE SEQUENCE records_seq;

CREATE TABLE records (
  book_id text NOT NULL REFERENCES books (id) ON DELETE CASCADE,
  table_name text NOT NULL,
  id text NOT NULL,
  data jsonb NOT NULL DEFAULT '{}',
  clocks jsonb NOT NULL DEFAULT '{}',
  deleted boolean NOT NULL DEFAULT false,
  seq bigint NOT NULL DEFAULT nextval('records_seq'),
  PRIMARY KEY (book_id, table_name, id)
);
CREATE INDEX records_book_seq ON records (book_id, seq);

CREATE TABLE documents (
  name text PRIMARY KEY,
  book_id text NOT NULL REFERENCES books (id) ON DELETE CASCADE,
  data bytea NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX documents_book ON documents (book_id);

CREATE TABLE deletion_requests (
  user_id text PRIMARY KEY,
  requested_at timestamptz NOT NULL DEFAULT now(),
  identity_deleted boolean NOT NULL DEFAULT false
);
