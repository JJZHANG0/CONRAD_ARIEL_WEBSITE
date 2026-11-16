import * as THREE from 'three'
import { updateJourneyJoints, type JourneyCharacterRig } from './JourneyCharacter'
import { playgroundFloor } from './JourneyStory'

// Re-solve the feet on the incline, rather than tilting the whole character.
export function supportPlaygroundFeet(rig:JourneyCharacterRig,x:number,z:number,yaw:number,elevation:number) {
  if(z> -3.7||z< -4.5||x<3.3||x>5.7)return
  const p=rig.profile,cos=Math.cos(yaw),sin=Math.sin(yaw)
  let hipY=p.hip
  for(const leg of rig.legs){
    const wx=x+leg.footX*cos+leg.side*p.width*.46*sin
    const wz=z-leg.footX*sin+leg.side*p.width*.46*cos
    const floor=playgroundFloor(THREE.MathUtils.clamp(wx,3.3,5.7),wz)-elevation
    leg.lift+=floor
    hipY=Math.min(hipY,.065+leg.lift+Math.sqrt((2*p.leg-.001)**2-leg.footX**2))
  }
  rig.body.position.y+=hipY-p.hip
  for(const leg of rig.legs){
    leg.hip.position.y=hipY
    const slope=-Math.atan2(1.18,2.4)*cos
    const dx=leg.footX-.065*Math.sin(slope),dy=hipY-.065*Math.cos(slope)-leg.lift,d=Math.min(Math.hypot(dx,dy),2*p.leg-.0001)
    const bend=Math.acos(THREE.MathUtils.clamp(d/(2*p.leg),-1,1))
    leg.hip.rotation.z=Math.atan2(dx,dy)+bend;leg.knee.rotation.z=-2*bend
    leg.ankle.rotation.z=-leg.hip.rotation.z-leg.knee.rotation.z+slope
    leg.contact.visible=false
  }
  updateJourneyJoints(rig)
}

// Homepage-only visibility trim. Emissive material costs no extra lights or passes.
export function createJourneyVisibilityTrim(parent:THREE.Group) {
  const material=new THREE.MeshStandardMaterial({color:'#b4dbe4',emissive:'#91d9e3',emissiveIntensity:.12,roughness:.48})
  const geometry=new THREE.BoxGeometry(1,1,1)
  for(const side of [-1,1]){
    const strip=new THREE.Mesh(geometry,material);strip.scale.set(.68,.025,.012);strip.position.set(-.015,.48,side*.315);parent.add(strip)
  }
  const rear=new THREE.Mesh(geometry,material);rear.scale.set(.013,.026,.53);rear.position.set(-.399,.48,0);parent.add(rear)
  return material
}
