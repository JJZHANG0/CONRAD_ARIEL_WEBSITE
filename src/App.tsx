import { useTranslation } from './i18n/useTranslation'
import { lazy, Suspense, useEffect } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router'
import Header from './components/Header'
import Footer from './components/Footer'
import LanguageWelcome from './components/LanguageWelcome'

const Home = lazy(() => import('./pages/Home'))
const Product = lazy(() => import('./pages/Product'))
const About = lazy(() => import('./pages/About'))
const Contact = lazy(() => import('./pages/Contact'))

const pageMeta: Record<string, { title: string; description: string }> = {
  '/': {
    title: 'ARIEL — Every Stage. By Your Side.',
    description: 'A vision of lifelong mobile companionship for safer, more independent everyday journeys.',
  },
  '/product': {
    title: 'Product — ARIEL',
    description: 'Explore the proposed mobile companion, its carrying space, event-awareness workflow, and privacy principles.',
  },
  '/about': {
    title: 'About Us — ARIEL',
    description: 'Meet the motivation, design principles, and evidence-led development approach behind ARIEL.',
  },
  '/contact': {
    title: 'Contact Us — ARIEL',
    description: 'Prepare an enquiry about personal interest, an institutional pilot, or technical collaboration.',
  },
}

function RouteEffects() {
  const { t } = useTranslation()
  const { pathname } = useLocation()

  useEffect(() => {
    const meta = pageMeta[pathname] ?? pageMeta['/']
    document.title = t(meta.title)
    document.querySelector('meta[name="description"]')?.setAttribute('content', t(meta.description))
  }, [pathname, t])

  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }) }, [pathname])

  return null
}

function PageLoading() {
  const { t } = useTranslation()
  return (
    <div className="page-loading" role="status">
      <span className="loading-mark" aria-hidden="true" />
      <span>{t("Preparing the page…")}</span>
    </div>
  )
}

export default function App() {
  const { t } = useTranslation()
  return (
    <div className="site-shell">
      <RouteEffects />
      <LanguageWelcome />
      <a className="skip-link" href="#main-content">{t("Skip to main content")}</a>
      <Header />
      <main id="main-content">
        <Suspense fallback={<PageLoading />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/product" element={<Product />} />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </main>
      <Footer />
    </div>
  )
}
