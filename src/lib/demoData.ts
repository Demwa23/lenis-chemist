import type { Department, Doctor, Faq, Job, Post, ScheduleBlock, Service, SiteSettings, Testimonial } from './types'

/**
 * Sample content shown while the site is not yet connected to Supabase,
 * and the same content that supabase/seed.sql loads into a new database.
 */

export const demoSettings: SiteSettings = {
  hospital_name: 'Hospital',
  tagline: 'Compassionate care, modern medicine',
  phone: '+254 700 000 000',
  emergency_phone: '+254 711 000 999',
  ambulance_phone: '+254 722 000 911',
  whatsapp: '+254 700 000 000',
  email: 'info@yourhospital.co.ke',
  address: 'Hospital Road, Nairobi, Kenya',
  maps_url: 'https://maps.google.com/?q=Nairobi',
  maps_embed_query: 'Nairobi, Kenya',
  opening_hours: [
    { label: 'Emergency & Casualty', hours: 'Open 24 hours, every day' },
    { label: 'Outpatient clinics', hours: 'Mon–Fri 7:30am–8:00pm · Sat 8:00am–4:00pm' },
    { label: 'Specialist clinics', hours: 'By appointment, Mon–Sat' },
    { label: 'Laboratory & Pharmacy', hours: 'Open 24 hours' },
  ],
  visiting_hours: [
    { label: 'Morning', hours: '6:30am – 7:30am' },
    { label: 'Lunch', hours: '12:30pm – 2:00pm' },
    { label: 'Evening', hours: '5:00pm – 7:30pm' },
    { label: 'ICU & Newborn Unit', hours: 'Parents and one named relative, by arrangement' },
  ],
  insurers: ['SHA', 'AAR', 'Jubilee', 'Britam', 'CIC', 'Madison', 'APA', 'Old Mutual', 'GA Insurance', 'Minet'],
  insurer_logos: {},
  stats: [
    { value: '24/7', label: 'Emergency care' },
    { value: '120+', label: 'Inpatient beds' },
    { value: '45', label: 'Specialist doctors' },
    { value: '18', label: 'Years serving the community' },
  ],
  about:
    'Our hospital began as a small community clinic and has grown into a full-service hospital with specialist clinics, a modern theatre suite, maternity and newborn care, and a 24-hour emergency department. Our doctors, nurses and clinical officers work as one team so every patient gets joined-up, respectful care.',
  mission: 'To provide safe, affordable and compassionate healthcare to every family we serve.',
  vision: 'A healthier community where quality care is close to home.',
  licence: 'KMPDC Reg. No. 00000 (placeholder)',
  slot_minutes: 30,
  booking_days_ahead: 30,
  booking_enabled: true,
  logo_path: null,
  logo_has_name: false,
  announcement: 'Free blood pressure and sugar screening every Saturday morning in December.',
}

const dep = (n: number) => `00000000-0000-4000-8000-0000000001${String(n).padStart(2, '0')}`
const doc = (n: number) => `00000000-0000-4000-8000-0000000002${String(n).padStart(2, '0')}`

function d(
  n: number, name: string, slug: string, icon: string, summary: string, description: string, services: string[], location: string,
): Department {
  return { id: dep(n), name, slug, icon, summary, description, services, location, phone: null, sort_order: n, is_active: true }
}

export const demoDepartments: Department[] = [
  d(1, 'Emergency & Trauma', 'emergency', 'siren', 'Round-the-clock emergency care, resuscitation and ambulance services.',
    'Our emergency department is open 24 hours a day, 365 days a year. Patients are triaged on arrival so the most urgent cases are seen first. The unit has resuscitation bays, a minor procedures room and direct access to theatre, imaging and the laboratory.',
    ['24-hour casualty', 'Resuscitation & stabilisation', 'Ambulance & referrals', 'Minor injuries & suturing', 'Poisoning & burns care'], 'Ground floor, Block A'),
  d(2, 'General Outpatient', 'outpatient', 'stethoscope', 'Same-day consultations for everyday illnesses and check-ups.',
    'Walk in or book ahead to see a general practitioner or clinical officer. We treat common illnesses, manage long-term conditions like diabetes and hypertension, and refer you to the right specialist when needed.',
    ['GP consultations', 'Chronic disease clinic', 'Medical check-ups', 'Vaccinations', 'Travel health'], 'Ground floor, Block B'),
  d(3, 'Maternity & Obstetrics', 'maternity', 'baby', 'Antenatal care, safe delivery and postnatal support for mothers.',
    'From your first antenatal visit to the weeks after birth, our midwives and obstetricians are with you. We offer normal and caesarean deliveries, a high-dependency labour unit and a newborn unit next door.',
    ['Antenatal clinic', 'Normal & caesarean delivery', 'Ultrasound scans', 'Postnatal & family planning', 'Newborn unit'], 'First floor, Block C'),
  d(4, 'Paediatrics', 'paediatrics', 'smile', 'Specialist care for babies, children and teenagers.',
    'A child-friendly clinic and ward run by paediatricians and children’s nurses. We look after sick children, check growth and development, and run immunisation clinics.',
    ['Children’s clinic', 'Immunisation', 'Growth & nutrition', 'Paediatric ward', 'Neonatal care'], 'First floor, Block B'),
  d(5, 'Surgery', 'surgery', 'scissors', 'General and specialist surgery in modern, fully equipped theatres.',
    'Our surgical team carries out planned and emergency operations, including keyhole (laparoscopic) surgery, with anaesthetists and recovery nurses on hand around the clock.',
    ['General surgery', 'Laparoscopic surgery', 'Day-case procedures', 'Hernia & gallbladder', 'Wound care'], 'Second floor, Theatre Block'),
  d(6, 'Cardiology', 'cardiology', 'heart-pulse', 'Heart checks, ECG, echo and long-term heart care.',
    'Our cardiologists diagnose and manage heart disease, high blood pressure and heart rhythm problems, with ECG, echocardiography and 24-hour monitoring on site.',
    ['Heart consultations', 'ECG & echocardiogram', 'Holter monitoring', 'Hypertension clinic', 'Cardiac rehabilitation'], 'Second floor, Block B'),
  d(7, 'Orthopaedics', 'orthopaedics', 'bone', 'Bones, joints, fractures and sports injuries.',
    'Treatment for fractures, back and joint pain, arthritis and sports injuries, with physiotherapy to get you moving again.',
    ['Fracture clinic', 'Joint pain & arthritis', 'Sports injuries', 'Physiotherapy', 'Orthopaedic surgery'], 'Ground floor, Block C'),
  d(8, 'Dental', 'dental', 'smile-plus', 'Check-ups, fillings, extractions and cosmetic dentistry.',
    'Gentle dental care for the whole family, from routine cleaning to root canals, braces referrals and whitening.',
    ['Check-ups & cleaning', 'Fillings & extractions', 'Root canal treatment', 'Crowns & dentures', 'Teeth whitening'], 'First floor, Block A'),
  d(9, 'Eye Clinic', 'eye-clinic', 'eye', 'Eye tests, glasses, and treatment for eye conditions.',
    'Our optometrists and ophthalmologist test your vision, prescribe glasses and treat cataracts, glaucoma and eye infections.',
    ['Eye tests', 'Glasses & contact lenses', 'Cataract assessment', 'Glaucoma clinic', 'Diabetic eye checks'], 'First floor, Block A'),
  d(10, 'Laboratory', 'laboratory', 'flask-conical', 'Accurate tests with fast results, open 24 hours.',
    'A fully equipped laboratory running blood, urine and stool tests, hormone and cancer markers, with most results ready the same day.',
    ['Full blood count', 'Malaria & typhoid', 'Blood sugar & HbA1c', 'Liver & kidney function', 'Hormone tests'], 'Ground floor, Block B'),
  d(11, 'Radiology & Imaging', 'radiology', 'scan', 'X-ray, ultrasound and CT scans with expert reporting.',
    'Digital X-ray, ultrasound and CT imaging, reported by a radiologist, with images shared directly with your doctor.',
    ['Digital X-ray', 'Ultrasound', 'CT scan', 'Mammography', 'Doppler studies'], 'Ground floor, Block C'),
  d(12, 'Pharmacy', 'pharmacy', 'pill', 'A 24-hour in-house pharmacy with qualified pharmacists.',
    'Collect your prescription before you leave. Our pharmacists explain how to take your medicines and can answer any questions.',
    ['Prescription dispensing', 'Medication counselling', 'Chronic medication refills', 'Over-the-counter medicines'], 'Ground floor, Block A'),
]

const weekdays = (start: string, end: string, days = [1, 2, 3, 4, 5]): ScheduleBlock[] => days.map((day) => ({ day, start, end }))

function doctor(n: number, name: string, slug: string, title: string, depN: number, qualifications: string, bio: string, years: number, fee: number, schedule: ScheduleBlock[], featured = false, languages = ['English', 'Swahili']): Doctor {
  const department = demoDepartments[depN - 1]
  return {
    id: doc(n), name, slug, title, department_id: department.id, qualifications, bio, languages, years_experience: years,
    consultation_fee: fee, photo_path: null, schedule, accepts_bookings: true, is_featured: featured, is_active: true, sort_order: n,
    department: { id: department.id, name: department.name, slug: department.slug },
  }
}

export const demoDoctors: Doctor[] = [
  doctor(1, 'Dr. Amina Wanjiru', 'amina-wanjiru', 'Consultant Obstetrician & Gynaecologist', 3, 'MBChB (UoN), MMed Obs/Gyn',
    'Dr. Wanjiru leads our maternity unit. She has a special interest in high-risk pregnancies and has helped thousands of families welcome their babies safely.',
    14, 3000, weekdays('09:00', '13:00', [1, 3, 5]), true),
  doctor(2, 'Dr. Brian Otieno', 'brian-otieno', 'Consultant Cardiologist', 6, 'MBChB, MMed Internal Medicine, Fellowship in Cardiology',
    'Dr. Otieno manages heart disease and high blood pressure and runs our echocardiography service.',
    12, 3500, weekdays('10:00', '15:00', [2, 4]), true, ['English', 'Swahili', 'Dholuo']),
  doctor(3, 'Dr. Grace Muthoni', 'grace-muthoni', 'Consultant Paediatrician', 4, 'MBChB, MMed Paediatrics & Child Health',
    'Dr. Muthoni cares for children from birth to adolescence, with a special interest in childhood asthma and nutrition.',
    10, 2500, [...weekdays('08:30', '12:30', [1, 2, 3, 4, 5]), { day: 6, start: '09:00', end: '12:00' }], true, ['English', 'Swahili', 'Kikuyu']),
  doctor(4, 'Dr. Hassan Abdi', 'hassan-abdi', 'Consultant General Surgeon', 5, 'MBChB, MMed Surgery, FCS (ECSA)',
    'Dr. Abdi performs general and laparoscopic surgery, including hernia, gallbladder and appendix operations.',
    16, 3500, weekdays('14:00', '17:00', [1, 3]), true, ['English', 'Swahili', 'Somali']),
  doctor(5, 'Dr. Faith Chebet', 'faith-chebet', 'General Practitioner', 2, 'MBChB (Moi University)',
    'Dr. Chebet sees adults and children in our outpatient clinic and runs the diabetes and hypertension clinic.',
    7, 1500, [...weekdays('08:00', '16:00'), { day: 6, start: '08:00', end: '13:00' }], false, ['English', 'Swahili', 'Kalenjin']),
  doctor(6, 'Dr. Peter Kamau', 'peter-kamau', 'Consultant Orthopaedic Surgeon', 7, 'MBChB, MMed Orthopaedic Surgery',
    'Dr. Kamau treats fractures, joint problems and sports injuries, and performs joint replacement surgery.',
    15, 3500, weekdays('09:00', '13:00', [2, 4, 5])),
  doctor(7, 'Dr. Lucy Njeri', 'lucy-njeri', 'Dental Surgeon', 8, 'BDS (UoN)',
    'Dr. Njeri provides gentle family dentistry, from check-ups and fillings to root canals and whitening.',
    8, 2000, [...weekdays('09:00', '17:00'), { day: 6, start: '09:00', end: '13:00' }]),
  doctor(8, 'Dr. Samuel Mwangi', 'samuel-mwangi', 'Consultant Ophthalmologist', 9, 'MBChB, MMed Ophthalmology',
    'Dr. Mwangi diagnoses and treats eye conditions including cataracts, glaucoma and diabetic eye disease.',
    11, 3000, weekdays('09:00', '14:00', [1, 3, 5])),
]

let sid = 0
const s = (name: string, category: string, depN: number | null, price: number | null, description: string | null = null, price_note: string | null = null): Service => ({
  id: `00000000-0000-4000-8000-0000000003${String(++sid).padStart(2, '0')}`, name, category,
  department_id: depN ? demoDepartments[depN - 1].id : null, description, price, price_note, sort_order: sid, is_active: true,
})

export const demoServices: Service[] = [
  s('GP consultation', 'Consultations', 2, 1500),
  s('Specialist consultation', 'Consultations', null, 3000, null, 'From'),
  s('Emergency consultation', 'Consultations', 1, 2500),
  s('Full blood count (FBC)', 'Laboratory', 10, 800),
  s('Malaria test (BS for MPS)', 'Laboratory', 10, 400),
  s('Blood sugar (random)', 'Laboratory', 10, 300),
  s('HbA1c', 'Laboratory', 10, 2000),
  s('Lipid profile', 'Laboratory', 10, 2500),
  s('Chest X-ray', 'Imaging', 11, 2500),
  s('Obstetric ultrasound', 'Imaging', 11, 3000),
  s('CT scan (head)', 'Imaging', 11, 12000, null, 'From'),
  s('ECG', 'Heart', 6, 2000),
  s('Echocardiogram', 'Heart', 6, 7500),
  s('Normal delivery package', 'Maternity', 3, 45000, 'Includes 2 nights’ stay, delivery and newborn checks.', 'Package'),
  s('Caesarean section package', 'Maternity', 3, 150000, 'Includes theatre, 3 nights’ stay and newborn checks.', 'Package'),
  s('Antenatal profile', 'Maternity', 3, 4500),
  s('Dental check-up & cleaning', 'Dental', 8, 3000),
  s('Tooth extraction', 'Dental', 8, 2500, null, 'From'),
  s('Eye test', 'Eye clinic', 9, 1500),
  s('Executive medical check-up', 'Wellness packages', 2, 18000, 'Consultation, full blood work, ECG, chest X-ray and eye test.', 'Package'),
  s('Child immunisation (KEPI)', 'Wellness packages', 4, 0, 'Government schedule vaccines are free.', 'Free'),
]

export const demoPosts: Post[] = [
  {
    id: '00000000-0000-4000-8000-000000000401', title: 'New cardiac monitoring unit now open', slug: 'new-cardiac-unit',
    category: 'Hospital news', published_at: '2026-12-10', is_published: true, cover_path: null,
    excerpt: 'Patients can now get 24-hour heart monitoring and same-day echocardiograms without leaving town.',
    body: 'We are proud to open our new cardiac monitoring unit on the second floor of Block B.\n\nThe unit has four monitored beds, a dedicated echocardiography room and a 24-hour Holter monitoring service. Patients referred by any doctor can book directly through our Cardiology department.\n\nAsk at reception or book online to see our cardiologist.',
  },
  {
    id: '00000000-0000-4000-8000-000000000402', title: 'Five signs you should see a doctor about your blood pressure', slug: 'blood-pressure-signs',
    category: 'Health tips', published_at: '2026-11-28', is_published: true, cover_path: null,
    excerpt: 'High blood pressure often has no symptoms. Here is when to get checked.',
    body: 'High blood pressure is called the “silent killer” because many people feel completely well.\n\n## When to get checked\n- You are over 40\n- High blood pressure runs in your family\n- You have diabetes or kidney disease\n- You get frequent headaches, dizziness or nosebleeds\n- You are pregnant\n\nA check takes two minutes. Visit our outpatient clinic or join our free Saturday screening.',
  },
  {
    id: '00000000-0000-4000-8000-000000000403', title: 'Free medical camp this December', slug: 'december-medical-camp',
    category: 'Events', published_at: '2026-11-15', is_published: true, cover_path: null,
    excerpt: 'Free screening for blood pressure, diabetes, eyesight and dental health every Saturday in December.',
    body: 'Every Saturday in December, from 8am to 1pm, our team will run free screening at the hospital grounds.\n\nNo appointment is needed. Bring your ID or your child’s clinic card.',
  },
]

export const demoJobs: Job[] = [
  {
    id: '00000000-0000-4000-8000-000000000501', title: 'Registered Nurse (KRCHN)', department: 'Nursing', employment_type: 'Full-time',
    location: 'Nairobi', closes_on: '2027-01-31', apply_email: 'careers@yourhospital.co.ke', is_open: true,
    description: 'Join our ward team providing high-quality nursing care on rotating shifts.',
    requirements: 'Diploma or degree in nursing\nValid NCK licence\nAt least 2 years’ ward experience\nBLS certification',
  },
  {
    id: '00000000-0000-4000-8000-000000000502', title: 'Laboratory Technologist', department: 'Laboratory', employment_type: 'Full-time',
    location: 'Nairobi', closes_on: '2027-01-15', apply_email: 'careers@yourhospital.co.ke', is_open: true,
    description: 'Perform and report a wide range of tests in our 24-hour laboratory.',
    requirements: 'Diploma or degree in Medical Laboratory Sciences\nRegistered with KMLTTB\nWillingness to work night shifts',
  },
]

let fid = 0
const f = (topic: string, question: string, answer: string): Faq => ({ id: `00000000-0000-4000-8000-0000000006${String(++fid).padStart(2, '0')}`, topic, question, answer, sort_order: fid, is_active: true })
export const demoFaqs: Faq[] = [
  f('Appointments', 'Do I need an appointment?', 'No appointment is needed for emergencies or the general outpatient clinic. Specialist clinics are by appointment, which you can book online or by phone.'),
  f('Appointments', 'How do I cancel or check my appointment?', 'Use “Check my appointment” with your booking reference and phone number, or call reception.'),
  f('Payments', 'Which insurance covers do you accept?', 'We accept SHA and most major private insurers. See the list on our Patients page, and bring your card and ID on every visit.'),
  f('Payments', 'Can I pay with M-Pesa?', 'Yes. We accept M-Pesa, cards, cash and insurance.'),
  f('Visiting', 'What should I bring for admission?', 'Your ID, insurance card, any current medicines, and personal items such as toiletries and a change of clothes.'),
  f('Visiting', 'Can children visit the wards?', 'Children under 12 may visit the general wards with an adult during visiting hours, but not the ICU or newborn unit.'),
]

export const demoTestimonials: Testimonial[] = [
  { id: '00000000-0000-4000-8000-000000000701', author: 'Mary W.', role: 'Maternity patient', rating: 5, is_active: true, sort_order: 1,
    quote: 'The midwives were so calm and kind. I felt safe the whole time, and my baby was checked by a paediatrician within the hour.' },
  { id: '00000000-0000-4000-8000-000000000702', author: 'James O.', role: 'Emergency patient', rating: 5, is_active: true, sort_order: 2,
    quote: 'I came in at 2am with chest pain and was seen immediately. The ECG and blood tests were done in minutes.' },
  { id: '00000000-0000-4000-8000-000000000703', author: 'Fatuma A.', role: 'Parent', rating: 5, is_active: true, sort_order: 3,
    quote: 'Dr. Muthoni is wonderful with children. Booking online was easy and we didn’t wait long at all.' },
]
