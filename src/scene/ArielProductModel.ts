import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

// Product-view reconstruction of RobotHero / RobotTop from the team's App assets.
// Front is +X. The story's compact robot retains its existing motion/cargo rig.
export function createArielProductModel() {
  const group = new THREE.Group()
  group.name = 'ARIEL_PRODUCT_STUDY'
  const silver = new THREE.MeshStandardMaterial({ color: '#d5d6da', metalness: .7, roughness: .3 })
  const black = new THREE.MeshStandardMaterial({ color: '#090b0e', metalness: .35, roughness: .2 })
  const chassis = new THREE.MeshStandardMaterial({ color: '#202226', metalness: .5, roughness: .36 })
  const rubber = new THREE.MeshStandardMaterial({ color: '#171819', roughness: .85 })
  const trim = new THREE.MeshStandardMaterial({ color: '#75777d', metalness: .8, roughness: .32 })
  const amber = new THREE.MeshStandardMaterial({ color: '#ffc775', emissive: '#ff9e36', emissiveIntensity: 2.2, roughness: .35 })
  const lens = new THREE.MeshStandardMaterial({ color: '#111c28', metalness: .75, roughness: .13 })
  function rounded(w: number, h: number, d: number, r: number, mat: THREE.Material, x: number, y: number, z: number) {
    const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 5, r), mat)
    m.position.set(x, y, z); group.add(m); return m
  }
  rounded(1.43, .29, .83, .13, chassis, 0, .37, 0)
  rounded(1.37, .73, .85, .15, black, -.01, .84, 0)
  // Slim, softly crowned silver lid, with a separate perimeter gasket.
  rounded(1.39, .045, .87, .021, chassis, -.025, 1.198, 0)
  rounded(1.38, .075, .86, .035, silver, -.025, 1.235, 0)
  // Flowing side panels: a low front shoulder rises into the rear silver flank.
  const profile = new THREE.Shape()
  profile.moveTo(-.64, .5); profile.lineTo(.60, .5)
  profile.bezierCurveTo(.66,.5,.67,.54,.65,.60)
  profile.bezierCurveTo(.60,.69,.34,.69,.13,.90)
  profile.bezierCurveTo(-.03,1.08,-.15,1.08,-.30,1.08)
  profile.lineTo(-.54,1.08);profile.bezierCurveTo(-.64,1.06,-.66,.98,-.66,.87)
  profile.lineTo(-.66,.56);profile.quadraticCurveTo(-.66,.51,-.64,.5)
  const panelGeometry = new THREE.ExtrudeGeometry(profile,{depth:.028,bevelEnabled:true,bevelSize:.013,bevelThickness:.012,bevelSegments:3,steps:1,curveSegments:20})
  for (const side of [-1,1]) {
    const panel = new THREE.Mesh(panelGeometry,silver)
    panel.position.z = side > 0 ? .42 : -.448;group.add(panel)
    rounded(.15,.052,.012,.02,black,-.34,1.01,side*.464)
    rounded(.11,.012,.014,.005,trim,-.34,.994,side*.471)
    rounded(.89,.012,.016,.005,trim,-.10,.505,side*.445)
  }
  // Front camera bezel and a continuous warm signal strip.
  rounded(.025,.061,.105,.022,chassis,.685,1.122,0)
  const cameraLens = new THREE.Mesh(new THREE.CylinderGeometry(.018,.018,.008,24),lens)
  cameraLens.rotation.z=Math.PI/2;cameraLens.position.set(.705,1.124,0);group.add(cameraLens)
  rounded(.024,.036,.61,.015,chassis,.689,1.015,0)
  rounded(.028,.014,.57,.006,amber,.704,1.015,0)
  for (const z of [-.29,.29]) {
    const sensor=new THREE.Mesh(new THREE.SphereGeometry(.012,12,8),lens)
    sensor.scale.x=.3;sensor.position.set(.695,1.12,z);group.add(sensor)
  }
  rounded(.024,.052,.15,.023,black,.72,.37,0)
  // Wheels with inset radial hubs, rubber shoulders and instanced tread.
  const wheelGeometry=new THREE.CylinderGeometry(.278,.278,.14,48)
  const hubGeometry=new THREE.CylinderGeometry(.218,.218,.151,48)
  const capGeometry=new THREE.CylinderGeometry(.058,.058,.16,32)
  const spokeGeometry=new THREE.BoxGeometry(.003,.39,.003)
  const treadGeometry=new THREE.BoxGeometry(.012,.004,.065)
  const fenderShape=new THREE.Shape()
  fenderShape.absarc(0,0,.316,0,Math.PI,false)
  fenderShape.lineTo(-.291,0);fenderShape.absarc(0,0,.291,Math.PI,0,true);fenderShape.closePath()
  const fenderGeometry=new THREE.ExtrudeGeometry(fenderShape,{depth:.16,bevelEnabled:true,bevelThickness:.008,bevelSize:.008,bevelSegments:2,steps:1,curveSegments:32})
  for(const x of [-.48,.48])for(const z of [-.52,.52]){
    const wheel=new THREE.Group();wheel.position.set(x,.28,z);group.add(wheel)
    for(const [geo,mat] of [[wheelGeometry,rubber],[hubGeometry,black],[capGeometry,chassis]] as const){
      const m=new THREE.Mesh(geo,mat);m.rotation.x=Math.PI/2;wheel.add(m)
    }
    const ring=new THREE.Mesh(new THREE.TorusGeometry(.225,.005,6,48),trim);ring.position.z=Math.sign(z)*.078;wheel.add(ring)
    for(let i=0;i<8;i++){
      const spoke=new THREE.Mesh(spokeGeometry,trim);spoke.position.z=Math.sign(z)*.079;spoke.rotation.z=i*Math.PI/8;wheel.add(spoke)
    }
    const treads=new THREE.InstancedMesh(treadGeometry,rubber,96)
    const dummy=new THREE.Object3D()
    for(let i=0;i<48;i++)for(let side=0;side<2;side++){
      const a=i*Math.PI/24
      dummy.position.set(Math.cos(a)*.279,Math.sin(a)*.279,(side-.5)*.065)
      dummy.rotation.set(0,0,a-Math.PI/2);dummy.updateMatrix();treads.setMatrixAt(i*2+side,dummy.matrix)
    }
    wheel.add(treads)
    const fender=new THREE.Mesh(fenderGeometry,silver);fender.position.set(x,.28,z-.08);group.add(fender)
  }
  const anchors={sensing:new THREE.Object3D(),carrying:new THREE.Object3D(),base:new THREE.Object3D()}
  anchors.sensing.position.set(.73,1.07,.03);anchors.carrying.position.set(-.25,1.30,-.12);anchors.base.position.set(.46,.30,.61)
  group.add(...Object.values(anchors))
  group.traverse(object=>{if(object instanceof THREE.Mesh){object.castShadow=true;object.receiveShadow=true}})
  return {group,anchors}
}
