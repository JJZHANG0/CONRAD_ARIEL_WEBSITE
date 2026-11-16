import { useState } from 'react'
import { ArrowUpRight, Maximize2, X } from 'lucide-react'
import * as Dialog from '@radix-ui/react-dialog'
import { useTranslation } from '../i18n/useTranslation'

const screens = [
  { name: 'At a glance', file: '01-home', body: 'Battery, mode and device status, together on the home screen.' },
  { name: 'Device control', file: '02-control', body: 'Explore hardware hotspots, following controls and the stop action.' },
  { name: 'Route overview', file: '03-map', body: 'Review the route and companion position in the App’s offline map demo.' },
  { name: 'Vision & events', file: '04-vision', body: 'See camera connection status and review the perception interface.' },
  { name: 'Your circle', file: '07-family', body: 'Choose which information each trusted person can access.' },
]
export default function AppShowcase() {
  const { t, locale } = useTranslation()
  const [active,setActive] = useState(0)
  const screen = screens[active]
  const imagePath = `./media/${locale === 'zh' ? '' : 'en/'}${screen.file}.webp`
  return <section className="section app-showcase" id="app">
    <div className="page-width app-showcase__grid">
      <div className="app-showcase__copy">
        <p className="eyebrow">{t('The ARIEL App')}</p><h2>{t('Your companion.\nA little closer.')}</h2>
        <p>{t('From checking the battery to choosing who stays informed. A familiar place for the everyday details.')}</p>
        <div className="app-screen-options" aria-label={t('App screen previews')}>
          {screens.map((item,index)=><button key={item.file} type="button" aria-pressed={active===index} onClick={()=>setActive(index)}><span>0{index+1}</span><span>{t(item.name)}</span><ArrowUpRight size={18}/></button>)}
        </div>
        <p className="app-demo-note">{t('Actual screens from our iOS demo. Simulated data; hardware and cloud services are not yet connected.')}</p>
      </div>
      <figure className="app-screen-stage">
        <Dialog.Root><Dialog.Trigger className="phone-preview" aria-label={t('Enlarge {screen}',{screen:t(screen.name)})}>
          <img key={imagePath} src={imagePath} lang={locale === 'zh' ? 'zh-CN' : 'en'} width="828" height="1800" alt={t('{screen} — ARIEL App screenshot',{screen:t(screen.name)})} loading="lazy" decoding="async" />
          <span className="phone-preview__zoom"><Maximize2 size={15}/>{t('View screen')}</span>
        </Dialog.Trigger><Dialog.Portal><Dialog.Overlay className="welcome-overlay"/><Dialog.Content className="screen-dialog">
          <Dialog.Title className="sr-only">{t(screen.name)}</Dialog.Title><Dialog.Description className="sr-only">{t(screen.body)}</Dialog.Description>
          <img key={imagePath} src={imagePath} lang={locale === 'zh' ? 'zh-CN' : 'en'} alt={t('{screen} — ARIEL App screenshot',{screen:t(screen.name)})}/>
          <Dialog.Close className="welcome-close" aria-label={t('Close preview')}><X size={20}/></Dialog.Close>
        </Dialog.Content></Dialog.Portal></Dialog.Root>
        <figcaption aria-live="polite"><span>0{active+1} / 05</span><p>{t(screen.body)}</p></figcaption>
      </figure>
    </div>
  </section>
}
