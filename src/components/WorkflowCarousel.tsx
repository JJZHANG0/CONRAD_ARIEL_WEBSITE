import { useRef, useState } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { workflow } from '../data/content'
import { workflowMedia } from '../data/workflowMedia'
import { useTranslation } from '../i18n/useTranslation'

export default function WorkflowCarousel() {
  const { t, locale } = useTranslation()
  const [active,setActive] = useState(0)
  const [failed,setFailed] = useState<string[]>([])
  const start = useRef<number | null>(null)
  const step = workflow[active], media = workflowMedia[active]
  const fallback = media.kind === 'screen' && locale !== 'zh' ? media.fallback.replace('/media/', '/media/en/') : media.fallback
  const showPoster = Boolean(media.poster && !failed.includes(media.poster))
  const change = (delta:number) => setActive(current=>(current+delta+workflow.length)%workflow.length)
  return <section className="section workflow-section" aria-label={t('Companion workflow')}>
    <div className="page-width">
      <div className="section-heading workflow-heading"><div><p className="eyebrow">{t('Four connected steps')}</p><h2>{t('Along the way.')}</h2></div><p>{t('Follow, notice, review, connect. Explore the idea one step at a time.')}</p></div>
      <div className="workflow-carousel" role="region" aria-roledescription={t('Carousel')} tabIndex={0}
        onKeyDown={event=>{if(event.key==='ArrowRight'){event.preventDefault();change(1)}if(event.key==='ArrowLeft'){event.preventDefault();change(-1)}}}
        onPointerDown={event=>{if(event.pointerType==='touch')start.current=event.clientX}}
        onPointerUp={event=>{if(start.current!==null){const distance=event.clientX-start.current;if(Math.abs(distance)>50)change(distance<0?1:-1);start.current=null}}}
        onPointerCancel={()=>{start.current=null}}>
        <div className={`workflow-media workflow-media--${showPoster?'poster':media.kind}`} key={active}>
          <span className="workflow-ghost" aria-hidden="true">0{active+1}</span>
          <img src={showPoster?media.poster:fallback} alt={t('{step} concept illustration',{step:t(step.name)})} loading="lazy" decoding="async" onError={()=>{if(showPoster)setFailed(previous=>[...previous,media.poster])}}/>
          <span className="workflow-media__caption">{t(showPoster?'Concept Visualization':'Concept image / App demo')}</span>
        </div>
        <div className="workflow-story" aria-live="polite"><p className="eyebrow">0{active+1} / 04</p><h3>{t(step.name)}</h3><p>{t(step.body)}</p>
          <div className="carousel-arrows"><button type="button" onClick={()=>change(-1)} aria-label={t('Previous step')}><ArrowLeft size={20}/></button><button type="button" onClick={()=>change(1)} aria-label={t('Next step')}><ArrowRight size={20}/></button></div>
        </div>
      </div>
      <div className="carousel-progress" aria-label={t('Choose a step')}>{workflow.map((item,index)=><button type="button" key={item.name} aria-pressed={active===index} onClick={()=>setActive(index)}><span>0{index+1}</span>{t(item.name)}<i/></button>)}</div>
      <p className="workflow-disclaimer">{t('Illustrative workflow. Event detection and notification do not guarantee prevention, rescue, or a response from a contact.')}</p>
    </div>
  </section>
}
