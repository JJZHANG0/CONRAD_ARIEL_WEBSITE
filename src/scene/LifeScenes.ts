import * as THREE from 'three'
import { SLIDE_POINTS, CROSSING_GREEN } from './JourneyStory'
import { createSceneKit, batchScenery } from './SceneKit'
import { createBench, createHome, createLamp, createTree } from './WorldAssets'
import { createCharacterResources, createJourneyCharacter, animateJourneyCharacter, poseSlidePassenger, poseJourneyGesture, updateJourneyJoints } from './JourneyCharacter'
import type { JourneyAge } from './JourneyCharacter'
import { mulberry32, setShadows } from './palette'

export const LIFE_SCENE_NAMES=['playground','campus','city-bookshop','riverside','neighbourhood-market'] as const

export function createLifeScenes(low:boolean, lampGlow:THREE.MeshStandardMaterial) {
  const kit=createSceneKit(low), {box,ball,rod,tube,torus,mat,plant,bicycle,fence,label}=kit
  const characterResources=createCharacterResources(true)
  const random=mulberry32(10326)
  const groups=LIFE_SCENE_NAMES.map(name=>{const g=new THREE.Group();g.name=name;return g})
  const centers=[3,10.4,18.3,25.2,31]
  const micro:((time:number,progress:number,reduced:boolean)=>void)[]=[]
  const paper='#e3d8c3', brick='#b17862', blue='#7f9da7', metal='#536a69', wood='#94745a'
  const add=(parent:THREE.Group,object:THREE.Object3D,x:number,z:number,rotation=0)=>{object.position.set(x,0,z);object.rotation.y=rotation;parent.add(object);return object}
  function tree(parent:THREE.Group,x:number,z:number,scale=1) {
    const object=createTree(random,scale);setShadows(object,true,true);add(parent,object,x,z)
    return object
  }
  function bench(parent:THREE.Group,x:number,z:number,rotation=0) {const b=createBench();setShadows(b);add(parent,b,x,z,rotation);return b}
  function person(parent:THREE.Group,age:JourneyAge,x:number,z:number,rotation=0,seated=false) {
    const rig=createJourneyCharacter(age,characterResources)
    rig.group.position.set(x,.035,z);rig.group.rotation.y=rotation
    // Background figures share the same modelling language; static groups are batched.
    if(seated) {
      const seat=.47;rig.body.position.y=seat-rig.profile.hip
      rig.legs.forEach(l=>{l.hip.position.y=seat;l.hip.rotation.z=Math.PI/2;l.knee.rotation.z=-Math.PI/2;l.ankle.rotation.z=0})
      rig.arms.forEach(a=>{a.shoulder.rotation.z=.35;a.elbow.rotation.z=.8})
    }
    updateJourneyJoints(rig)
    const backgroundCoat=age==='older'?'#8a7d68':age==='adolescent'?'#6d8289':age==='midlife'?'#8b806f':'#7b8c7c'
    parent.add(rig.group);rig.group.traverse(o=>{
      o.castShadow=false
      if(o instanceof THREE.Mesh && o.material instanceof THREE.MeshStandardMaterial){
        const color=o.material.color.getHexString()
        if(color===rig.profile.coat.slice(1))o.material=mat(backgroundCoat,.96)
        else if(color==='3b424c')o.material=mat('#62665e',.98)
        else if(color==='9ecbdd')o.material=mat('#d4c9b2',.96)
        else if(age==='older' && color==='c4c6c4')o.material=mat('#a8aaa1',.86)
      }
    })
    return rig
  }
  function flowers(parent:THREE.Group,x:number,z:number) {
    box(parent,[1.3,.25,.55],'#b5ada0',[x,.125,z],.06)
    for(let i=0;i<(low?5:9);i++){
      const px=x-.5+i*.12
      rod(parent,[px,.25,z],[px,.48,z+.06*Math.sin(i)],.012,'#647e61',false)
      ball(parent,[.055,.045,.055],i%3?'#d5b28c':'#ac7c75',[px,.49,z+.06*Math.sin(i)],false)
    }
  }
  function notice(parent:THREE.Group,x:number,z:number) {
    for(const dx of [-.5,.5])rod(parent,[x+dx,0,z],[x+dx,1.6,z],.035,metal)
    box(parent,[1.25,.85,.09],wood,[x,1.35,z],.025)
    box(parent,[1.15,.75,.02],'#dcd9c7',[x,1.35,z+.055],.008)
    for(let i=0;i<3;i++){
      const sheet=box(parent,[.25,.35,.012],i%2?blue:paper,[x-.35+i*.35,1.39,z+.073],.005,false);sheet.rotation.z=(i-1)*.05
      box(parent,[.18,.016,.013],metal,[x-.35+i*.35,1.42,z+.082],.003,false)
    }
  }
  function paving(parent:THREE.Group,x:number,z:number,w:number,d:number,color:string) {
    return box(parent,[w,.045,d],color,[x,-.005,z],.025,false)
  }

  // 01 / A small community playscape, behind the clear walking corridor.
  {
    const g=groups[0]
    paving(g,3,-4.2,7.2,4.7,'#b7b5a0')
    paving(g,2.4,-4,4.2,2.8,'#c6a88f')
    const play=new THREE.Group();add(g,play,2.7,-4.1)
    for(const x of [-.55,.55])for(const z of [-.48,.48])rod(play,[x,0,z],[x,2.55,z],.065,wood)
    box(play,[1.35,.13,1.25],paper,[0,1.15,0],.06)
    box(play,[1.5,.12,1.4],blue,[0,2.61,0],.06)
    // Curved slide, with a thick open chute and continuous raised rails.
    const slidePoints=SLIDE_POINTS.map(p=>[...p])
    const slideCurve=new THREE.CatmullRomCurve3(slidePoints.map(p=>new THREE.Vector3(...p as [number,number,number])))
    const vertices:number[]=[],indices:number[]=[]
    for(let i=0;i<=20;i++){const p=slideCurve.getPoint(i/20);vertices.push(-.35,p.y,p.z,.35,p.y,p.z);if(i<20){const a=i*2;indices.push(a,a+2,a+1,a+1,a+2,a+3)}}
    const slideGeometry=new THREE.BufferGeometry();slideGeometry.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));slideGeometry.setIndex(indices);slideGeometry.computeVertexNormals()
    const slideMat=mat('#b7755e',.66);slideMat.side=THREE.DoubleSide;kit.mesh(play,slideGeometry,slideMat)
    for(const side of [-1,1])tube(play,slidePoints.map(p=>[side*.36,p[1]+.09,p[2]]),.055,brick)
    for(let i=0;i<5;i++)rod(play,[-.49,i*.22+.17,-.6],[.49,i*.22+.17,-.6],.035,blue)
    for(const side of [-1,1])rod(play,[side*.5,.1,-.6],[side*.5,1.75,-.6],.035,blue)
    // Rope climbing frame, connected to the platform.
    for(const x of [-1.9,-.7])rod(play,[x,0,-.5],[x,1.5,-.5],.055,wood)
    rod(play,[-1.9,1.5,-.5],[-.7,1.5,-.5],.05,wood)
    for(let i=0;i<4;i++){
      rod(play,[-1.85+i*.36,.12,-.5],[-1.85+i*.36,1.45,-.5],.015,'#ded2b6',false)
      rod(play,[-1.85,.2+i*.36,-.5],[-.75,.2+i*.36,-.5],.015,'#ded2b6',false)
    }
    // Side access walkway: a continuous surface avoids foot pops between stair risers.
    const access=box(g,[Math.hypot(2.4,1.18),.09,.8],paper,[4.5,.625-.045*Math.cos(Math.atan2(1.18,2.4)),-4.1],.025)
    access.rotation.z=-Math.atan2(1.18,2.4)
    box(g,[.8,.12,.8],paper,[3,1.155,-4.1],.025)
    for(const z of [-4.5,-3.7]) {
      rod(g,[5.7,.54,z],[3.3,1.72,z],.027,metal)
      for(const x of [3.3,4.1,4.9,5.7]){const y=(5.7-x)/2.4*1.18;rod(g,[x,y,z],[x,y+.54,z],.024,metal)}
    }
    // One background child takes a real slide ride as the protagonist pauses to watch.
    const slider=person(g,'child',2.7,-3.55,-Math.PI/2)
    slider.group.userData.animated=true
    const slidePoint=new THREE.Vector3()
    micro.push((_t,p,reduced)=>{
      const travel=THREE.MathUtils.smoothstep(p,.055,.079)
      slideCurve.getPoint(travel,slidePoint)
      const stand=THREE.MathUtils.smoothstep(p,.08,.095)
      const seated=reduced?0:1-stand
      poseSlidePassenger(slider,seated)
      slider.group.visible=p<.19
      slider.group.position.set(2.7-THREE.MathUtils.smoothstep(p,.095,.112)*.85,THREE.MathUtils.lerp(slidePoint.y+.09-slider.profile.hip,.035,stand),-4.1+slidePoint.z+stand*.3)
      // Reduced motion parks the background child beside the slide.
      if(reduced)slider.group.position.set(1.85,.035,-1.85)
    })
    fence(g,-.3,-6.6,7,.63)
    const sand=box(g,[1.7,.14,1.3],wood,[6.8,.07,-5.7],.12);sand.receiveShadow=true
    box(g,[1.5,.04,1.1],'#dfcba2',[6.8,.15,-5.7],.12,false)
    const spinner=new THREE.Group();spinner.userData.animated=true;add(g,spinner,5.1,-5.6)
    const platform=kit.mesh(spinner,kit.geometry('spinner',()=>new THREE.CylinderGeometry(.59,.61,.1,low?16:24)),mat(blue),0,.12,0)
    platform.castShadow=false
    rod(spinner,[0,.1,0],[0,.65,0],.055,metal,false)
    for(const side of [-1,1])tube(spinner,[[side*.40,.16,0],[side*.40,.55,0],[0,.65,0]],.025,paper,false)
    micro.push((t,_p,reduced)=>{spinner.rotation.y=reduced?0:t*.16})
    bench(g,-.5,-3.2);person(g,'midlife',-.5,-3.35,-Math.PI/2,true)
    bicycle(g,.6,-2.3,.6,brick).rotation.y=.25
    tree(g,-1.8,-4.7,1.05);tree(g,5.7,-7.8,1.1)
    const home=createHome(3.2,2.1,'#d1c9b9');add(g,home,1,-9);setShadows(home,false,true)
    flowers(g,-1.6,-2.1)
  }

  // 02 / A campus portico, a court corner and a shaded meeting spot.
  {
    const g=groups[1]
    paving(g,10.7,-5.2,7.5,6.3,'#b9c1ae')
    box(g,[4.8,2.8,1.8],'#d3c9b6',[10.2,1.4,-7.3],.055)
    box(g,[5.1,.16,2.05],paper,[10.2,2.84,-7.3],.04)
    for(let row=0;row<2;row++)for(let col=0;col<5;col++){
      box(g,[.61,.64,.07],metal,[8.35+col*.92,.85+row*1.13,-6.36],.015,false)
      box(g,[.035,.64,.08],'#aaa997',[8.35+col*.92,.85+row*1.13,-6.31],.005,false)
    }
    for(const x of [9.2,11.2])box(g,[.19,2.0,1.2],paper,[x,1,-5.95],.025)
    box(g,[2.4,.22,1.6],brick,[10.2,2.02,-5.95],.03)
    box(g,[1.1,1.7,.1],mat('#769092',.44),[10.2,.85,-6.3],.02)
    // Clock face on the portico is a recognizable landmark without large signage.
    const clock=kit.mesh(g,kit.geometry('clock',()=>new THREE.CircleGeometry(.24,24)),mat('#ede8d6'),10.2,2.45,-6.35,false)
    clock.rotation.y=0
    rod(g,[10.2,2.45,-6.33],[10.2,2.61,-6.33],.015,metal,false);rod(g,[10.2,2.45,-6.33],[10.31,2.41,-6.33],.015,metal,false)
    paving(g,13,-3.95,3.2,3.7,'#9ba99b')
    for(const x of [11.5,14.5])box(g,[.04,.008,3.5],paper,[x,.024,-3.95],0,false)
    for(const z of [-2.25,-5.65])box(g,[3,.008,.04],paper,[13,.024,z],0,false)
    const arc=torus(g,.78,.012,paper,[13,.027,-4.45]);arc.rotation.x=-Math.PI/2;arc.castShadow=false
    rod(g,[13.8,0,-5.6],[13.8,2.5,-5.6],.055,metal)
    box(g,[1.15,.73,.06],paper,[13.8,2.35,-5.4],.025)
    box(g,[.47,.3,.016],blue,[13.8,2.31,-5.36],.008,false)
    const hoop=torus(g,.24,.022,brick,[13.8,2.09,-5.1]);hoop.rotation.x=Math.PI/2
    for(let i=0;i<6;i++){const a=i*Math.PI/3;rod(g,[13.8+Math.cos(a)*.22,2.08,-5.1+Math.sin(a)*.22],[13.8+Math.cos(a)*.15,1.78,-5.1+Math.sin(a)*.15],.008,paper,false)}
    const basketball=ball(g,[.12,.12,.12],'#bb835a',[12.6,.13,-3.8],false);basketball.userData.animated=true
    micro.push((t,_p,reduced)=>{basketball.position.y=.14+(reduced?.1:Math.abs(Math.sin(t*1.4))*.38)})
    fence(g,7,-2.1,2,.75);fence(g,12,-6.1,3,.8)
    for(let i=0;i<(low?2:3);i++){
      tube(g,[[7+i*.45,0,-3.2],[7+i*.45,.65,-3.2],[7+i*.45,.65,-3.7],[7+i*.45,0,-3.7]],.025,metal)
      bicycle(g,7.35+i*.52,-3.5,.8,i%2?blue:brick).rotation.y=.8
    }
    bench(g,9.1,-3.7);notice(g,11.5,-4.8)
    person(g,'adolescent',9.8,-3.5,-.65);person(g,'adolescent',10.6,-3.8,2.4)
    if(!low)person(g,'adolescent',12,-6,.2)
    tree(g,7.2,-5.8,1.1);tree(g,14.4,-8,1.05)
  }

  // 03 / A warm bookshop at the corner, with real window depth and a bus stop.
  const shopLight=new THREE.MeshStandardMaterial({color:'#d9b98b',emissive:'#ffce8d',emissiveIntensity:.25,roughness:.42})
  {
    const g=groups[2]
    paving(g,18.4,-4.7,8.3,6,'#aaa9a2')
    box(g,[4.1,3.6,2], '#68777c',[18.0,1.8,-6],.065)
    box(g,[4.4,.14,2.3],paper,[18,3.63,-6],.035)
    box(g,[3.75,1.65,.09],shopLight,[18,1.03,-4.97],.02,false)
    // Shelves and warm windows are emissive surfaces, not extra dynamic lights.
    for(const y of [.53,1.08,1.58]){
      box(g,[2.25,.055,.22],wood,[17.25,y,-4.84],.008,false)
      for(let i=0;i<(low?5:8);i++)box(g,[.12,.25+(i%3)*.04,.08],['#627c78','#be8e73','#c6bfa6'][i%3],[16.25+i*.27,y+.17,-4.76],.008,false)
    }
    for(const x of [16.1,18.5,19.87])box(g,[.07,1.9,.17],metal,[x,.97,-4.81],.012)
    box(g,[.88,1.86,.055],mat('#536967',.3,.15),[19.14,.96,-4.79],.02)
    rod(g,[19.46,.86,-4.73],[19.46,1.1,-4.73],.016,paper,false)
    label(g,'BOOKS & COFFEE',3.5,.30,[18,2.03,-4.76])
    const canopy=box(g,[4.5,.1,1.2],brick,[18,2.33,-4.4],.025);canopy.rotation.x=.13
    box(g,[4.5,.20,.06],brick,[18,2.2,-3.82],.02)
    for(let i=0;i<3;i++){
      box(g,[.79,.84,.065],mat('#809698',.36,.12),[16.6+i*1.4,2.94,-4.95],.02,false)
      box(g,[.86,.07,.18],paper,[16.6+i*1.4,2.5,-4.89],.01)
    }
    // Angled, low-opacity highlights suggest window reflections without a mirror pass.
    const reflection=new THREE.MeshStandardMaterial({color:'#e5e6d7',transparent:true,opacity:.16,roughness:.3,depthWrite:false})
    for(const x of [16.5,17.7]){const pane=box(g,[.13,1.45,.012],reflection,[x,1.05,-4.70],0,false);pane.rotation.z=-.23}
    const table=kit.mesh(g,kit.geometry('cafeTable',()=>new THREE.CylinderGeometry(.38,.38,.055,16)),mat(wood),16.2,.65,-3.1)
    table.castShadow=true;rod(g,[16.2,0,-3.1],[16.2,.65,-3.1],.04,metal)
    for(const x of [15.65,16.75]){box(g,[.36,.06,.38],blue,[x,.39,-3.1],.04);rod(g,[x,0,-3.1],[x,.37,-3.1],.04,metal);box(g,[.36,.34,.05],blue,[x,.58,-3.28],.03)}
    plant(g,20.25,-3.55,.9)
    box(g,[.5,.8,.07],paper,[20.5,.44,-2.65],.03).rotation.x=-.1
    box(g,[.37,.6,.025],metal,[20.5,.47,-2.59],.01)
    // Shelter with bench, map panel and no blocked pavement.
    for(const x of [21,23.2])rod(g,[x,0,-3.1],[x,2.2,-3.1],.035,metal)
    box(g,[2.65,.12,1.1],metal,[22.1,2.22,-3.35],.035)
    box(g,[2.2,1.6,.045],mat('#94a5a0',.42),[22.1,1.15,-3.76],.02,false)
    bench(g,22.1,-3.4);notice(g,23.45,-3.5)
    person(g,'young',21.05,-2.65,-.3)
    tree(g,15.3,-3.2,.85);box(g,[1.1,.2,1.1],'#858f83',[15.3,.1,-3.2],.09)
    for(let i=0;i<(low?3:5);i++){
      const x=14.5+i*1.55,height=3.8+(i%3)*.8
      box(g,[1.9,height,2.0],['#627179','#718087','#536472'][i%3],[x,height/2,-10],.04,false)
      for(let row=0;row<3;row++)box(g,[1.3,.38,.025],mat('#8caaa8',.65),[x,1+row*1.2,-8.98],.01,false)
    }
    // A side-street crossing in the background; the protagonist remains on the promenade.
    paving(g,22.4,-5.3,3.7,1.75,'#687674')
    paving(g,14.9,-5.0,1.4,5.1,'#687674')
    for(let i=0;i<5;i++)box(g,[1.5,.012,.24],paper,[14.9,.03,-3.2-i*.55],0,false)
  }

  // 04 / Riverside greenway, with an arc beyond the unchanged protagonist route.
  {
    const g=groups[3]
    const waterMat=new THREE.MeshStandardMaterial({color:'#6d969c',roughness:.38,metalness:.14})
    box(g,[9,.035,10],waterMat,[25.3,-.012,-8],0,false)
    const curve=new THREE.CatmullRomCurve3([new THREE.Vector3(21.4,.04,-2.1),new THREE.Vector3(23,.04,-3),new THREE.Vector3(26,.04,-3.55),new THREE.Vector3(29,.04,-2.25)])
    const vertices:number[]=[],indices:number[]=[]
    for(let i=0;i<=40;i++){
      const p=curve.getPoint(i/40),t=curve.getTangent(i/40),n=new THREE.Vector3(-t.z,0,t.x)
      vertices.push(p.x+n.x*.42,p.y,p.z+n.z*.42,p.x-n.x*.42,p.y,p.z-n.z*.42)
      if(i<40){const a=i*2;indices.push(a,a+2,a+1,a+1,a+2,a+3)}
    }
    const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));geo.setIndex(indices);geo.computeVertexNormals()
    kit.mesh(g,geo,mat('#b48b76'))
    const edging=Array.from({length:16},(_,i)=>curve.getPoint(i/15)).map(v=>[v.x,v.y+.015,v.z-.49])
    tube(g,edging,.04,paper,false)
    // Open rail keeps the water visible and maintains a believable embankment.
    for(let i=0;i<12;i++){const p=curve.getPoint(i/11);rod(g,[p.x,.05,p.z-.6],[p.x,.8,p.z-.6],.025,metal,false)}
    tube(g,edging.map(p=>[p[0],.8,p[2]-.11]),.025,metal,false)
    const bridge=new THREE.Group();add(g,bridge,24.7,-8.5)
    box(bridge,[8,.18,1.15],'#b0b7ad',[0,1.25,0],.04,false)
    for(const x of [-3,-1,1,3])box(bridge,[.3,1.3,.5],'#9daaa3',[x,.6,0],.04,false)
    for(const z of [-.55,.55])tube(bridge,[[-4,1.4,z],[-2,2.2,z],[0,2.45,z],[2,2.2,z],[4,1.4,z]],.07,paper,false)
    for(let i=0;i<9;i++)for(const z of [-.55,.55])rod(bridge,[-3.6+i*.9,1.4,z],[-3.6+i*.9,1.6+Math.sin(i/8*Math.PI)*.8,z],.016,paper,false)
    for(let i=0;i<(low?4:8);i++){
      const ripple=box(g,[.7+(i%3)*.4,.008,.025],mat('#b7ccbd',.48),[22+(i*1.7)%7,.012,-5-i*.7],.01,false)
      ripple.userData.animated=true
      micro.push((t,_p,reduced)=>{ripple.position.x=22+(i*1.7)%7+(reduced?0:Math.sin(t*.45+i)*.13)})
    }
    bench(g,27.7,-2.1)
    box(g,[.43,.85,.43],paper,[23.4,.425,-1.98],.07)
    box(g,[.37,.09,.35],metal,[23.4,.89,-1.98],.04);tube(g,[[23.4,.9,-1.98],[23.4,1.04,-1.98],[23.54,1.04,-1.98]],.022,metal)
    for(const x of [24.1,27.9]){
      box(g,[.17,.65,.17],wood,[x,.325,-1.94],.02);label(g,x<25?'01':'02',.16,.12,[x,.49,-1.845],wood,paper)
    }
    const runner=person(g,'young',25.5,-3.0,0)
    runner.group.userData.animated=true
    const runnerPoint=new THREE.Vector3(),runnerTangent=new THREE.Vector3()
    micro.push((_t,p,reduced)=>{
      const distance=THREE.MathUtils.clamp((p-.6)/.2,0,1)*2.1
      curve.getPoint(.36+distance*.13,runnerPoint);curve.getTangent(.36+distance*.13,runnerTangent)
      runner.group.position.set(runnerPoint.x,.04,runnerPoint.z)
      runner.group.rotation.y=-Math.atan2(runnerTangent.z,runnerTangent.x)
      animateJourneyCharacter(runner,distance*Math.PI/runner.profile.step,reduced?0:.65,0,reduced,1/60)
    })
    if(!low)person(g,'midlife',27.1,-3.5,Math.PI)
    tree(g,22.1,-1.95,.9);tree(g,28.6,-4.5,.9)
    for(let i=0;i<(low?4:7);i++){
      const tuft=plant(g,22.5+i*.9,-2.7-(i%2)*.35,.45)
      const foliage=tuft.children.slice(1).map(leaf=>({leaf,rest:leaf.rotation.z}))
      foliage.forEach(({leaf})=>{leaf.userData.animated=true})
      micro.push((t,_p,reduced)=>{foliage.forEach(({leaf,rest})=>{leaf.rotation.z=rest+(reduced?0:Math.sin(t*.65+i)*.035)})})
    }
    for(const x of [23,26,29])add(g,createLamp(lampGlow),x,-2.0)
  }

  // 05 / A neighbourhood produce shop, then the familiar bench under a tree.
  const marketLight=new THREE.MeshStandardMaterial({color:'#dfd3af',emissive:'#f1cca0',emissiveIntensity:.2,roughness:.75})
  {
    const g=groups[4]
    paving(g,31,-4.3,7.2,5.2,'#c5c0ad')
    box(g,[3.8,2.7,2.1],'#d5c9af',[30.4,1.35,-5.7],.06)
    box(g,[4.05,.15,2.3],paper,[30.4,2.73,-5.7],.04)
    box(g,[3.3,1.85,.08],marketLight,[30.4,1,-4.61],.02,false)
    for(const x of [28.73,30.8,32.05])box(g,[.09,1.9,.1],wood,[x,1,-4.52],.015)
    box(g,[.85,1.8,.08],metal,[31.4,.95,-4.51],.02)
    label(g,'FRESH / DAILY',2.9,.28,[30.4,2.17,-4.48],'#667d68')
    for(let i=0;i<10;i++){
      const canopy=box(g,[.41,.08,1.45],i%2?paper:'#7e9276',[28.55+i*.41,2.35,-3.95],.01);canopy.rotation.x=.15
      box(g,[.41,.18,.05],i%2?paper:'#7e9276',[28.55+i*.41,2.16,-3.23],.015)
    }
    for(const x of [28.5,32.4])rod(g,[x,0,-3.25],[x,2.2,-3.25],.025,metal)
    function crate(x:number,z:number,color:string,kind:number) {
      box(g,[.69,.13,.58],wood,[x,.37,z],.015)
      for(const dz of [-.28,.28])for(const y of [.48,.62])box(g,[.72,.09,.035],wood,[x,y,z+dz],.008)
      for(const dx of [-.34,.34])box(g,[.035,.3,.56],wood,[x+dx,.52,z],.008)
      for(let i=0;i<(low?5:8);i++){
        const px=x-.23+(i%3)*.22,pz=z-.15+Math.floor(i/3)*.14
        const item=ball(g,kind===2?[.07,.17,.055]:[.09,.08,.09],color,[px,.65,pz],false)
        if(kind===2)item.rotation.z=.3
        if(kind===1)ball(g,[.06,.06,.05],'#93a17a',[px+.025,.71,pz],false)
      }
    }
    crate(28.9,-3.15,'#b37358',0);crate(29.75,-3.15,'#7d945e',1);crate(30.6,-3.15,'#c6a66b',2)
    const vendor=person(g,'midlife',29.5,-3.96,-Math.PI/2)
    vendor.group.userData.animated=true
    // A simple canvas apron distinguishes the shopkeeper from the protagonist.
    box(vendor.body,[.025,.48,.29],paper,[.155,1.02,0],.012,false)
    for(const z of [-.10,.10])rod(vendor.body,[.15,1.18,z],[.13,1.31,z],.016,paper,false)
    // A small greeting is tied to story position and reverses cleanly with scroll.
    micro.push((_t,p,reduced)=>{
      animateJourneyCharacter(vendor,0,0,0,true,1)
      const greeting=reduced?0:THREE.MathUtils.smoothstep(p,.852,.864)*(1-THREE.MathUtils.smoothstep(p,.886,.9))
      poseJourneyGesture(vendor,'chat',greeting,p*110+Math.PI)
    })
    bench(g,33.2,-1.25,-.12);tree(g,34,-2.8,1.0);flowers(g,33.4,-2.7)
    person(g,'older',33.6,-1.42,-Math.PI/2,true)
    plant(g,32.9,-4.3,.8)
    // The route crosses a quiet side street after the bench. No traffic enters it.
    box(g,[2.7,.008,7.5],'#77817f',[36.05,.035,-.5],0,false)
    for(let i=0;i<7;i++)box(g,[.18,.002,2.65],paper,[35.05+i*.33,.040,0],0,false)
    for(const x of [34.55,37.55]) {
      box(g,[.45,.012,2.7],'#c8c1af',[x,.029,0],.015,false)
      rod(g,[x,0,-1.85],[x,2.05,-1.85],.03,metal)
      box(g,[.25,.52,.15],metal,[x,1.88,-1.85],.035)
      for(const [y,color,green] of [[2.0,'#e88d74',false],[1.77,'#b2d5ac',true]] as const) {
        const lensMat=new THREE.MeshStandardMaterial({color,roughness:.65,emissive:color})
        const lens=ball(g,[.07,.07,.02],lensMat,[x,y,-1.76],false);lens.userData.animated=true
        micro.push((_t,p)=>{const lit=(p>=CROSSING_GREEN)===green;lensMat.emissiveIntensity=lit?1.1:0;lensMat.color.set(lit?color:'#3c4845')})
      }
    }
    tree(g,40,-3.6,.95);flowers(g,39.8,-2.8)
    const home=createHome(2.7,2.4,'#b9c3b5');add(g,home,35,-8);setShadows(home,false,true)
  }

  // Static source geometry is uploaded once, not rebuilt on scroll or stage change.
  groups.forEach(batchScenery)
  return {
    groups,centers,translateLabels:kit.translateLabels,
    update(progress:number,time:number,reduced:boolean,stage:number) {
      groups.forEach((g,i)=>{g.visible=Math.abs(i-stage)<=1})
      shopLight.emissiveIntensity=.2+THREE.MathUtils.smoothstep(progress,.4,.56)*.65
      marketLight.emissiveIntensity=.15
      micro.forEach(update=>update(time,progress,reduced))
    },
    dispose(){kit.dispose();characterResources.dispose()},
  }
}
