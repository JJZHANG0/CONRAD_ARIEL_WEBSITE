import * as THREE from 'three'
import {createCharacterResources,createJourneyCharacter,animateJourneyCharacter,poseStudyBook,profiles} from '../src/scene/JourneyCharacter'
import type {JourneyAge} from '../src/scene/JourneyCharacter'
import {createCharacter,animateCharacter} from './Character.before'
const ages:JourneyAge[]=['child','adolescent','young','midlife','older']
const mount=document.querySelector<HTMLDivElement>('#view')!
const renderer=new THREE.WebGLRenderer({antialias:true}); renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.setSize(mount.clientWidth,mount.clientHeight); renderer.setScissorTest(true);renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.outputColorSpace=THREE.SRGBColorSpace;mount.append(renderer.domElement)
const resources=createCharacterResources()
const scenes=ages.map(age=>{
 const scene=new THREE.Scene();scene.background=new THREE.Color('#dedfd8')
 const hemi=new THREE.HemisphereLight('#e8eee7','#5b6355',2.1), key=new THREE.DirectionalLight('#ffe3b5',3.4), fill=new THREE.DirectionalLight('#d9e5ef',.85)
 key.position.set(-4,8,5);fill.position.set(3,4,5);scene.add(hemi,key,fill)
 const ground=new THREE.Mesh(new THREE.PlaneGeometry(20,20),new THREE.MeshStandardMaterial({color:'#c9c2b5',roughness:.96}));ground.rotation.x=-Math.PI/2;ground.position.y=.034;scene.add(ground)
 const rig=createJourneyCharacter(age,resources,age==='older',true), before=createCharacter(age);scene.add(rig.group,before.group)
 const camera=new THREE.PerspectiveCamera(30,1,.1,50);camera.position.set(3,1.9,4.6);camera.lookAt(0,.86,0)
 return {scene,hemi,key,fill,rig,before,camera}
})
let moving=false,phase=0,previous=performance.now()
document.querySelector('#walk')!.addEventListener('click',()=>moving=!moving)
function render(now:number){
 const dt=Math.min((now-previous)/1000,.05);previous=now;if(moving)phase+=dt*4
 if(!mount.clientWidth || !mount.clientHeight){requestAnimationFrame(render);return}
 const night=(document.querySelector('#light') as HTMLSelectElement).value==='night'
 const before=(document.querySelector('#version') as HTMLSelectElement).value==='before'
 const width=mount.clientWidth/5,height=mount.clientHeight
 scenes.forEach(({scene,hemi,key,fill,rig,before:old,camera},i)=>{
  rig.group.visible=!before;old.group.visible=before
  ;(scene.background as THREE.Color).set(night?'#26374a':'#dedfd8');hemi.intensity=night?.75:2.1;key.intensity=night?.65:3.4;fill.intensity=night?2.1:1.5
  renderer.toneMappingExposure=night?.9:1.06
  animateJourneyCharacter(rig,phase,moving?.7:0,now/1000,false,dt);poseStudyBook(rig);animateCharacter(old,phase,moving?.7:0,now/1000)
  camera.aspect=width/height;camera.updateProjectionMatrix();renderer.setViewport(width*i,0,width,height);renderer.setScissor(width*i,0,width,height);renderer.render(scene,camera)
 })
 requestAnimationFrame(render)
}
requestAnimationFrame(render)
new ResizeObserver(()=>{if(mount.clientWidth&&mount.clientHeight)renderer.setSize(mount.clientWidth,mount.clientHeight)}).observe(mount)
const frame=document.querySelector<HTMLIFrameElement>('#frame')!, stats=document.querySelector('#stats')!
document.querySelector('#mode')!.addEventListener('click',()=>{const home=document.querySelector<HTMLElement>('#home')!; const open=home.style.display!=='block';home.style.display=open?'block':'none';document.querySelector<HTMLElement>('#review')!.style.display=open?'none':'block'})
function seek(p:number){
 (document.querySelector('#progress') as HTMLInputElement).value=String(p);(stats as HTMLElement).dataset.arrived='false'
 const win=frame.contentWindow!, el=win.document.querySelector<HTMLElement>('.journey')!
 win.scrollTo({top:el.getBoundingClientRect().top+win.scrollY+(el.offsetHeight-win.innerHeight)*p,behavior:'instant'})
}
document.querySelector('#size')!.addEventListener('change',()=>{ const mobile=(document.querySelector('#size') as HTMLSelectElement).value==='mobile';frame.style.width=mobile?'390px':'1440px';frame.style.height=mobile?'844px':'900px'; frame.contentWindow!.location.reload() })
document.querySelector('#seek')!.addEventListener('click',()=>{clearInterval(interval);stopClip();seek(Number((document.querySelector('#progress') as HTMLInputElement).value))})
let interval:number|undefined,clipFrame=0
function stopClip(){cancelAnimationFrame(clipFrame)}
document.querySelector('#stopClip')!.addEventListener('click',stopClip)
document.querySelector('#motionClip')!.addEventListener('click',()=>{
 clearInterval(interval);stopClip();const start=performance.now()
 const beat=(document.querySelector('#clipBeat') as HTMLSelectElement).value
 const [a,b,duration]=beat==='play'?[.052,.20,14000]:beat==='study'?[.24,.35,7000]:beat==='cross'?[.927,.995,12000]:[.48,.57,4500]
 function step(now:number){const t=Math.min(1,(now-start)/duration);seek(a+t*(b-a));if(t<1)clipFrame=requestAnimationFrame(step)}
 clipFrame=requestAnimationFrame(step)
})
for(const [id,values] of [['forward',[.1,.3,.5,.7,.9]],['reverse',[.9,.7,.5,.3,.1]]] as const) document.querySelector('#'+id)!.addEventListener('click',()=>{clearInterval(interval);let i=0;seek(values[i++]);interval=window.setInterval(()=>{if(i===values.length)clearInterval(interval);else seek(values[i++])},1700)})
document.querySelector('#reload')!.addEventListener('click',()=>frame.contentWindow!.location.reload())
document.querySelector('#lost')!.addEventListener('click',()=>{const canvas=frame.contentDocument!.querySelector('canvas')!;canvas.getContext('webgl2')!.getExtension('WEBGL_lose_context')!.loseContext()})
// Test-only bootstraps intercept browser capabilities before the unmodified app loads.
function bootstrap(mode:'failed'|'reduced') { frame.src='/qa/boot.html?mode='+mode }
document.querySelector('#failed')!.addEventListener('click',()=>bootstrap('failed'))
document.querySelector('#reduce')!.addEventListener('click',()=>bootstrap('reduced'))
setInterval(()=>{
 const win=frame.contentWindow as Window & {__JOURNEY_REVIEW__?:unknown}
 if(document.querySelector<HTMLElement>('#home')!.style.display==='block') {
 const snapshot=win.__JOURNEY_REVIEW__ as {age?:string;motion?:number;progress?:number;activity?:string}|undefined
 stats.textContent=JSON.stringify(snapshot??{status:win.document.querySelector('.journey-canvas')?.className},null,2)
 const output=stats as HTMLElement;output.dataset.action=snapshot?.activity;output.dataset.moving=String((snapshot?.motion??0)>.9);output.dataset.age=snapshot?.age;output.dataset.settled=String((snapshot?.motion??1)<.001);output.dataset.progress=String(snapshot?.progress)
 output.dataset.arrived=String(snapshot?.progress!==undefined && Math.abs(snapshot.progress-Number((document.querySelector('#progress') as HTMLInputElement).value))<.0002 && (snapshot.motion??1)<.001)
 }
 else stats.textContent=`比例参数：${ages.map(a=>`${a}: 头身比 ${(profiles[a].height/profiles[a].head).toFixed(1)} / 步长 ${profiles[a].step}m`).join(' | ')}`
},300)
