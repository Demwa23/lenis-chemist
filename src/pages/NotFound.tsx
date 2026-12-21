import { Link } from 'react-router-dom'
import { useDocumentTitle } from '../hooks/useDocumentTitle'

export default function NotFound() {
  useDocumentTitle('Page not found')
  return (
    <div className="container-page flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
      <p className="font-display text-7xl font-extrabold text-brand-200">404</p>
      <h1 className="mt-4 text-3xl font-extrabold text-brand-950">We couldn’t find that page</h1>
      <p className="mt-2 text-slate-600">It may have moved. Try one of these instead.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3"><Link to="/" className="btn-primary">Home</Link><Link to="/doctors" className="btn-secondary">Find a doctor</Link><Link to="/book" className="btn-secondary">Book appointment</Link></div>
    </div>
  )
}
