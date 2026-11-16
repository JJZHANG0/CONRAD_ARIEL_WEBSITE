import { useState } from 'react'
import { ArrowUpRight, Plus, Minus } from 'lucide-react'
import { teamMembers } from '../data/team'
import { useTranslation } from '../i18n/useTranslation'

export default function TeamProfiles() {
  const { t } = useTranslation()
  const [hovered, setHovered] = useState<string | null>(null)
  const [selected, setSelected] = useState<string | null>(null)
  const [failedPhotos, setFailedPhotos] = useState<string[]>([])

  return (
    <section className="team-profiles section--warm" aria-labelledby="team-heading">
      <div className="page-width">
        <div className="team-profiles__heading">
          <div><p className="eyebrow">{t('Our team')}</p><h1 id="team-heading">{t('The people behind the journey.')}</h1></div>
          <p className="team-profiles__intro">{t('Different perspectives. One shared direction.')}<ArrowUpRight size={24} aria-hidden="true" /></p>
        </div>
        <div className="team-profiles__row">
          {teamMembers.map(member => {
            const expanded = hovered === member.id || selected === member.id
            const name = t(member.name, { number: member.id })
            const showPhoto = member.photo && !failedPhotos.includes(member.photo)
            return (
              <article key={member.id} className={`profile-card ${expanded ? 'is-open' : ''}`}
                onPointerEnter={event => { if (event.pointerType === 'mouse') setHovered(member.id) }}
                onPointerLeave={() => setHovered(null)}
                onKeyDown={event => { if (event.key === 'Escape') { setSelected(null); setHovered(null) } }}>
                <button type="button" className="profile-card__toggle" aria-expanded={expanded}
                  aria-controls={`profile-${member.id}`} aria-label={t('About {name}', { name })}
                  onClick={() => setSelected(selected === member.id ? null : member.id)}>
                  <span className="profile-card__portrait">
                    {showPhoto ? <img src={member.photo} alt={t('Portrait of {name}', { name })}
                      style={{ objectPosition: member.photoPosition }} decoding="async"
                      onError={() => setFailedPhotos(previous => [...previous, member.photo])} /> :
                      <span className="profile-card__placeholder" aria-hidden="true"><span className="profile-card__halo" /><span className="profile-card__silhouette" /></span>}
                    <span className="profile-card__number" aria-hidden="true">{member.id}</span>
                    {!showPhoto && <span className="profile-card__photo-note">{t('Portrait to come')}</span>}
                  </span>
                  <span className="profile-card__caption"><span><span className="profile-card__name">{name}</span><span className="profile-card__role">{t(member.role)}</span></span><span className="profile-card__icon" aria-hidden="true">{expanded ? <Minus size={18} /> : <Plus size={18} />}</span></span>
                </button>
                <div className="profile-card__bio" id={`profile-${member.id}`} aria-hidden={!expanded}>
                  <p className="profile-card__bio-label">{t('A little about me')}</p><p>{t(member.bio)}</p>
                </div>
              </article>
            )
          })}
        </div>
        <p className="team-profiles__hint">{t('Hover over a portrait, or select a card, to get to know us.')}</p>
      </div>
    </section>
  )
}
