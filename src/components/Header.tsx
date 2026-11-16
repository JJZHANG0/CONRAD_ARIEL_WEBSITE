import { useTranslation } from '../i18n/useTranslation'
import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Menu, X } from 'lucide-react'
import { Link, NavLink, useLocation } from 'react-router'
import Brand from './Brand'
import LanguageSwitcher from './LanguageSwitcher'

const navItems = [
  { to: '/', label: 'Home' },
  { to: '/product', label: 'Product' },
  { to: '/about', label: 'About Us' },
  { to: '/contact', label: 'Contact Us' },
]

export default function Header() {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  const location = useLocation()
  const closeRef = useRef<HTMLButtonElement>(null)
  const isHome = location.pathname === '/'

  useEffect(() => {
    queueMicrotask(() => setOpen(false))
  }, [location.pathname])

  useEffect(() => {
    if (!open) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus()
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  const skipJourney = () => {
    document.getElementById('overview')?.scrollIntoView({ behavior: 'instant' })
  }

  return (
    <header className="site-header">
      <div className="header-inner">
        <Brand />
        <nav className="desktop-nav" aria-label={t("Primary navigation")}>
          {navItems.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.to === '/'} className={({ isActive }) => isActive ? 'nav-link is-active' : 'nav-link'}>
              {t(item.label)}
            </NavLink>
          ))}
        </nav>
        <div className="header-actions">
          <LanguageSwitcher />
          {isHome && <button className="skip-journey" type="button" onClick={skipJourney}>{t("Skip the Journey")}</button>}
          <Link to="/product" className="header-cta">{t("Explore the Product")}<ArrowUpRight size={16} aria-hidden="true" /></Link>
          <button className="menu-toggle" type="button" onClick={() => setOpen(true)} aria-label={t("Open navigation")} aria-expanded={open}>
            <Menu size={22} aria-hidden="true" />
          </button>
        </div>
      </div>
      {open && (
        <div className="mobile-menu" role="dialog" aria-modal="true" aria-label={t("Navigation menu")}>
          <button className="menu-backdrop" type="button" onClick={() => setOpen(false)} aria-label={t("Close navigation")} />
          <div className="menu-panel">
            <div className="menu-panel__top">
              <Brand />
              <button ref={closeRef} className="menu-close" type="button" onClick={() => setOpen(false)} aria-label={t("Close navigation")}><X size={22} /></button>
            </div>
            <LanguageSwitcher />
            <nav aria-label={t("Mobile navigation")} className="mobile-nav">
              {navItems.map((item, index) => (
                <NavLink key={item.to} to={item.to} end={item.to === '/'} className={({ isActive }) => isActive ? 'mobile-nav__link is-active' : 'mobile-nav__link'}>
                  <span>0{index + 1}</span>{t(item.label)}<ArrowUpRight size={20} aria-hidden="true" />
                </NavLink>
              ))}
            </nav>
            {isHome && <button type="button" className="text-button" onClick={() => { setOpen(false); window.setTimeout(skipJourney, 50) }}>{t("Skip the Journey")}</button>}
            <Link to="/product" className="button button--primary menu-product">{t("Explore the Product")}<ArrowUpRight size={18} /></Link>
            <p className="menu-note">{t("Every Stage. By Your Side.")}</p>
          </div>
        </div>
      )}
    </header>
  )
}
