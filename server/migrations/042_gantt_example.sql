-- The Gantt chart example (client/src/examples/catalog.js). Existing rows
-- are left alone, so re-running keeps admins' edits.
INSERT INTO landing_examples (slug, field, title, description, tags, builtin, card, hero, sort_order) VALUES
  ('gantt', 'Astronomy', 'Planning an observing project', 'A year of proposals, observing runs and analysis as a Gantt chart built a section at a time, then a three-year grant counted in months.', '["Gantt chart"]', TRUE, TRUE, FALSE, 12)
ON CONFLICT (slug) DO NOTHING;
