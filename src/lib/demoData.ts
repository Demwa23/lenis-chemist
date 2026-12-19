// Sample content shown only when the site is not yet connected to Supabase,
// so the design can be previewed. It is never mixed with live data.
import { brand } from './brand'
import type { Category, Product, SiteSettings } from './types'

export const demoSettings: SiteSettings = {
  pharmacy_name: brand.name,
  tagline: brand.tagline,
  phone: '+254 700 000 000',
  whatsapp: '254700000000',
  email: 'hello@example.co.ke',
  address: 'Ground Floor, Example Plaza, Moi Avenue, Nairobi',
  maps_url: 'https://maps.google.com/?q=Moi+Avenue+Nairobi',
  maps_embed_query: 'Moi Avenue, Nairobi',
  opening_hours: [
    { days: 'Monday – Friday', hours: '8:00 am – 9:00 pm' },
    { days: 'Saturday', hours: '8:00 am – 8:00 pm' },
    { days: 'Sunday & public holidays', hours: '10:00 am – 6:00 pm' },
  ],
  ppb_licence: null,
  brand_color: null,
}

const cat = (id: string, name: string, slug: string, description: string, icon: string, sort_order: number): Category => ({
  id, name, slug, description, icon, sort_order, is_active: true,
})

export const demoCategories: Category[] = [
  cat('c1', 'Pain & Fever', 'pain-fever', 'Everyday relief for headaches, aches and temperature.', 'thermometer', 1),
  cat('c2', 'Cough, Cold & Flu', 'cough-cold-flu', 'Syrups, lozenges and decongestants for seasonal symptoms.', 'wind', 2),
  cat('c3', 'Vitamins & Supplements', 'vitamins-supplements', 'Multivitamins, minerals and nutritional support.', 'sparkles', 3),
  cat('c4', 'Mother & Baby', 'mother-baby', 'Gentle care for mums, babies and toddlers.', 'baby', 4),
  cat('c5', 'Skin & Personal Care', 'skin-personal-care', 'Dermatologist-trusted skincare, sun care and hygiene.', 'droplets', 5),
  cat('c6', 'First Aid', 'first-aid', 'Plasters, dressings, antiseptics and home first-aid kits.', 'cross', 6),
  cat('c7', 'Medical Devices', 'medical-devices', 'Thermometers, blood pressure monitors and glucometers.', 'heart-pulse', 7),
  cat('c8', 'Prescription Medicines', 'prescription-medicines', 'Dispensed only against a valid prescription after pharmacist review.', 'stethoscope', 8),
]

let n = 0
function product(p: Partial<Product> & Pick<Product, 'name' | 'slug' | 'category_id'>): Product {
  n += 1
  const category = demoCategories.find((c) => c.id === p.category_id)
  return {
    id: `p${n}`,
    brand: null,
    short_description: null,
    description: null,
    price: null,
    show_price: false,
    availability: 'in_stock',
    prescription: 'otc',
    specifications: [],
    status: 'published',
    is_featured: false,
    created_at: new Date(2026, 10, 30 - n).toISOString(),
    updated_at: new Date(2026, 10, 30 - n).toISOString(),
    images: [],
    ...p,
    category: category ? { id: category.id, name: category.name, slug: category.slug } : null,
  }
}

export const demoProducts: Product[] = [
  product({ name: 'Paracetamol 500mg Tablets', slug: 'paracetamol-500mg-tablets', category_id: 'c1', brand: 'Generic', short_description: 'Pack of 100 film-coated tablets.', description: 'A commonly used analgesic. Always read the label and follow the dosage directions, or ask our pharmacist for advice.', price: 250, show_price: true, is_featured: true, specifications: [{ label: 'Strength', value: '500 mg' }, { label: 'Pack size', value: '100 tablets' }, { label: 'Form', value: 'Tablet' }] }),
  product({ name: 'Vitamin C 1000mg Effervescent', slug: 'vitamin-c-1000mg-effervescent', category_id: 'c3', brand: 'Redoxon', short_description: 'Orange-flavoured effervescent tablets, tube of 10.', description: 'Dietary supplement. Food supplements should not replace a varied, balanced diet.', price: 690, show_price: true, is_featured: true, specifications: [{ label: 'Strength', value: '1000 mg' }, { label: 'Pack size', value: '10 tablets' }] }),
  product({ name: 'Digital Blood Pressure Monitor', slug: 'digital-blood-pressure-monitor', category_id: 'c7', brand: 'Omron', short_description: 'Upper-arm automatic monitor with memory.', description: 'Clinically validated automatic upper-arm blood pressure monitor. Ask our team for a demonstration in store.', price: 6500, show_price: true, availability: 'low_stock', is_featured: true, specifications: [{ label: 'Cuff size', value: '22–32 cm' }, { label: 'Memory', value: '60 readings' }] }),
  product({ name: 'SPF 50 Sunscreen Fluid', slug: 'spf-50-sunscreen-fluid', category_id: 'c5', brand: 'La Roche-Posay', short_description: 'Very high protection, lightweight fluid.', description: 'Broad-spectrum UVA/UVB sun protection for face. Reapply as directed on the pack.', availability: 'on_request', is_featured: true, specifications: [{ label: 'Volume', value: '50 ml' }, { label: 'SPF', value: '50+' }] }),
  product({ name: 'Gentle Baby Lotion 400ml', slug: 'gentle-baby-lotion-400ml', category_id: 'c4', brand: "Johnson's", short_description: 'Mild lotion for delicate skin.', price: 820, show_price: true }),
  product({ name: 'Honey & Lemon Lozenges', slug: 'honey-lemon-lozenges', category_id: 'c2', brand: 'Strepsils', short_description: 'Soothing lozenges, pack of 24.', price: 450, show_price: true }),
  product({ name: 'Sterile Wound Dressings', slug: 'sterile-wound-dressings', category_id: 'c6', brand: 'Elastoplast', short_description: 'Assorted sizes, pack of 10.', price: 380, show_price: true, availability: 'out_of_stock' }),
  product({ name: 'Omega-3 Fish Oil 1000mg', slug: 'omega-3-fish-oil-1000mg', category_id: 'c3', brand: 'Seven Seas', short_description: '60 softgel capsules.', price: 1450, show_price: true }),
  product({ name: 'Amoxicillin 500mg Capsules', slug: 'amoxicillin-500mg-capsules', category_id: 'c8', brand: 'Generic', short_description: 'Prescription-only antibiotic.', description: 'Prescription-only medicine. Dispensed only on presentation of a valid prescription and after review by our registered pharmacist.', prescription: 'prescription_only', specifications: [{ label: 'Strength', value: '500 mg' }, { label: 'Form', value: 'Capsule' }] }),
  product({ name: 'Antihistamine Allergy Tablets', slug: 'antihistamine-allergy-tablets', category_id: 'c2', brand: 'Generic', short_description: 'Sold after a short chat with our pharmacist.', prescription: 'pharmacy_only', price: 320, show_price: true }),
]
