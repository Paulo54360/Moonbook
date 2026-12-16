-- Story 8.1 : invitations à usage unique, 7 jours. Seule l'empreinte du jeton est stockée.
CREATE TABLE invitations (
  id uuid PRIMARY KEY,
  book_id text NOT NULL REFERENCES books (id) ON DELETE CASCADE,
  token_hash bytea NOT NULL UNIQUE,
  role text NOT NULL CHECK (role IN ('reader', 'editor')),
  email text,
  created_by text NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL,
  used_at timestamptz,
  used_by text REFERENCES users (id) ON DELETE SET NULL
);
CREATE INDEX invitations_book ON invitations (book_id);

-- Story 8.6 : instantanés datés des chapitres partagés, avec l'auteur de la dernière modification.
CREATE TABLE document_versions (
  id bigserial PRIMARY KEY,
  name text NOT NULL,
  book_id text NOT NULL REFERENCES books (id) ON DELETE CASCADE,
  data bytea NOT NULL,
  author_id text REFERENCES users (id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX document_versions_name ON document_versions (name, created_at DESC);

ALTER TABLE users ADD COLUMN display_name text;
