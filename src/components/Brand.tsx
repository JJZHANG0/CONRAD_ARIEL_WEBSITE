import { useTranslation } from '../i18n/useTranslation'
import { Link } from 'react-router'

export default function Brand({ light = false }: { light?: boolean }) {
  const { t } = useTranslation()
  return (
    <Link to="/" className={`brand ${light ? 'brand--light' : ''}`} aria-label={t("ARIEL home")}>
      <svg className="brand__mark" viewBox="0 0 40 40" aria-hidden="true">
        <rect x="1" y="1" width="38" height="38" rx="12" fill="currentColor" />
        <path d="M9 24c5-11 12-12 23-9M12 30c5-8 11-9 19-8" fill="none" stroke="var(--brand-path)" strokeWidth="3" strokeLinecap="round" />
      </svg>
      <span className="brand__type"><b>ARIEL</b></span>
    </Link>
  )
}
