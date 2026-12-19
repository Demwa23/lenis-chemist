import { BadgeCheck, HeartHandshake, ShieldCheck, Stethoscope } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useSettings } from '../hooks/SettingsContext'

export default function About() {
  const { settings } = useSettings()
  useDocumentTitle('About us')
  const values = [
    { icon: ShieldCheck, title: 'Genuine products', text: 'We source from licensed, reputable distributors so every product on our shelves is authentic and properly stored.' },
    { icon: Stethoscope, title: 'Professional advice', text: 'Our registered pharmacists take time to understand your needs and explain how to use your medicines safely.' },
    { icon: HeartHandshake, title: 'Community care', text: 'We are proud to serve families in our neighbourhood with warmth, discretion and respect.' },
    { icon: BadgeCheck, title: 'Responsible dispensing', text: 'Prescription medicines are dispensed only against valid prescriptions, in line with Pharmacy and Poisons Board requirements.' },
  ]
  return (
    <>
      <section className="bg-gradient-to-b from-mint-50 to-white">
        <div className="container-page py-16 md:py-24">
          <p className="eyebrow mb-4">About {settings.pharmacy_name}</p>
          <h1 className="max-w-4xl text-4xl leading-tight text-forest-950 sm:text-6xl">A pharmacy built on trust, knowledge and genuine care.</h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-stone-600">
            {settings.pharmacy_name} is a community pharmacy dedicated to helping people in Kenya look after their health. We combine a carefully chosen range of medicines and wellness products with friendly, expert advice.
          </p>
        </div>
      </section>
      <section className="container-page grid gap-6 py-12 sm:grid-cols-2">
        {values.map((v) => (
          <div key={v.title} className="card p-8">
            <v.icon className="h-8 w-8 text-forest-600" strokeWidth={1.5} />
            <h2 className="mt-5 text-2xl text-forest-950">{v.title}</h2>
            <p className="mt-2 leading-7 text-stone-600">{v.text}</p>
          </div>
        ))}
      </section>
      <section className="container-page py-12">
        <div className="grid gap-10 rounded-[2rem] bg-forest-900 p-8 text-white sm:p-12 lg:grid-cols-2">
          <div>
            <h2 className="text-3xl">Why we don't sell online</h2>
            <p className="mt-4 leading-7 text-forest-100/80">
              Medicines are not ordinary goods. We believe the safest way to supply them is through a conversation with a qualified pharmacist who can check that a product is right for you. This website helps you see what we stock; our team takes care of the rest, in person, by phone or on WhatsApp.
            </p>
          </div>
          <div className="flex flex-col justify-center gap-3 lg:items-end">
            <Link to="/products" className="btn bg-white text-forest-900 hover:bg-mint-100">Browse our products</Link>
            <Link to="/contact" className="btn border border-white/30 text-white hover:bg-white/10">Contact the pharmacy</Link>
          </div>
        </div>
      </section>
    </>
  )
}
