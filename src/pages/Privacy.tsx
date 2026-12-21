import { PageHero } from '../components/ui'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useSettings } from '../hooks/SettingsContext'

export default function Privacy() {
  useDocumentTitle('Privacy notice')
  const { settings } = useSettings()
  return (
    <>
      <PageHero title="Privacy notice" crumbs={[{ label: 'Privacy' }]} />
      <div className="container-page max-w-3xl py-14">
        <div className="prose-hospital">
          <p>{settings.hospital_name} respects your privacy and handles personal data in line with the Kenya Data Protection Act, 2019.</p>
          <h2>What we collect online</h2>
          <ul>
            <li>When you book: the patient’s name, phone, optional email, date of birth, gender, payment method and reason for the visit.</li>
            <li>When you contact us: your name, contact details and message.</li>
          </ul>
          <p>We do not use advertising trackers on this website.</p>
          <h2>How we use it</h2>
          <p>Only to manage your appointment or reply to your message. Your details are visible only to authorised hospital staff and are never sold or shared for marketing.</p>
          <h2>How long we keep it</h2>
          <p>Booking requests are kept for as long as needed to provide your care and meet legal record-keeping duties. Clinical records are managed separately under medical confidentiality rules.</p>
          <h2>Your rights</h2>
          <p>You can ask to see, correct or delete the details you gave us online. Contact us at {settings.email ?? 'our main email'} or {settings.phone}.</p>
        </div>
      </div>
    </>
  )
}
