-- Optional starter content. Run after schema.sql. Edit everything later in the dashboard.
-- Replace the pharmacy name below (or change it later under Pharmacy details).
update public.site_settings set
  pharmacy_name = 'My Pharmacy',
  tagline = 'Your trusted neighbourhood pharmacy',
  phone = '+254 700 000 000',
  whatsapp = '254700000000',
  email = 'hello@example.co.ke',
  address = 'Ground Floor, Example Plaza, Moi Avenue, Nairobi',
  maps_url = 'https://maps.google.com/?q=Moi+Avenue+Nairobi',
  maps_embed_query = 'Moi Avenue, Nairobi',
  opening_hours = '[
    {"days":"Monday – Friday","hours":"8:00 am – 9:00 pm"},
    {"days":"Saturday","hours":"8:00 am – 8:00 pm"},
    {"days":"Sunday & public holidays","hours":"10:00 am – 6:00 pm"}
  ]'::jsonb
where id = 1;

insert into public.categories (name, slug, description, icon, sort_order) values
  ('Pain & Fever', 'pain-fever', 'Everyday relief for headaches, aches and temperature.', 'thermometer', 1),
  ('Cough, Cold & Flu', 'cough-cold-flu', 'Syrups, lozenges and decongestants for seasonal symptoms.', 'wind', 2),
  ('Vitamins & Supplements', 'vitamins-supplements', 'Multivitamins, minerals and nutritional support.', 'sparkles', 3),
  ('Mother & Baby', 'mother-baby', 'Gentle care for mums, babies and toddlers.', 'baby', 4),
  ('Skin & Personal Care', 'skin-personal-care', 'Dermatologist-trusted skincare, sun care and hygiene.', 'droplets', 5),
  ('First Aid', 'first-aid', 'Plasters, dressings, antiseptics and home first-aid kits.', 'cross', 6),
  ('Medical Devices', 'medical-devices', 'Thermometers, blood pressure monitors and glucometers.', 'heart-pulse', 7),
  ('Prescription Medicines', 'prescription-medicines', 'Dispensed only against a valid prescription after pharmacist review.', 'stethoscope', 8)
on conflict (slug) do nothing;

insert into public.products (name, slug, category_id, brand, short_description, description, price, show_price, availability, prescription, specifications, is_featured)
select v.name, v.slug, c.id, v.brand, v.short_description, v.description, v.price, v.show_price,
       v.availability::availability_status, v.prescription::prescription_class, v.specs::jsonb, v.featured
from (values
  ('Paracetamol 500mg Tablets', 'paracetamol-500mg-tablets', 'pain-fever', 'Generic', 'Pack of 100 film-coated tablets.', 'A commonly used analgesic. Always read the label and follow the dosage directions, or ask our pharmacist for advice.', 250.00, true, 'in_stock', 'otc', '[{"label":"Strength","value":"500 mg"},{"label":"Pack size","value":"100 tablets"},{"label":"Form","value":"Tablet"}]', true),
  ('Vitamin C 1000mg Effervescent', 'vitamin-c-1000mg-effervescent', 'vitamins-supplements', 'Redoxon', 'Orange-flavoured effervescent tablets, tube of 10.', 'Dietary supplement. Food supplements should not replace a varied, balanced diet.', 690.00, true, 'in_stock', 'otc', '[{"label":"Strength","value":"1000 mg"},{"label":"Pack size","value":"10 tablets"},{"label":"Flavour","value":"Orange"}]', true),
  ('Digital Blood Pressure Monitor', 'digital-blood-pressure-monitor', 'medical-devices', 'Omron', 'Upper-arm automatic monitor with memory.', 'Clinically validated automatic upper-arm blood pressure monitor. Ask our team for a demonstration in store.', 6500.00, true, 'low_stock', 'otc', '[{"label":"Cuff size","value":"22–32 cm"},{"label":"Memory","value":"60 readings"},{"label":"Power","value":"4 × AA batteries"}]', true),
  ('Gentle Baby Lotion 400ml', 'gentle-baby-lotion-400ml', 'mother-baby', 'Johnson''s', 'Mild, fragrance-balanced lotion for delicate skin.', 'Moisturising lotion suitable for daily use on babies'' skin.', 820.00, true, 'in_stock', 'otc', '[{"label":"Volume","value":"400 ml"}]', false),
  ('SPF 50 Sunscreen Fluid', 'spf-50-sunscreen-fluid', 'skin-personal-care', 'La Roche-Posay', 'Very high protection, lightweight fluid.', 'Broad-spectrum UVA/UVB sun protection for face. Reapply as directed on the pack.', null, false, 'on_request', 'otc', '[{"label":"Volume","value":"50 ml"},{"label":"SPF","value":"50+"}]', true),
  ('Amoxicillin 500mg Capsules', 'amoxicillin-500mg-capsules', 'prescription-medicines', 'Generic', 'Prescription-only antibiotic.', 'Prescription-only medicine. Dispensed only on presentation of a valid prescription and after review by our registered pharmacist.', null, false, 'in_stock', 'prescription_only', '[{"label":"Strength","value":"500 mg"},{"label":"Form","value":"Capsule"}]', false)
) as v(name, slug, cat, brand, short_description, description, price, show_price, availability, prescription, specs, featured)
join public.categories c on c.slug = v.cat
on conflict (slug) do nothing;
