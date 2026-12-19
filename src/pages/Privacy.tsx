import { Link } from 'react-router-dom'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useSettings } from '../hooks/SettingsContext'

export default function Privacy() {
  const { settings } = useSettings()
  useDocumentTitle('Privacy policy')
  const name = settings.pharmacy_name
  return (
    <div className="container-page max-w-3xl py-12 md:py-16">
      <p className="eyebrow mb-3">Legal</p>
      <h1 className="text-4xl text-forest-950 sm:text-5xl">Privacy policy</h1>
      <p className="mt-3 text-sm text-stone-500">Last updated: December 2026</p>

      <div className="prose-pharmacy mt-8">
        <p>
          {name} ("we", "us") respects your privacy. This policy explains what information this website handles and how we protect it, in line with the Kenya Data Protection Act, 2019.
        </p>

        <h2>1. This website is a catalogue, not a shop</h2>
        <p>
          You can browse our products without creating an account. We do not take orders, payments or prescriptions through this website, and we do not ask you to submit personal or medical information here.
        </p>

        <h2>2. Enquiries by WhatsApp, phone and email</h2>
        <p>
          When you tap an enquiry button, your WhatsApp, phone or email app opens with a suggested message. Nothing you type is stored on this website. Once you send a message, we receive it through that service and use it only to answer your enquiry. WhatsApp and email providers process messages under their own privacy policies.
        </p>

        <h2>3. Prescriptions and health information</h2>
        <ul>
          <li>Please do not send prescriptions, ID numbers or detailed medical history through this website or to any public channel.</li>
          <li>Prescriptions are handled only in the pharmacy by our registered pharmacists, kept confidential and retained as required by law.</li>
          <li>No prescription or patient data is stored in this website's database.</li>
        </ul>

        <h2>4. Information collected automatically</h2>
        <p>
          The site does not use advertising or tracking cookies. Our hosting providers (GitHub Pages and Supabase) may record standard technical logs, such as IP address and browser type, for security and reliability. The contact page displays an embedded Google Map, which Google may use under its own privacy policy.
        </p>

        <h2>5. Staff accounts</h2>
        <p>
          The product dashboard is used only by authorised pharmacy staff. Their sign-in details are protected by secure authentication, and access to change information is restricted at database level.
        </p>

        <h2>6. Your rights</h2>
        <p>
          You may ask us what personal data we hold about you from your enquiries, and ask us to correct or delete it. Contact us using the details on our <Link to="/contact">contact page</Link>
          {settings.email ? <> or email <a href={`mailto:${settings.email}`}>{settings.email}</a></> : null}. You may also lodge a complaint with the Office of the Data Protection Commissioner.
        </p>

        <h2>7. Medical disclaimer</h2>
        <p>
          Product information on this site is for general reference and is not medical advice, diagnosis or treatment. Always read the label and consult a pharmacist or doctor before using any medicine.
        </p>

        <h2>8. Changes</h2>
        <p>We may update this policy from time to time. The date at the top shows when it was last changed.</p>
      </div>
    </div>
  )
}
