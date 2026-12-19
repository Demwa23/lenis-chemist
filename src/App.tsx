import { lazy, Suspense, type ReactNode } from 'react'
import { createBrowserRouter, Outlet, RouterProvider } from 'react-router-dom'
import { Layout, ScrollToTop } from './components/Layout'
import { Spinner } from './components/States'
import { AuthProvider } from './hooks/AuthContext'
import { SettingsProvider } from './hooks/SettingsContext'
import Home from './pages/Home'

const Catalogue = lazy(() => import('./pages/Catalogue'))
const ProductDetail = lazy(() => import('./pages/ProductDetail'))
const Categories = lazy(() => import('./pages/Categories'))
const About = lazy(() => import('./pages/About'))
const Contact = lazy(() => import('./pages/Contact'))
const Privacy = lazy(() => import('./pages/Privacy'))
const NotFound = lazy(() => import('./pages/NotFound'))

// Admin code is split out so public visitors never download it.
const AdminLogin = lazy(() => import('./admin/AdminLogin'))
const AdminLayout = lazy(() => import('./admin/AdminLayout'))
const Overview = lazy(() => import('./admin/Overview'))
const ProductsList = lazy(() => import('./admin/ProductsList'))
const ProductEditor = lazy(() => import('./admin/ProductEditor'))
const CategoriesAdmin = lazy(() => import('./admin/CategoriesAdmin'))
const SettingsAdmin = lazy(() => import('./admin/SettingsAdmin'))
const AdminGuard = lazy(() => import('./admin/AdminGuard').then((m) => ({ default: m.AdminGuard })))

function Page({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<div className="flex min-h-[50vh] items-center justify-center text-forest-700"><Spinner className="h-7 w-7" /></div>}>
      {children}
    </Suspense>
  )
}

function Root() {
  return (
    <>
      <ScrollToTop />
      <Outlet />
    </>
  )
}

const router = createBrowserRouter(
  [
    {
      element: <Root />,
      children: [
        {
          element: <Layout />,
          children: [
            { index: true, element: <Home /> },
            { path: 'products', element: <Page><Catalogue /></Page> },
            { path: 'products/:slug', element: <Page><ProductDetail /></Page> },
            { path: 'categories', element: <Page><Categories /></Page> },
            { path: 'categories/:slug', element: <Page><Catalogue /></Page> },
            { path: 'about', element: <Page><About /></Page> },
            { path: 'contact', element: <Page><Contact /></Page> },
            { path: 'privacy', element: <Page><Privacy /></Page> },
            { path: '*', element: <Page><NotFound /></Page> },
          ],
        },
        { path: 'admin/login', element: <Page><AdminLogin /></Page> },
        {
          path: 'admin',
          element: <Page><AdminGuard><AdminLayout /></AdminGuard></Page>,
          children: [
            { index: true, element: <Page><Overview /></Page> },
            { path: 'products', element: <Page><ProductsList /></Page> },
            { path: 'products/new', element: <Page><ProductEditor key="new" /></Page> },
            { path: 'products/:id', element: <Page><ProductEditor /></Page> },
            { path: 'categories', element: <Page><CategoriesAdmin /></Page> },
            { path: 'settings', element: <Page><SettingsAdmin /></Page> },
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
