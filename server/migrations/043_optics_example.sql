-- The ray diagram example (client/src/examples/catalog.js). Existing rows
-- are left alone, so re-running keeps admins' edits.
INSERT INTO landing_examples (slug, field, title, description, tags, builtin, card, hero, sort_order) VALUES
  ('optics', 'Physics', 'Lenses, mirrors and light', 'Ray diagrams traced a ray at a time: a lens and a concave mirror finding their images, total internal reflection, and a prism splitting white light.', '["Ray diagram"]', TRUE, TRUE, FALSE, 13)
ON CONFLICT (slug) DO NOTHING;
