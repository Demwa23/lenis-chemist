import { lazy, Suspense, type ReactNode } from 'react'
import { createBrowserRouter, Outlet, RouterProvider } from 'react-router-dom'
import { Layout, ScrollToTop } from './components/Layout'
import { Spinner } from './components/States'
import { AuthProvider } from './hooks/AuthContext'
import { SettingsProvider } from './hooks/SettingsContext'
import Home from './pages/Home'

const Departments = lazy(() => import('./pages/Departments'))
const DepartmentDetail = lazy(() => import('./pages/DepartmentDetail'))
const Doctors = lazy(() => import('./pages/Doctors'))
const DoctorProfile = lazy(() => import('./pages/DoctorProfile'))
const Book = lazy(() => import('./pages/Book'))
const AppointmentStatus = lazy(() => import('./pages/AppointmentStatus'))
const Services = lazy(() => import('./pages/Services'))
const Emergency = lazy(() => import('./pages/Emergency'))
const Patients = lazy(() => import('./pages/Patients'))
const News = lazy(() => import('./pages/News'))
const Article = lazy(() => import('./pages/Article'))
const Careers = lazy(() => import('./pages/Careers'))
const About = lazy(() => import('./pages/About'))
const Contact = lazy(() => import('./pages/Contact'))
const Privacy = lazy(() => import('./pages/Privacy'))
const NotFound = lazy(() => import('./pages/NotFound'))

// Staff portal code is split out so public visitors never download it.
const AdminLogin = lazy(() => import('./admin/AdminLogin'))
const AdminLayout = lazy(() => import('./admin/AdminLayout'))
const AdminGuard = lazy(() => import('./admin/AdminGuard').then((m) => ({ default: m.AdminGuard })))
const Overview = lazy(() => import('./admin/Overview'))
const AppointmentsAdmin = lazy(() => import('./admin/Appointments'))
const MessagesAdmin = lazy(() => import('./admin/Messages'))
const SettingsAdmin = lazy(() => import('./admin/SettingsAdmin'))
const res = (name: 'DoctorsAdmin' | 'DepartmentsAdmin' | 'ServicesAdmin' | 'NewsAdmin' | 'CareersAdmin' | 'FaqsAdmin' | 'TestimonialsAdmin') =>
  lazy(() => import('./admin/resources').then((m) => ({ default: m[name] })))
const DoctorsAdmin = res('DoctorsAdmin')
const DepartmentsAdmin = res('DepartmentsAdmin')
const ServicesAdmin = res('ServicesAdmin')
const NewsAdmin = res('NewsAdmin')
const CareersAdmin = res('CareersAdmin')
const FaqsAdmin = res('FaqsAdmin')
const TestimonialsAdmin = res('TestimonialsAdmin')

function Page({ children }: { children: ReactNode }) {
  return <Suspense fallback={<div className="flex min-h-[50vh] items-center justify-center text-brand-700"><Spinner className="h-7 w-7" /></div>}>{children}</Suspense>
}

function Root() {
  return <><ScrollToTop /><Outlet /></>
}

const p = (el: ReactNode) => <Page>{el}</Page>

const router = createBrowserRouter(
  [
    {
      element: <Root />,
      children: [
        {
          element: <Layout />,
          children: [
            { index: true, element: <Home /> },
            { path: 'departments', element: p(<Departments />) },
            { path: 'departments/:slug', element: p(<DepartmentDetail />) },
            { path: 'doctors', element: p(<Doctors />) },
            { path: 'doctors/:slug', element: p(<DoctorProfile />) },
            { path: 'book', element: p(<Book />) },
            { path: 'appointment-status', element: p(<AppointmentStatus />) },
            { path: 'services', element: p(<Services />) },
            { path: 'emergency', element: p(<Emergency />) },
            { path: 'patients', element: p(<Patients />) },
            { path: 'news', element: p(<News />) },
            { path: 'news/:slug', element: p(<Article />) },
            { path: 'careers', element: p(<Careers />) },
            { path: 'about', element: p(<About />) },
            { path: 'contact', element: p(<Contact />) },
            { path: 'privacy', element: p(<Privacy />) },
            { path: '*', element: p(<NotFound />) },
          ],
        },
        { path: 'admin/login', element: p(<AdminLogin />) },
        {
          path: 'admin',
          element: p(<AdminGuard><AdminLayout /></AdminGuard>),
          children: [
            { index: true, element: p(<Overview />) },
            { path: 'appointments', element: p(<AppointmentsAdmin />) },
            { path: 'messages', element: p(<MessagesAdmin />) },
            { path: 'doctors', element: p(<DoctorsAdmin />) },
            { path: 'departments', element: p(<DepartmentsAdmin />) },
            { path: 'services', element: p(<ServicesAdmin />) },
            { path: 'news', element: p(<NewsAdmin />) },
            { path: 'careers', element: p(<CareersAdmin />) },
            { path: 'faqs', element: p(<FaqsAdmin />) },
            { path: 'testimonials', element: p(<TestimonialsAdmin />) },
            { path: 'settings', element: p(<SettingsAdmin />) },
          ],
        },
      ],
    },
  ],
  { basename: import.meta.env.BASE_URL.replace(/\/$/, '') || '/' },
)

export default function App() {
  return (
    <SettingsProvider>
      <AuthProvider>
        <RouterProvider router={router} />
      </AuthProvider>
    </SettingsProvider>
  )
}
