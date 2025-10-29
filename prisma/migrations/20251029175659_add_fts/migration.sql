-- Enable trigram extension (needed for fast text search). Safe to run repeatedly.
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- FTS index over title/description/notes/place.
CREATE INDEX IF NOT EXISTS task_fts_idx ON "Task"
USING GIN (
  to_tsvector('simple',
    coalesce("title",'') || ' ' ||
    coalesce("description",'') || ' ' ||
    coalesce("notes",'') || ' ' ||
    coalesce("place",'')
  )
);