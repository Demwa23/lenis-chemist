-- Sample content for a new hospital website. Run AFTER schema.sql.
-- Safe to re-run: existing rows are left alone. Edit everything later in the staff portal.

update public.site_settings set hospital_name = 'Hospital',
  tagline = 'Compassionate care, modern medicine',
  phone = '+254 700 000 000',
  emergency_phone = '+254 711 000 999',
  ambulance_phone = '+254 722 000 911',
  whatsapp = '+254 700 000 000',
  email = 'info@yourhospital.co.ke',
  address = 'Hospital Road, Nairobi, Kenya',
  maps_url = 'https://maps.google.com/?q=Nairobi',
  maps_embed_query = 'Nairobi, Kenya',
  opening_hours = '[{"label":"Emergency & Casualty","hours":"Open 24 hours, every day"},{"label":"Outpatient clinics","hours":"Mon–Fri 7:30am–8:00pm · Sat 8:00am–4:00pm"},{"label":"Specialist clinics","hours":"By appointment, Mon–Sat"},{"label":"Laboratory & Pharmacy","hours":"Open 24 hours"}]'::jsonb,
  visiting_hours = '[{"label":"Morning","hours":"6:30am – 7:30am"},{"label":"Lunch","hours":"12:30pm – 2:00pm"},{"label":"Evening","hours":"5:00pm – 7:30pm"},{"label":"ICU & Newborn Unit","hours":"Parents and one named relative, by arrangement"}]'::jsonb,
  insurers = array['SHA', 'AAR', 'Jubilee', 'Britam', 'CIC', 'Madison', 'APA', 'Old Mutual', 'GA Insurance', 'Minet']::text[],
  insurer_logos = '{}'::jsonb,
  stats = '[{"value":"24/7","label":"Emergency care"},{"value":"120+","label":"Inpatient beds"},{"value":"45","label":"Specialist doctors"},{"value":"18","label":"Years serving the community"}]'::jsonb,
  about = 'Our hospital began as a small community clinic and has grown into a full-service hospital with specialist clinics, a modern theatre suite, maternity and newborn care, and a 24-hour emergency department. Our doctors, nurses and clinical officers work as one team so every patient gets joined-up, respectful care.',
  mission = 'To provide safe, affordable and compassionate healthcare to every family we serve.',
  vision = 'A healthier community where quality care is close to home.',
  licence = 'KMPDC Reg. No. 00000 (placeholder)',
  slot_minutes = 30,
  booking_days_ahead = 30,
  booking_enabled = true,
  logo_path = null,
  logo_has_name = false,
  announcement = 'Free blood pressure and sugar screening every Saturday morning in December.'
where id = 1;

insert into public.departments (id, name, slug, icon, summary, description, services, location, phone, sort_order, is_active) values
  ('00000000-0000-4000-8000-000000000101', 'Emergency & Trauma', 'emergency', 'siren', 'Round-the-clock emergency care, resuscitation and ambulance services.', 'Our emergency department is open 24 hours a day, 365 days a year. Patients are triaged on arrival so the most urgent cases are seen first. The unit has resuscitation bays, a minor procedures room and direct access to theatre, imaging and the laboratory.', array['24-hour casualty', 'Resuscitation & stabilisation', 'Ambulance & referrals', 'Minor injuries & suturing', 'Poisoning & burns care']::text[], 'Ground floor, Block A', null, 1, true),
  ('00000000-0000-4000-8000-000000000102', 'General Outpatient', 'outpatient', 'stethoscope', 'Same-day consultations for everyday illnesses and check-ups.', 'Walk in or book ahead to see a general practitioner or clinical officer. We treat common illnesses, manage long-term conditions like diabetes and hypertension, and refer you to the right specialist when needed.', array['GP consultations', 'Chronic disease clinic', 'Medical check-ups', 'Vaccinations', 'Travel health']::text[], 'Ground floor, Block B', null, 2, true),
  ('00000000-0000-4000-8000-000000000103', 'Maternity & Obstetrics', 'maternity', 'baby', 'Antenatal care, safe delivery and postnatal support for mothers.', 'From your first antenatal visit to the weeks after birth, our midwives and obstetricians are with you. We offer normal and caesarean deliveries, a high-dependency labour unit and a newborn unit next door.', array['Antenatal clinic', 'Normal & caesarean delivery', 'Ultrasound scans', 'Postnatal & family planning', 'Newborn unit']::text[], 'First floor, Block C', null, 3, true),
  ('00000000-0000-4000-8000-000000000104', 'Paediatrics', 'paediatrics', 'smile', 'Specialist care for babies, children and teenagers.', 'A child-friendly clinic and ward run by paediatricians and children’s nurses. We look after sick children, check growth and development, and run immunisation clinics.', array['Children’s clinic', 'Immunisation', 'Growth & nutrition', 'Paediatric ward', 'Neonatal care']::text[], 'First floor, Block B', null, 4, true),
  ('00000000-0000-4000-8000-000000000105', 'Surgery', 'surgery', 'scissors', 'General and specialist surgery in modern, fully equipped theatres.', 'Our surgical team carries out planned and emergency operations, including keyhole (laparoscopic) surgery, with anaesthetists and recovery nurses on hand around the clock.', array['General surgery', 'Laparoscopic surgery', 'Day-case procedures', 'Hernia & gallbladder', 'Wound care']::text[], 'Second floor, Theatre Block', null, 5, true),
  ('00000000-0000-4000-8000-000000000106', 'Cardiology', 'cardiology', 'heart-pulse', 'Heart checks, ECG, echo and long-term heart care.', 'Our cardiologists diagnose and manage heart disease, high blood pressure and heart rhythm problems, with ECG, echocardiography and 24-hour monitoring on site.', array['Heart consultations', 'ECG & echocardiogram', 'Holter monitoring', 'Hypertension clinic', 'Cardiac rehabilitation']::text[], 'Second floor, Block B', null, 6, true),
  ('00000000-0000-4000-8000-000000000107', 'Orthopaedics', 'orthopaedics', 'bone', 'Bones, joints, fractures and sports injuries.', 'Treatment for fractures, back and joint pain, arthritis and sports injuries, with physiotherapy to get you moving again.', array['Fracture clinic', 'Joint pain & arthritis', 'Sports injuries', 'Physiotherapy', 'Orthopaedic surgery']::text[], 'Ground floor, Block C', null, 7, true),
  ('00000000-0000-4000-8000-000000000108', 'Dental', 'dental', 'smile-plus', 'Check-ups, fillings, extractions and cosmetic dentistry.', 'Gentle dental care for the whole family, from routine cleaning to root canals, braces referrals and whitening.', array['Check-ups & cleaning', 'Fillings & extractions', 'Root canal treatment', 'Crowns & dentures', 'Teeth whitening']::text[], 'First floor, Block A', null, 8, true),
  ('00000000-0000-4000-8000-000000000109', 'Eye Clinic', 'eye-clinic', 'eye', 'Eye tests, glasses, and treatment for eye conditions.', 'Our optometrists and ophthalmologist test your vision, prescribe glasses and treat cataracts, glaucoma and eye infections.', array['Eye tests', 'Glasses & contact lenses', 'Cataract assessment', 'Glaucoma clinic', 'Diabetic eye checks']::text[], 'First floor, Block A', null, 9, true),
  ('00000000-0000-4000-8000-000000000110', 'Laboratory', 'laboratory', 'flask-conical', 'Accurate tests with fast results, open 24 hours.', 'A fully equipped laboratory running blood, urine and stool tests, hormone and cancer markers, with most results ready the same day.', array['Full blood count', 'Malaria & typhoid', 'Blood sugar & HbA1c', 'Liver & kidney function', 'Hormone tests']::text[], 'Ground floor, Block B', null, 10, true),
  ('00000000-0000-4000-8000-000000000111', 'Radiology & Imaging', 'radiology', 'scan', 'X-ray, ultrasound and CT scans with expert reporting.', 'Digital X-ray, ultrasound and CT imaging, reported by a radiologist, with images shared directly with your doctor.', array['Digital X-ray', 'Ultrasound', 'CT scan', 'Mammography', 'Doppler studies']::text[], 'Ground floor, Block C', null, 11, true),
  ('00000000-0000-4000-8000-000000000112', 'Pharmacy', 'pharmacy', 'pill', 'A 24-hour in-house pharmacy with qualified pharmacists.', 'Collect your prescription before you leave. Our pharmacists explain how to take your medicines and can answer any questions.', array['Prescription dispensing', 'Medication counselling', 'Chronic medication refills', 'Over-the-counter medicines']::text[], 'Ground floor, Block A', null, 12, true)
on conflict (id) do nothing;

insert into public.doctors (id, name, slug, title, department_id, qualifications, bio, languages, years_experience, consultation_fee, photo_path, schedule, accepts_bookings, is_featured, is_active, sort_order) values
  ('00000000-0000-4000-8000-000000000201', 'Dr. Amina Wanjiru', 'amina-wanjiru', 'Consultant Obstetrician & Gynaecologist', '00000000-0000-4000-8000-000000000103', 'MBChB (UoN), MMed Obs/Gyn', 'Dr. Wanjiru leads our maternity unit. She has a special interest in high-risk pregnancies and has helped thousands of families welcome their babies safely.', array['English', 'Swahili']::text[], 14, 3000, null, '[{"day":1,"start":"09:00","end":"13:00"},{"day":3,"start":"09:00","end":"13:00"},{"day":5,"start":"09:00","end":"13:00"}]'::jsonb, true, true, true, 1),
  ('00000000-0000-4000-8000-000000000202', 'Dr. Brian Otieno', 'brian-otieno', 'Consultant Cardiologist', '00000000-0000-4000-8000-000000000106', 'MBChB, MMed Internal Medicine, Fellowship in Cardiology', 'Dr. Otieno manages heart disease and high blood pressure and runs our echocardiography service.', array['English', 'Swahili', 'Dholuo']::text[], 12, 3500, null, '[{"day":2,"start":"10:00","end":"15:00"},{"day":4,"start":"10:00","end":"15:00"}]'::jsonb, true, true, true, 2),
  ('00000000-0000-4000-8000-000000000203', 'Dr. Grace Muthoni', 'grace-muthoni', 'Consultant Paediatrician', '00000000-0000-4000-8000-000000000104', 'MBChB, MMed Paediatrics & Child Health', 'Dr. Muthoni cares for children from birth to adolescence, with a special interest in childhood asthma and nutrition.', array['English', 'Swahili', 'Kikuyu']::text[], 10, 2500, null, '[{"day":1,"start":"08:30","end":"12:30"},{"day":2,"start":"08:30","end":"12:30"},{"day":3,"start":"08:30","end":"12:30"},{"day":4,"start":"08:30","end":"12:30"},{"day":5,"start":"08:30","end":"12:30"},{"day":6,"start":"09:00","end":"12:00"}]'::jsonb, true, true, true, 3),
  ('00000000-0000-4000-8000-000000000204', 'Dr. Hassan Abdi', 'hassan-abdi', 'Consultant General Surgeon', '00000000-0000-4000-8000-000000000105', 'MBChB, MMed Surgery, FCS (ECSA)', 'Dr. Abdi performs general and laparoscopic surgery, including hernia, gallbladder and appendix operations.', array['English', 'Swahili', 'Somali']::text[], 16, 3500, null, '[{"day":1,"start":"14:00","end":"17:00"},{"day":3,"start":"14:00","end":"17:00"}]'::jsonb, true, true, true, 4),
  ('00000000-0000-4000-8000-000000000205', 'Dr. Faith Chebet', 'faith-chebet', 'General Practitioner', '00000000-0000-4000-8000-000000000102', 'MBChB (Moi University)', 'Dr. Chebet sees adults and children in our outpatient clinic and runs the diabetes and hypertension clinic.', array['English', 'Swahili', 'Kalenjin']::text[], 7, 1500, null, '[{"day":1,"start":"08:00","end":"16:00"},{"day":2,"start":"08:00","end":"16:00"},{"day":3,"start":"08:00","end":"16:00"},{"day":4,"start":"08:00","end":"16:00"},{"day":5,"start":"08:00","end":"16:00"},{"day":6,"start":"08:00","end":"13:00"}]'::jsonb, true, false, true, 5),
  ('00000000-0000-4000-8000-000000000206', 'Dr. Peter Kamau', 'peter-kamau', 'Consultant Orthopaedic Surgeon', '00000000-0000-4000-8000-000000000107', 'MBChB, MMed Orthopaedic Surgery', 'Dr. Kamau treats fractures, joint problems and sports injuries, and performs joint replacement surgery.', array['English', 'Swahili']::text[], 15, 3500, null, '[{"day":2,"start":"09:00","end":"13:00"},{"day":4,"start":"09:00","end":"13:00"},{"day":5,"start":"09:00","end":"13:00"}]'::jsonb, true, false, true, 6),
  ('00000000-0000-4000-8000-000000000207', 'Dr. Lucy Njeri', 'lucy-njeri', 'Dental Surgeon', '00000000-0000-4000-8000-000000000108', 'BDS (UoN)', 'Dr. Njeri provides gentle family dentistry, from check-ups and fillings to root canals and whitening.', array['English', 'Swahili']::text[], 8, 2000, null, '[{"day":1,"start":"09:00","end":"17:00"},{"day":2,"start":"09:00","end":"17:00"},{"day":3,"start":"09:00","end":"17:00"},{"day":4,"start":"09:00","end":"17:00"},{"day":5,"start":"09:00","end":"17:00"},{"day":6,"start":"09:00","end":"13:00"}]'::jsonb, true, false, true, 7),
  ('00000000-0000-4000-8000-000000000208', 'Dr. Samuel Mwangi', 'samuel-mwangi', 'Consultant Ophthalmologist', '00000000-0000-4000-8000-000000000109', 'MBChB, MMed Ophthalmology', 'Dr. Mwangi diagnoses and treats eye conditions including cataracts, glaucoma and diabetic eye disease.', array['English', 'Swahili']::text[], 11, 3000, null, '[{"day":1,"start":"09:00","end":"14:00"},{"day":3,"start":"09:00","end":"14:00"},{"day":5,"start":"09:00","end":"14:00"}]'::jsonb, true, false, true, 8)
on conflict (id) do nothing;

insert into public.services (id, name, category, department_id, description, price, price_note, sort_order, is_active) values
  ('00000000-0000-4000-8000-000000000301', 'GP consultation', 'Consultations', '00000000-0000-4000-8000-000000000102', null, 1500, null, 1, true),
  ('00000000-0000-4000-8000-000000000302', 'Specialist consultation', 'Consultations', null, null, 3000, 'From', 2, true),
  ('00000000-0000-4000-8000-000000000303', 'Emergency consultation', 'Consultations', '00000000-0000-4000-8000-000000000101', null, 2500, null, 3, true),
  ('00000000-0000-4000-8000-000000000304', 'Full blood count (FBC)', 'Laboratory', '00000000-0000-4000-8000-000000000110', null, 800, null, 4, true),
  ('00000000-0000-4000-8000-000000000305', 'Malaria test (BS for MPS)', 'Laboratory', '00000000-0000-4000-8000-000000000110', null, 400, null, 5, true),
  ('00000000-0000-4000-8000-000000000306', 'Blood sugar (random)', 'Laboratory', '00000000-0000-4000-8000-000000000110', null, 300, null, 6, true),
  ('00000000-0000-4000-8000-000000000307', 'HbA1c', 'Laboratory', '00000000-0000-4000-8000-000000000110', null, 2000, null, 7, true),
  ('00000000-0000-4000-8000-000000000308', 'Lipid profile', 'Laboratory', '00000000-0000-4000-8000-000000000110', null, 2500, null, 8, true),
  ('00000000-0000-4000-8000-000000000309', 'Chest X-ray', 'Imaging', '00000000-0000-4000-8000-000000000111', null, 2500, null, 9, true),
  ('00000000-0000-4000-8000-000000000310', 'Obstetric ultrasound', 'Imaging', '00000000-0000-4000-8000-000000000111', null, 3000, null, 10, true),
  ('00000000-0000-4000-8000-000000000311', 'CT scan (head)', 'Imaging', '00000000-0000-4000-8000-000000000111', null, 12000, 'From', 11, true),
  ('00000000-0000-4000-8000-000000000312', 'ECG', 'Heart', '00000000-0000-4000-8000-000000000106', null, 2000, null, 12, true),
  ('00000000-0000-4000-8000-000000000313', 'Echocardiogram', 'Heart', '00000000-0000-4000-8000-000000000106', null, 7500, null, 13, true),
  ('00000000-0000-4000-8000-000000000314', 'Normal delivery package', 'Maternity', '00000000-0000-4000-8000-000000000103', 'Includes 2 nights’ stay, delivery and newborn checks.', 45000, 'Package', 14, true),
  ('00000000-0000-4000-8000-000000000315', 'Caesarean section package', 'Maternity', '00000000-0000-4000-8000-000000000103', 'Includes theatre, 3 nights’ stay and newborn checks.', 150000, 'Package', 15, true),
  ('00000000-0000-4000-8000-000000000316', 'Antenatal profile', 'Maternity', '00000000-0000-4000-8000-000000000103', null, 4500, null, 16, true),
  ('00000000-0000-4000-8000-000000000317', 'Dental check-up & cleaning', 'Dental', '00000000-0000-4000-8000-000000000108', null, 3000, null, 17, true),
  ('00000000-0000-4000-8000-000000000318', 'Tooth extraction', 'Dental', '00000000-0000-4000-8000-000000000108', null, 2500, 'From', 18, true),
  ('00000000-0000-4000-8000-000000000319', 'Eye test', 'Eye clinic', '00000000-0000-4000-8000-000000000109', null, 1500, null, 19, true),
  ('00000000-0000-4000-8000-000000000320', 'Executive medical check-up', 'Wellness packages', '00000000-0000-4000-8000-000000000102', 'Consultation, full blood work, ECG, chest X-ray and eye test.', 18000, 'Package', 20, true),
  ('00000000-0000-4000-8000-000000000321', 'Child immunisation (KEPI)', 'Wellness packages', '00000000-0000-4000-8000-000000000104', 'Government schedule vaccines are free.', 0, 'Free', 21, true)
on conflict (id) do nothing;

insert into public.posts (id, title, slug, category, excerpt, body, cover_path, published_at, is_published) values
  ('00000000-0000-4000-8000-000000000401', 'New cardiac monitoring unit now open', 'new-cardiac-unit', 'Hospital news', 'Patients can now get 24-hour heart monitoring and same-day echocardiograms without leaving town.', 'We are proud to open our new cardiac monitoring unit on the second floor of Block B.

The unit has four monitored beds, a dedicated echocardiography room and a 24-hour Holter monitoring service. Patients referred by any doctor can book directly through our Cardiology department.

Ask at reception or book online to see our cardiologist.', null, '2026-12-10', true),
  ('00000000-0000-4000-8000-000000000402', 'Five signs you should see a doctor about your blood pressure', 'blood-pressure-signs', 'Health tips', 'High blood pressure often has no symptoms. Here is when to get checked.', 'High blood pressure is called the “silent killer” because many people feel completely well.

## When to get checked
- You are over 40
- High blood pressure runs in your family
- You have diabetes or kidney disease
- You get frequent headaches, dizziness or nosebleeds
- You are pregnant

A check takes two minutes. Visit our outpatient clinic or join our free Saturday screening.', null, '2026-11-28', true),
  ('00000000-0000-4000-8000-000000000403', 'Free medical camp this December', 'december-medical-camp', 'Events', 'Free screening for blood pressure, diabetes, eyesight and dental health every Saturday in December.', 'Every Saturday in December, from 8am to 1pm, our team will run free screening at the hospital grounds.

No appointment is needed. Bring your ID or your child’s clinic card.', null, '2026-11-15', true)
on conflict (id) do nothing;

insert into public.jobs (id, title, department, employment_type, location, description, requirements, closes_on, apply_email, is_open) values
  ('00000000-0000-4000-8000-000000000501', 'Registered Nurse (KRCHN)', 'Nursing', 'Full-time', 'Nairobi', 'Join our ward team providing high-quality nursing care on rotating shifts.', 'Diploma or degree in nursing
Valid NCK licence
At least 2 years’ ward experience
BLS certification', '2027-01-31', 'careers@yourhospital.co.ke', true),
  ('00000000-0000-4000-8000-000000000502', 'Laboratory Technologist', 'Laboratory', 'Full-time', 'Nairobi', 'Perform and report a wide range of tests in our 24-hour laboratory.', 'Diploma or degree in Medical Laboratory Sciences
Registered with KMLTTB
Willingness to work night shifts', '2027-01-15', 'careers@yourhospital.co.ke', true)
on conflict (id) do nothing;

insert into public.faqs (id, question, answer, topic, sort_order, is_active) values
  ('00000000-0000-4000-8000-000000000601', 'Do I need an appointment?', 'No appointment is needed for emergencies or the general outpatient clinic. Specialist clinics are by appointment, which you can book online or by phone.', 'Appointments', 1, true),
  ('00000000-0000-4000-8000-000000000602', 'How do I cancel or check my appointment?', 'Use “Check my appointment” with your booking reference and phone number, or call reception.', 'Appointments', 2, true),
  ('00000000-0000-4000-8000-000000000603', 'Which insurance covers do you accept?', 'We accept SHA and most major private insurers. See the list on our Patients page, and bring your card and ID on every visit.', 'Payments', 3, true),
  ('00000000-0000-4000-8000-000000000604', 'Can I pay with M-Pesa?', 'Yes. We accept M-Pesa, cards, cash and insurance.', 'Payments', 4, true),
  ('00000000-0000-4000-8000-000000000605', 'What should I bring for admission?', 'Your ID, insurance card, any current medicines, and personal items such as toiletries and a change of clothes.', 'Visiting', 5, true),
  ('00000000-0000-4000-8000-000000000606', 'Can children visit the wards?', 'Children under 12 may visit the general wards with an adult during visiting hours, but not the ICU or newborn unit.', 'Visiting', 6, true)
on conflict (id) do nothing;

insert into public.testimonials (id, author, role, quote, rating, is_active, sort_order) values
  ('00000000-0000-4000-8000-000000000701', 'Mary W.', 'Maternity patient', 'The midwives were so calm and kind. I felt safe the whole time, and my baby was checked by a paediatrician within the hour.', 5, true, 1),
  ('00000000-0000-4000-8000-000000000702', 'James O.', 'Emergency patient', 'I came in at 2am with chest pain and was seen immediately. The ECG and blood tests were done in minutes.', 5, true, 2),
  ('00000000-0000-4000-8000-000000000703', 'Fatuma A.', 'Parent', 'Dr. Muthoni is wonderful with children. Booking online was easy and we didn’t wait long at all.', 5, true, 3)
on conflict (id) do nothing;

