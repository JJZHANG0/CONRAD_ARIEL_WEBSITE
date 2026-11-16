// Focused geometric/animation invariants; no browser/testing dependencies.
import fs from 'node:fs/promises'
import path from 'node:path'
import assert from 'node:assert/strict'
import ts from 'typescript'
import * as THREE from 'three'
const folder=path.resolve('node_modules/.cache/character-check')
await fs.mkdir(folder,{recursive:true})
for(const file of ['palette','JourneyCharacter','JourneyStory','JourneyActions']){
 const source=(await fs.readFile(`src/scene/${file}.ts`,'utf8')).replace("'./palette'","'./palette.mjs'").replace("'./JourneyStory'","'./JourneyStory.mjs'").replace("'./JourneyCharacter'","'./JourneyCharacter.mjs'")
 await fs.writeFile(`${folder}/${file}.mjs`,ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText)
}
const {createCharacterResources,createJourneyCharacter,animateJourneyCharacter,journeyGaitPhase,poseStudyBook,updateJourneyJoints}=await import(`${folder}/JourneyCharacter.mjs`)
const resources=createCharacterResources(), report=[]
for(const age of ['child','adolescent','young','midlife','older']){
 const rig=createJourneyCharacter(age,resources)
 let min=Infinity,max=0,triangles=0,meshes=0
 rig.group.traverse(o=>{if(o.isMesh){meshes++;triangles+=o.geometry.index?o.geometry.index.count/3:o.geometry.attributes.position.count/3}})
 for(let i=0;i<240;i++){
  rig.motion=1
  animateJourneyCharacter(rig,i/240*Math.PI*2,.8,0,false,1/60)
  rig.group.updateMatrixWorld(true)
  for(const leg of rig.legs){
   const foot=leg.ankle.localToWorld(new THREE.Vector3(0,-.065,0))
   min=Math.min(min,foot.y);max=Math.max(max,foot.y)
   assert(foot.y>=.035-1e-6,`${age}: foot below road ${foot.y}`)
   assert(leg.knee.rotation.z<=0,`${age}: inverted knee`)
   assert(Math.abs(leg.hip.rotation.z+leg.knee.rotation.z+leg.ankle.rotation.z)<1e-9)
  }
 }
 for(let i=0;i<180;i++)animateJourneyCharacter(rig,1,0,i/60,false,1/60)
 assert(rig.motion<1e-10,`${age}: does not settle`)
 rig.group.updateMatrixWorld(true)
 for(const leg of rig.legs)assert(Math.abs(leg.ankle.localToWorld(new THREE.Vector3(0,-.065,0)).y-.035)<1e-6)
 const phases=[]
 for(const x of [2,4,3,2]){animateJourneyCharacter(rig,x,1,0,true,1);phases.push(rig.legs[0].hip.rotation.z)}
 assert(phases.every(v=>Math.abs(v-phases[0])<1e-6),'reduced motion')
 report.push({age,meshes,triangles,lowestSole:min,highestSole:max,idleMotion:rig.motion})
}
for(const [i,x] of [6.35,14.35,22.3,28.2].entries())assert(Math.abs(journeyGaitPhase(x,i)-journeyGaitPhase(x,i+1))<1e-9)
// Regress the actual hand/foot positions, not only the joint angle signs.
const jog=createJourneyCharacter('young',resources,false,true)
let flightFrames=0,peak=0
for(const run of [0,1])for(let i=0;i<240;i++){
 jog.motion=1
 const phase=i/240*Math.PI*2
 animateJourneyCharacter(jog,phase,1,0,false,1/60,run)
 jog.group.updateMatrixWorld(true)
 const feet=jog.legs.map(l=>l.ankle.localToWorld(new THREE.Vector3(0,-.065,0)))
 const hands=jog.arms.map(a=>a.elbow.localToWorld(new THREE.Vector3(0,-jog.profile.arm*.92-.035,0)))
 assert((hands[0].x-hands[1].x)*(feet[0].x-feet[1].x)<=.0001,'same-side arm/leg excursion')
 assert(feet.every(f=>f.y>=.035-1e-6),'jog foot below ground')
 if(run&&feet.every(f=>f.y>.04))flightFrames++
 peak=Math.max(peak,...feet.map(f=>f.y))
 // During stance the world-space shoe must hold while the root moves forward.
 const before=feet.map(f=>f.x),planted=jog.legs.map(l=>l.lift===0)
 jog.group.position.x=.0001*jog.profile.step/Math.PI
 animateJourneyCharacter(jog,phase+.0001,1,0,false,1/60,run)
 jog.group.updateMatrixWorld(true)
 jog.legs.forEach((l,j)=>{if(planted[j]&&l.lift===0)assert(Math.abs(l.ankle.localToWorld(new THREE.Vector3(0,-.065,0)).x-before[j])<1e-6,'stance sliding')})
 jog.group.position.x=0
}
assert(flightFrames>0&&peak>.18,'jog must have flight and knee recovery')
const elder=createJourneyCharacter('older',resources,true)
for(let i=0;i<240;i++){
 elder.motion=1;animateJourneyCharacter(elder,i/240*Math.PI*2,1,0,false,1/60)
 elder.group.updateMatrixWorld(true)
 const palm=elder.arms[0].elbow.localToWorld(new THREE.Vector3(0,-elder.profile.arm*.92-.035,0))
 assert(palm.distanceTo(elder.cane.group.getWorldPosition(new THREE.Vector3()))<1e-6,'cane disconnected from hand')
 const tip=elder.cane.tip.localToWorld(new THREE.Vector3(0,-.0175,0))
 assert(tip.y>=.035-1e-6,'cane below road')
 if(elder.legs[1].lift===0)assert(Math.abs(tip.y-.0355)<1e-6,'cane stance floating')
}
const {createJourneyStory,sampleJourneyStory,FOLLOW_GAP}=await import(`${folder}/JourneyStory.mjs`)
const sample=p=>sampleJourneyStory(p,createJourneyStory())
for(const [a,b] of [[.065,.07],[.44,.45],[.68,.69],[.87,.88]]){
 const start=sample(a),end=sample(b)
 for(const key of ['x','z','gaitX'])assert(Math.abs(start[key]-end[key])<1e-9)
}
const steps=[.095,.3,.447,.52,.684,.83,.875,.91,.99]
const forward=steps.map(sample),reverse=[...steps].reverse().map(sample).reverse()
assert.deepEqual(forward,reverse,'scroll state not reversible')
assert.equal(sample(.89).groceries,false);assert.equal(sample(.892).groceries,true)
for(const p of [.2,.4,.6,.8])assert(Math.abs(sample(p-1e-6).x-sample(p+1e-6).x)<.001,'route boundary jump')
assert(FOLLOW_GAP>=1.3)
report.push({motionChecks:'contralateral hands, planted stance, cane grip/tip, reversible holds',flightFrames,jogPeakSole:peak})

// Joint surfaces must meet both limb rings even at deep bends (the reported hollow knees/elbows).
for(const age of ['child','adolescent','young','midlife','older']) {
 const rig=createJourneyCharacter(age,resources,age==='older',true)
 for(const angle of [0,.4,1,1.7,2.1]) {
  for(const a of rig.articulations)a.joint.rotation.z=a.joint===rig.legs[0].knee||a.joint===rig.legs[1].knee?-angle:angle
  updateJourneyJoints(rig);rig.group.updateMatrixWorld(true)
  for(const a of rig.articulations) {
   const upper=a.mesh.parent.children.find(o=>['upperArm','bareThigh'].includes(o.name))??a.mesh.parent.children.find(o=>['upperSleeve','thigh'].includes(o.name))
   const lower=a.joint.children.find(o=>['foreSleeve','shin'].includes(o.name))
   for(const [part,row] of [[upper,0],[lower,6]]) {
    const points=part.geometry.getAttribute('position'),edge=row?Math.max(...Array.from({length:points.count},(_,i)=>points.getY(i))):Math.min(...Array.from({length:points.count},(_,i)=>points.getY(i)))
    const ring=[]
    for(let i=0;i<points.count;i++)if(Math.abs(points.getY(i)-edge)<1e-6)ring.push(part.localToWorld(new THREE.Vector3().fromBufferAttribute(points,i)))
    for(let j=0;j<a.segments;j++) {
     const end=a.mesh.localToWorld(new THREE.Vector3().fromBufferAttribute(a.mesh.geometry.getAttribute('position'),row*a.segments+j))
     assert(Math.min(...ring.map(v=>v.distanceTo(end)))<1e-6,`${age}: open joint seam`)
    }
   }
  }
 }
}
const reader=createJourneyCharacter('adolescent',resources,false,true)
for(let i=0;i<24;i++){
 animateJourneyCharacter(reader,i/24*Math.PI*2,1,0,false,1);poseStudyBook(reader);reader.group.updateMatrixWorld(true)
 for(const [index,arm] of reader.arms.entries()){
  const palm=arm.elbow.localToWorld(new THREE.Vector3(0,-reader.profile.arm*.92-.035,0))
  const edge=reader.body.localToWorld(new THREE.Vector3(.245,reader.book.position.y-.012,(index?-1:1)*(reader.profile.width+.015)))
  assert(palm.distanceTo(edge)<1e-6,'book detached from hands')
 }
}
for(const p of [.2,.4,.6,.8]) {
 const a=sample(p-1e-7),b=sample(p+1e-7)
 assert(Math.abs(journeyGaitPhase(a.gaitX,a.stage)-journeyGaitPhase(b.gaitX,b.stage))<.001,'excursion loses gait phase at age boundary')
}
for(const p of [.104,.132,.143,.15,.174,.183,.946,.962,.966,.994]) {
 const a=sample(p-1e-8),b=sample(p+1e-8)
 assert(Math.hypot(a.x-b.x,a.z-b.z,a.elevation-b.elevation)<.001,'action boundary jump')
}
for(const p of [.948,.952,.960]){assert.equal(sample(p).x,34.4);assert.equal(sample(p).green,false)}
for(const p of [.968,.98,.993])assert.equal(sample(p).green,true)
assert(sample(.994).robotX>37.4,'robot must clear the crossing before finale')
report.push({actionChecks:'closed elbow/knee seams through 120 degrees; book grips; slide continuity; red-light hold; green crossing; age gait continuity'})

const {supportPlaygroundFeet}=await import(`${folder}/JourneyActions.mjs`)
const {playgroundFloor}=await import(`${folder}/JourneyStory.mjs`)
const climber=createJourneyCharacter('child',resources)
for(let i=0;i<120;i++) {
 climber.motion=1;animateJourneyCharacter(climber,i/120*Math.PI*2,1,0,false,1/60)
 const x=4.5,z=-4.1,elevation=playgroundFloor(x,z)
 climber.group.position.set(x,.035+elevation,z);climber.group.rotation.y=Math.PI
 supportPlaygroundFeet(climber,x,z,Math.PI,elevation);climber.group.updateMatrixWorld(true)
 for(const leg of climber.legs){const sole=leg.ankle.localToWorld(new THREE.Vector3(0,-.065,0));assert(sole.y>=.035+playgroundFloor(sole.x,sole.z)-.001,'climb foot cuts into ramp')}
}
resources.dispose()
console.log(JSON.stringify({passed:true,report},null,2))
