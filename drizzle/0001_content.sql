CREATE TABLE content_projects (
 id TEXT PRIMARY KEY,
 user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 title TEXT NOT NULL,
 source TEXT NOT NULL,
 tone TEXT NOT NULL,
 language TEXT NOT NULL,
 mode TEXT NOT NULL CHECK(mode IN ('demo','ai')),
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
--> statement-breakpoint
CREATE TABLE content_pieces (
 id TEXT PRIMARY KEY,
 project_id TEXT NOT NULL REFERENCES content_projects(id) ON DELETE CASCADE,
 user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 format TEXT NOT NULL,
 title TEXT NOT NULL,
 body TEXT NOT NULL,
 status TEXT NOT NULL DEFAULT 'borrador' CHECK(status IN ('borrador','aprobado','programado','publicado')),
 scheduled_at TEXT,
 timezone TEXT NOT NULL DEFAULT 'America/Lima',
 revision INTEGER NOT NULL DEFAULT 1,
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
 updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
--> statement-breakpoint
CREATE INDEX content_pieces_owner ON content_pieces(user_id, created_at);
--> statement-breakpoint
CREATE TABLE piece_versions (
 id TEXT PRIMARY KEY,
 piece_id TEXT NOT NULL REFERENCES content_pieces(id) ON DELETE CASCADE,
 revision INTEGER NOT NULL,
 title TEXT NOT NULL,
 body TEXT NOT NULL,
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
 UNIQUE(piece_id, revision)
);
--> statement-breakpoint
CREATE TABLE generation_runs (
 id TEXT PRIMARY KEY,
 user_id TEXT NOT NULL,
 mode TEXT NOT NULL,
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
--> statement-breakpoint
CREATE INDEX generation_runs_owner_time ON generation_runs(user_id, created_at);
