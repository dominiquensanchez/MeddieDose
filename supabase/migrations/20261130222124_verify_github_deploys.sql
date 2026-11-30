-- A small, harmless change to confirm that Supabase applies migrations automatically
-- when they're merged into main. It only updates the description on one table.
comment on table public.dose_times is
  'Each person''s named times of day for taking meds (applied automatically from GitHub).';
