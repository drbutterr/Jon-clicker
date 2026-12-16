CREATE TABLE rooms(code TEXT PRIMARY KEY, host_id TEXT NOT NULL, created_at INTEGER NOT NULL, expires_at INTEGER NOT NULL);
--> statement-breakpoint
CREATE TABLE peers(room TEXT NOT NULL, id TEXT NOT NULL, token TEXT NOT NULL, seen_at INTEGER NOT NULL, closed INTEGER NOT NULL DEFAULT 0, PRIMARY KEY(room,id));
--> statement-breakpoint
CREATE TABLE messages(seq INTEGER PRIMARY KEY AUTOINCREMENT, room TEXT NOT NULL, to_id TEXT NOT NULL, from_id TEXT NOT NULL, payload TEXT NOT NULL, created_at INTEGER NOT NULL);
--> statement-breakpoint
CREATE INDEX messages_delivery ON messages(room,to_id,seq);
--> statement-breakpoint
CREATE INDEX messages_expiry ON messages(created_at);
--> statement-breakpoint
CREATE INDEX messages_sender ON messages(room,from_id,created_at);
