import { useTranslation } from '../i18n/useTranslation'
import { Link } from 'react-router'
import Brand from './Brand'

export default function Footer() {
  const { t } = useTranslation()
  return (
    <footer className="site-footer">
      <div className="footer-grid page-width">
        <div className="footer-brand">
          <Brand light />
          <p className="footer-tagline">{t("Every Stage.")}<br />{t("By Your Side.")}</p>
        </div>
        <div className="footer-intro">
          <p>{t("Exploring how mobile companionship, event awareness, and trusted connections can support everyday independence.")}</p>
        </div>
        <nav className="footer-nav" aria-label={t("Footer navigation")}>
          <Link to="/">{t("Home")}</Link>
          <Link to="/product">{t("Product")}</Link>
          <Link to="/about">{t("About Us")}</Link>
          <Link to="/contact">{t("Contact Us")}</Link>
        </nav>
      </div>
      <div className="footer-bottom page-width">
        <p>{t("A student-led innovation project. Product visuals and interactive scenarios are conceptual unless identified as prototype evidence.")}</p>
        <p>{t("Concept presentation ·")}{new Date().getFullYear()}</p>
      </div>
    </footer>
  )
}
