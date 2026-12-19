import { Compass } from 'lucide-react'
import { Link } from 'react-router-dom'
import { EmptyState } from '../components/States'
import { useDocumentTitle } from '../hooks/useDocumentTitle'

export default function NotFound() {
  useDocumentTitle('Page not found')
  return (
    <div className="container-page py-20">
      <EmptyState icon={<Compass className="h-6 w-6" />} title="We can't find that page" message="The link may be out of date. Try our catalogue or head back to the homepage." action={<><Link to="/" className="btn-primary">Go home</Link><Link to="/products" className="btn-secondary">Browse products</Link></>} />
    </div>
  )
}
