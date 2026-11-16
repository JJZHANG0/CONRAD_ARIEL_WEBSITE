import * as THREE from 'three'
import { COLORS, setShadows } from './palette'

export type JourneyAge = 'child' | 'adolescent' | 'young' | 'midlife' | 'older'
type Profile = {
  height: number; head: number; hip: number; shoulder: number; width: number
  depth: number; leg: number; arm: number; step: number; lift: number; lean: number
  coat: string; hair: string
}
// Dimensions in metres, not a scaled adult. Shared face, parting and ice-blue neckwear.
export const profiles: Record<JourneyAge, Profile> = {
  child: { height: 1.16, head: .24, hip: .55, shoulder: .85, width: .145, depth: .105, leg: .2435, arm: .175, step: .30, lift: .06, lean: 0, coat: '#29415a', hair: COLORS.hair },
  adolescent: { height: 1.48, head: .238, hip: .76, shoulder: 1.165, width: .166, depth: .105, leg: .3485, arm: .233, step: .41, lift: .065, lean: 0, coat: '#263e55', hair: COLORS.hair },
  young: { height: 1.72, head: .24, hip: .90, shoulder: 1.395, width: .194, depth: .126, leg: .4185, arm: .28, step: .48, lift: .065, lean: -.012, coat: '#1c3049', hair: COLORS.hair },
  midlife: { height: 1.68, head: .245, hip: .865, shoulder: 1.345, width: .202, depth: .139, leg: .401, arm: .272, step: .44, lift: .055, lean: -.018, coat: '#283d50', hair: '#45464a' },
  older: { height: 1.60, head: .247, hip: .815, shoulder: 1.265, width: .19, depth: .131, leg: .376, arm: .255, step: .29, lift: .038, lean: -.115, coat: '#35495b', hair: '#c4c6c4' },
}

type Leg = { footX:number; lift:number; hip: THREE.Group; knee: THREE.Group; ankle: THREE.Group; side: number; contact: THREE.Mesh<THREE.BufferGeometry,THREE.MeshBasicMaterial> }
type Cane = { group:THREE.Group;shaft:THREE.Mesh;tip:THREE.Mesh;grip:THREE.Vector3;target:THREE.Vector3 }
type Articulation={mesh:THREE.Mesh; joint:THREE.Group; length:number; radiusX:number; radiusZ:number; reach:number; segments:number; angle:number}
type Arm = { shoulder: THREE.Group; elbow: THREE.Group }
export type JourneyCharacterRig = {
  group: THREE.Group; body: THREE.Group; head: THREE.Group; legs: Leg[]; arms: Arm[]
  profile: Profile; age: JourneyAge; baseY: number; motion: number; cane?:Cane; book?:THREE.Group; articulations:Articulation[]
}

// Elliptical lofts describe garment/anatomical silhouettes with one continuous surface.
// A row is [y, depth radius, width radius, optional front/back offset].
type Ring = [number, number, number, number?]
function loft(controlRows: Ring[], segments = 16, openStart=false, openEnd=false) {
  const rows: Ring[] = []
  // Cubic cross-section interpolation rounds shoulders, calves and jaw without
  // subdivision modifiers; straight cuffs retain their separate fabric bands.
  for (let i=0;i<controlRows.length-1;i++) {
    for (let step=0;step<3;step++) {
      const t=step/3, a=controlRows[Math.max(0,i-1)], b=controlRows[i], c=controlRows[i+1], d=controlRows[Math.min(controlRows.length-1,i+2)]
      const row: Ring=[THREE.MathUtils.lerp(b[0],c[0],t),0,0,0]
      for (const axis of [1,2,3] as const) {
        const av=a[axis]||0,bv=b[axis]||0,cv=c[axis]||0,dv=d[axis]||0
        row[axis]=.5*((2*bv)+(-av+cv)*t+(2*av-5*bv+4*cv-dv)*t*t+(-av+3*bv-3*cv+dv)*t*t*t)
      }
      rows.push(row)
    }
  }
  rows.push(controlRows[controlRows.length-1])
  const vertices: number[] = [], indices: number[] = []
  for (const [y, rx, rz, cx = 0] of rows) {
    for (let j = 0; j < segments; j++) {
      const a = j / segments * Math.PI * 2
      vertices.push(cx + Math.cos(a) * rx, y, Math.sin(a) * rz)
    }
  }
  for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < segments; j++) {
    const a = i * segments + j, b = i * segments + (j + 1) % segments
    indices.push(a, a + segments, b, b, a + segments, b + segments)
  }
  // End caps keep cuffs/soles closed without pinching visible side normals.
  for (const end of [0, rows.length - 1]) {
    if((end===0&&openStart)||(end>0&&openEnd))continue
    const r = rows[end], center = vertices.length / 3
    vertices.push(r[3] || 0, r[0], 0)
    for (let j = 0; j < segments; j++) {
      const a = end * segments + j, b = end * segments + (j + 1) % segments
      indices.push(center, end === 0 ? b : a, end === 0 ? a : b)
    }
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3))
  if (rows[rows.length - 1][0] < rows[0][0]) {
    for (let i=0;i<indices.length;i+=3) [indices[i+1],indices[i+2]]=[indices[i+2],indices[i+1]]
  }
  geometry.setIndex(indices); geometry.computeVertexNormals()
  return geometry
}

// Owned by one journey mount: five ages share resources; disposal is once per mount.
export function createCharacterResources(low = false) {
  const geometries = new Map<string, THREE.BufferGeometry>()
  const materials = new Map<string, THREE.MeshStandardMaterial>()
  const textures: THREE.Texture[] = []
  const segments = low ? 12 : 20
  const geometry = (key: string, make: () => THREE.BufferGeometry) => {
    if (!geometries.has(key)) geometries.set(key, make())
    return geometries.get(key)!
  }
  const material = (color: string, roughness: number, kind = 'cloth') => {
    const key = `${color}/${roughness}/${kind}`
    if (!materials.has(key)) materials.set(key, new THREE.MeshStandardMaterial({
      color, roughness, metalness: 0,
      ...(kind === 'skin' ? { roughness: .72 } : {}),
    }))
    return materials.get(key)!
  }
  const sphere = geometry('sphere', () => new THREE.SphereGeometry(1, segments, low ? 10 : 14))
  const contactSize = 64, pixels = new Uint8Array(contactSize * contactSize * 4)
  for (let y = 0; y < contactSize; y++) for (let x = 0; x < contactSize; x++) {
    const d = Math.hypot((x + .5) / contactSize * 2 - 1, (y + .5) / contactSize * 2 - 1)
    const i = (y * contactSize + x) * 4
    pixels[i] = 25; pixels[i + 1] = 31; pixels[i + 2] = 38
    pixels[i + 3] = Math.round(Math.pow(Math.max(0, 1 - d), 2) * 85)
  }
  const shadow = new THREE.DataTexture(pixels, contactSize, contactSize)
  shadow.needsUpdate = true; textures.push(shadow)
  return { geometry, material, sphere, shadow, segments,
    mutableGeometry:()=>geometry(`mutable-${geometries.size}`,()=>new THREE.BufferGeometry()),
    dispose() { geometries.forEach(g => g.dispose()); materials.forEach(m => m.dispose()); textures.forEach(t => t.dispose()) },
  }
}
export type CharacterResources = ReturnType<typeof createCharacterResources>

export function createJourneyCharacter(age: JourneyAge, resources: CharacterResources, withCane=false, protagonist=false): JourneyCharacterRig {
  const running=protagonist && age==='young', studying=protagonist && age==='adolescent'
  const p = profiles[age], group = new THREE.Group(), body = new THREE.Group(), head = new THREE.Group()
  group.name = `protagonist-${age}`; group.add(body)
  const skin = resources.material(COLORS.skin, .72, 'skin')
  const lip = resources.material('#985f50', .87)
  const hair = resources.material(p.hair, .84, 'hair')
  const hairLight = resources.material(age === 'older' ? '#e0dfd6' : age === 'midlife' ? '#82817d' : '#45454a', .86)
  const coat = resources.material(p.coat, .94)
  const seam = resources.material(age === 'older' ? '#506171' : '#3a5065', .96)
  const pants = resources.material(age === 'child' ? '#465563' : '#3b424c', .98)
  const ice = resources.material(COLORS.iceBlue, .96)
  const sole = resources.material('#697276', .95)
  const shoe = resources.material('#252e38', .71, 'leather')
  const eye = resources.material('#302e2d', .88)
  const mesh = (parent: THREE.Object3D, geometry: THREE.BufferGeometry, mat: THREE.Material, x=0, y=0, z=0) => {
    const object = new THREE.Mesh(geometry, mat); object.position.set(x,y,z); parent.add(object); return object
  }
  const ellipsoid = (parent: THREE.Object3D, mat: THREE.Material, x: number,y: number,z: number,rx: number,ry: number,rz: number) => {
    const object = mesh(parent, resources.sphere, mat, x,y,z); object.scale.set(rx,ry,rz); return object
  }
  const shape = (parent: THREE.Object3D, name: string, rows: Ring[], mat: THREE.Material, x=0,y=0,z=0) => {
    const openStart=['foreSleeve','shin'].includes(name)
    const openEnd=(!running&&['upperSleeve','thigh'].includes(name))||['upperArm','bareThigh'].includes(name)
    const geometry=resources.geometry(`${age}/${running?'running':'everyday'}/${name}`,()=>loft(rows,resources.segments,openStart,openEnd))
    const object=mesh(parent,geometry,mat,x,y,z);object.name=name;return object
  }
  const articulations:Articulation[]=[]
  const jointSurface=(parent:THREE.Group,joint:THREE.Group,length:number,width:number,mat:THREE.Material)=>{
    const geometry=resources.mutableGeometry(),segments=resources.segments,indices:number[]=[]
    geometry.setAttribute('position',new THREE.BufferAttribute(new Float32Array(7*segments*3),3).setUsage(THREE.DynamicDrawUsage))
    for(let row=0;row<6;row++)for(let j=0;j<segments;j++){
      const a=row*segments+j,b=row*segments+(j+1)%segments
      indices.push(a,b,a+segments,b,b+segments,a+segments)
    }
    geometry.setIndex(indices)
    const object=mesh(parent,geometry,mat);object.name='continuous-joint'
    articulations.push({mesh:object,joint,length,radiusX:width*.75,radiusZ:width*.77,reach:width*.88,segments,angle:Infinity})
  }
  const h = p.shoulder - p.hip
  const hem = age === 'older' ? -.08 : age === 'midlife' ? -.015 : -.035
  shape(body,'jacket',[
    [p.hip+hem,p.depth*.90,p.width*.82], [p.hip+hem+.025,p.depth,p.width*.88],
    [p.hip+h*.25,p.depth*.92,p.width*.78], [p.hip+h*.52,p.depth*.90,p.width*.77],
    [p.hip+h*.76,p.depth*1.04,p.width*.94,.006], [p.shoulder-.025,p.depth*.89,p.width],
    [p.shoulder+.025,p.depth*.68,p.width*.78], [p.shoulder+.058,.049,.062],
  ],coat)
  shape(body,'hem',[[p.hip+hem,.91*p.depth,p.width*.83],[p.hip+hem+.018,p.depth*1.015,p.width*.89]],seam)
  ellipsoid(body,pants,0,p.hip-.006,0,p.depth*.85,.105,p.width*.79)
  // Narrow zip, inset pocket welts and shaped neck opening, visible at the homepage scale.
  shape(body,'zip',[[p.hip+hem+.04,.003,.006],[p.shoulder-.025,.003,.006]],seam,p.depth+.002)
  for (const s of [-1,1]) {
    const pocket = ellipsoid(body,seam,p.depth*.87,p.hip+h*.25,s*p.width*.57,.008,.055,.008)
    pocket.rotation.x=s*.35
  }
  shape(body,'neck',[[p.shoulder+.025,.047,.049],[p.height-p.head+.04,.048,.047]],skin)
  const collar = mesh(body, resources.geometry(`${age}/collar`,()=>new THREE.TorusGeometry(.062,.018,8,24)),ice,0,p.shoulder+.05)
  collar.rotation.x = Math.PI/2
  const scarf = shape(body,'scarf',[[0,.014,.025],[.09,.018,.029],[.15,.012,.022]],ice,p.depth*.84,p.shoulder-.10,.04)
  scarf.rotation.z = -.12
  if(running) { scarf.visible=false; collar.scale.setScalar(.84) }
  if (age === 'midlife') {
    scarf.scale.y = .36; scarf.position.y = p.shoulder - .025
    for(const side of [-1,1]) {
      const panel = shape(body, 'sportPanel', [[p.hip+.03,.006,.014],[p.shoulder-.04,.006,.019]],ice,p.depth*.74,0,side*p.width*.72)
      panel.rotation.x = side*.025
    }
  }
  if (age === 'child') {
    // Soft hood and broad front pocket read as children's outerwear.
    ellipsoid(body,coat,-.055,p.shoulder+.025,0,.085,.055,.105)
    shape(body,'hoodLining',[[p.shoulder+.012,.025,.079],[p.shoulder+.041,.026,.081]],seam,-.09)
    shape(body,'kangarooPocket',[[p.hip+.055,.008,.070],[p.hip+.12,.012,.080],[p.hip+.135,.008,.066]],seam,p.depth*.96)
  }
  if (age === 'older') {
    for(const side of [-1,1]) {
      const lapel=shape(body,'lapel',[[0,.006,.009],[.12,.009,.029],[.21,.008,.034],[.26,.005,.010]],seam,p.depth*.96,p.shoulder-.25,side*.063)
      lapel.rotation.x=-side*.16
    }
  }
  // Rounded jaw, temples and modest features. Facing +X is the existing scene convention.
  head.position.set(.008,p.height-p.head*.49,0); body.add(head)
  const r = p.head
  shape(head,'face',[
    [-r*.49,.035,.040,.018],[-r*.43,age==='older'?.060:.067,age==='child'?.074:age==='older'?.060:.067,.016],[-r*.27,.090,age==='child'?.097:age==='older'?.085:.092,.004],
    [-r*.04,.100,.101,0],[r*.20,.098,.099,-.006],[r*.37,.075,.080,-.009],[r*.45,.032,.037,-.008],
  ],skin)
  const nose = ellipsoid(head,skin,.099,-r*.07,0,.025,.027,.019)
  nose.rotation.z=.14
  for (const s of [-1,1]) {
    ellipsoid(head,skin,-.004,-r*.06,s*.101,.024,.034,.017)
    ellipsoid(head,eye,.089,r*.025,s*.056,.008,.007,.010)
    const brow = ellipsoid(head,hair,.088,r*.095,s*.056,.007,.004,.019)
    brow.rotation.x=s*.10
  }
  ellipsoid(head,lip,.087,-r*.265,0,.006,.005,.030)
  // Continuous asymmetrical hair shell: higher forehead, lower nape, a shared side part.
  const hairGeometry = resources.geometry(`${age}/hair`,()=> {
    const geo = new THREE.SphereGeometry(1,resources.segments,12,0,Math.PI*2,0,Math.PI*.72)
    const pos = geo.attributes.position
    for(let i=0;i<pos.count;i++) {
      const x=pos.getX(i), y=pos.getY(i), z=pos.getZ(i)
      const front = Math.max(0,x), back=Math.max(0,-x)
      pos.setXYZ(i,x*.108-.008, y*r*.53+.015 + front*.036-back*.018,z*.108)
    }
    geo.computeVertexNormals(); return geo
  })
  mesh(head,hairGeometry,hair)
  const sweep = ellipsoid(head,hair,-.002,r*.36,.035,.098,.047,.078)
  sweep.rotation.x=-.18
  if(age==='child') {
    ellipsoid(head,hair,-.087,-.015,0,.045,.085,.095)
  } else if(age==='older') {
    ellipsoid(head,hair,-.109,-.03,0,.047,.052,.062)
  } else {
    const tail = shape(head,'ponytail',[[0,.018,.023],[-.06,.033,.036],[-.15,.026,.029],[-.23,.009,.012]],hair,-.105,-.01)
    tail.rotation.z=-.20
    ellipsoid(head,ice,-.116,-.012,0,.030,.015,.034)
  }
  // Grey temple panels change the silhouette/read without drawing dense wrinkles.
  if(age==='midlife'||age==='older') for(const s of [-1,1]) {
    const temple = ellipsoid(head,hairLight,-.008,.015,s*.103,.045,.049,.008)
    temple.rotation.z=.25
  }
  const arms: Arm[] = []
  for(const side of [1,-1]) {
    const shoulder = new THREE.Group(), elbow = new THREE.Group()
    shoulder.position.set(0,p.shoulder-.025,side*(p.width+.015)); body.add(shoulder)
    const length=p.arm, width=age==='child'?.046:age==='adolescent'?.048:.058
    // Overlapping anatomical joint volume closes the inside bend at every pose.
    // It is deliberately smaller than the sleeve, so it never reads as a ball joint.
    shape(shoulder,'upperSleeve',[[.045,.003,.004],[.025,width*.62,width*.65],[0,width,width],[-length*.35,width*.97,width*.94],[-length*(running?.5:.70),width*.8,width*.82],[running?-length*.53:-length+width*.88,width*.75,width*.77]],coat)
    if(running)shape(shoulder,'upperArm',[[-length*.45,width*.72,width*.73],[-length*.75,width*.70,width*.72],[-length+width*.88,width*.75,width*.77]],skin)
    elbow.position.y=-length; shoulder.add(elbow)
    jointSurface(shoulder,elbow,length,width,running?skin:coat)
    shape(elbow,'foreSleeve',[[-width*.88,width*.75,width*.77],[-length*.35,width*.80,width*.79],[-length*.82,width*.63,width*.66],[-length*.94,width*.61,width*.64]],running?skin:coat)
    if(!running)shape(elbow,'cuff',[[-length*.84,width*.65,width*.68],[-length*.94,width*.65,width*.68]],seam)
    // Single tapered palm with a tucked thumb, not a spherical mitten.
    shape(elbow,'palm',[[0,.026,.028],[-.025,.028,.035],[-.067,.023,.031],[-.086,.015,.021]],skin,0,-length*.92)
    ellipsoid(elbow,skin,.027,-length*.92-.035,-side*.014,.016,.031,.018)
    shoulder.rotation.x=side*.055
    if(age==='young' && side===1) {
      const band=mesh(elbow,resources.geometry('watchBand',()=>new THREE.TorusGeometry(width*.65,.007,6,16)),shoe,0,-length*.82)
      band.rotation.x=Math.PI/2
      ellipsoid(elbow,sole,0,-length*.82,width*.69,.027,.032,.008)
      ellipsoid(elbow,ice,0,-length*.82,width*.76,.020,.025,.006)
    }
    arms.push({shoulder,elbow})
  }
  const legs: Leg[]=[]
  for(const side of [1,-1]) {
    const hip=new THREE.Group(), knee=new THREE.Group(), ankle=new THREE.Group()
    hip.position.set(0,p.hip,side*p.width*.46); group.add(hip)
    const w=p.width*.46, length=p.leg
    shape(hip,'thigh',[[.036,w*.9,w*.93],[0,w,w],[-length*.32,w*.95,w*.93],[-length*(running?.59:.70),w*.80,w*.81],[running?-length*.62-.018:-length+w*.88,w*.75,w*.77]],pants)
    if(running) {
      shape(hip,'shortHem',[[-length*.59,w*.82,w*.83],[-length*.64,w*.81,w*.82]],seam)
      shape(hip,'bareThigh',[[-length*.56,w*.69,w*.71],[-length*.72,w*.73,w*.75],[-length+w*.88,w*.75,w*.77]],skin)
    }
    knee.position.y=-length; hip.add(knee)
    jointSurface(hip,knee,length,w,running?skin:pants)
    shape(knee,'shin',[[-w*.88,w*.75,w*.77],[-length*.35,w*.78,w*.75],[-length*.6,w*.66,w*.68],[-length+.012,w*.59,w*.64],[-length-.005,w*.60,w*.65]],running?skin:pants)
    shape(knee,'trouserHem',[[-length+(running?.095:.022),w*.62,w*.67],[-length-.007,w*.62,w*.67]],running?ice:seam)
    ankle.position.y=-length; knee.add(ankle)
    const shoeLength=age==='child'?.16:age==='adolescent'?.20:.23
    shape(ankle,'sole',[[-.065,shoeLength*.49,w*.81,.033],[-.05,shoeLength*.51,w*.84,.033],[-.032,shoeLength*.50,w*.82,.033]],sole)
    shape(ankle,'shoe',[[-.031,shoeLength*.49,w*.80,.033],[-.004,shoeLength*.46,w*.77,.030],[.030,shoeLength*.35,w*.69,.011],[.049,shoeLength*.20,w*.58,-.009]],shoe)
    ellipsoid(ankle,seam,.045,.029,0,.038,.006,w*.57)
    const contact = mesh(group,resources.geometry('contactPlane',()=>new THREE.PlaneGeometry(.42,.27)),new THREE.MeshBasicMaterial({map:resources.shadow,transparent:true,depthWrite:false}),0,.001,side*p.width*.46)
    contact.rotation.x=-Math.PI/2; contact.userData.contact=true
    legs.push({footX:0,lift:0,hip,knee,ankle,side,contact: contact as THREE.Mesh<THREE.BufferGeometry,THREE.MeshBasicMaterial>})
  }
  if(age==='adolescent' && !studying) {
    shape(body,'backpack',[[p.hip+.07,.05,.10],[p.hip+.11,.085,.13],[p.shoulder-.08,.085,.13],[p.shoulder-.025,.035,.09]],ice,-p.depth-.055)
    shape(body,'bagPocket',[[p.hip+.10,.012,.092],[p.hip+.25,.018,.096]],seam,-p.depth-.14)
    for(const side of [-1,1]) shape(body,'strap',[[p.hip+.17,.013,.016],[p.shoulder-.01,.016,.017]],seam,p.depth*.90,0,side*p.width*.65)
  }
  let book:THREE.Group|undefined
  if(studying) {
    book=new THREE.Group();book.name='open-study-book';body.add(book)
    book.position.set(.245,p.shoulder-.23,0)
    const pages=resources.material('#e6dfc8',.96),cover=resources.material('#7f9da7',.92)
    for(const side of [-1,1]) {
      const leaf=new THREE.Group();book.add(leaf);leaf.rotation.x=side*.12
      const board=mesh(leaf,resources.geometry('bookCover',()=>new THREE.BoxGeometry(.24,.012,.18)),cover,0,0,side*.09)
      board.castShadow=true
      mesh(leaf,resources.geometry('bookPages',()=>new THREE.BoxGeometry(.22,.022,.165)),pages,0,.015,side*.087)
      for(let line=0;line<5;line++)mesh(leaf,resources.geometry('bookLine',()=>new THREE.BoxGeometry(.007,.001,.115)),seam,-.07+line*.031,.027,side*.087)
    }
  }
  let cane:Cane|undefined
  if(withCane && age==='older') {
    const caneGroup=new THREE.Group();group.add(caneGroup)
    const caneMaterial=resources.material('#716554',.65,'cane')
    const shaft=mesh(caneGroup,resources.geometry('caneShaft',()=>new THREE.CylinderGeometry(.013,.011,1,10)),caneMaterial)
    const gripCurve=new THREE.CatmullRomCurve3([new THREE.Vector3(-.065,0,0),new THREE.Vector3(.04,0,0),new THREE.Vector3(.06,-.025,0),new THREE.Vector3(.015,-.065,0)])
    mesh(caneGroup,resources.geometry('caneHandle',()=>new THREE.TubeGeometry(gripCurve,12,.018,8,false)),shoe)
    const tip=mesh(caneGroup,resources.geometry('caneTip',()=>new THREE.CylinderGeometry(.023,.025,.035,10)),shoe)
    cane={group:caneGroup,shaft,tip,grip:new THREE.Vector3(),target:new THREE.Vector3()}
  }
  setShadows(group)
  group.traverse(o=> { if(o.userData.contact) {o.castShadow=false; o.receiveShadow=false} })
  group.position.y=.035
  const rig={group,body,head,legs,arms,profile:p,age,baseY:.035,motion:0,cane,book,articulations}
  animateJourneyCharacter(rig,0,0,0,true,1/60)
  return rig
}

// Deterministic phase integrates distance through the existing stage positions.
// At each boundary phase is continuous; each age has its own stride length.
export function journeyGaitPhase(x: number, stage: number) {
  const starts=[0,6.35,14.35,22.3,28.2]
  const ages: JourneyAge[]=['child','adolescent','young','midlife','older']
  let phase=0
  for(let i=0;i<stage;i++) phase+=(starts[i+1]-starts[i])*Math.PI/profiles[ages[i]].step
  return phase+(x-starts[stage])*Math.PI/profiles[ages[stage]].step
}

export function animateJourneyCharacter(rig: JourneyCharacterRig, phase: number, speed: number, time: number, reduced=false, dt=1/60, runBlend=0) {
  const p=rig.profile,run=reduced?0:THREE.MathUtils.clamp(runBlend,0,1)
  const target=reduced?0:THREE.MathUtils.clamp(speed/.12,0,1)
  rig.motion=THREE.MathUtils.lerp(rig.motion,target,1-Math.exp(-dt*12))
  const amount=rig.motion,duty=THREE.MathUtils.lerp(.5,.38,run),span=2*duty*p.step
  rig.group.position.y=rig.baseY
  // Rotate the torso about the pelvis, not the ground origin: shoulders stay connected.
  const lean=p.lean-run*.10*amount
  rig.body.rotation.z=lean
  rig.body.position.x=Math.sin(lean)*p.hip
  rig.body.rotation.y=Math.sin(phase)*.022*amount
  rig.head.rotation.y=reduced?0:Math.sin(time*.45)*.025
  rig.head.rotation.z=rig.age==='older'?.055:0
  let hipY=p.hip-run*.018*amount
  rig.legs.forEach((leg,index)=>{
    const cycle=((phase+(index?Math.PI:0))%(Math.PI*2)+Math.PI*2)%(Math.PI*2)/(Math.PI*2)
    const stance=cycle<duty,t=stance?cycle/duty:(cycle-duty)/(1-duty)
    leg.footX=(stance?.5-t:-.5+t)*span*amount
    leg.lift=stance?0:Math.sin(t*Math.PI)**2*THREE.MathUtils.lerp(p.lift,.20,run)*amount
    hipY=Math.min(hipY,.065+leg.lift+Math.sqrt((2*p.leg-.001)**2-leg.footX**2))
  })
  // A short flight interval and more knee recovery distinguish jogging from fast walking.
  const flight=Math.min(rig.legs[0].lift,rig.legs[1].lift)*run
  hipY+=flight*.35
  rig.body.position.y=hipY-p.hip+p.hip*(1-Math.cos(lean))+(reduced?0:Math.sin(time*1.5)*.0015*(1-amount))
  rig.legs.forEach((leg,index)=>{
    leg.hip.position.y=hipY
    leg.contact.position.x=leg.footX
    leg.contact.material.opacity=Math.max(.15,1-leg.lift/.20*3)
    const dy=hipY-.065-leg.lift
    const distance=Math.min(Math.hypot(leg.footX,dy),2*p.leg-.0001)
    const bend=Math.acos(THREE.MathUtils.clamp(distance/(2*p.leg),-1,1))
    const angle=Math.atan2(leg.footX,dy)
    leg.hip.rotation.z=angle+bend
    leg.knee.rotation.z=-2*bend
    leg.ankle.rotation.z=-leg.hip.rotation.z-leg.knee.rotation.z
    const arm=rig.arms[index],restElbow=rig.age==='midlife'?.43:.16
    const elbow=THREE.MathUtils.lerp(restElbow,1.13,run*amount)
    // Same-side arm opposes the actual foot excursion. The old sine was 90° out of phase.
    arm.shoulder.rotation.z=-leg.footX/span*THREE.MathUtils.lerp(.76,1.12,run)-elbow*.42
    arm.shoulder.rotation.x=leg.side*.055
    arm.elbow.rotation.z=elbow+Math.max(0,-leg.footX/span)*.12*amount
  })
  if(rig.cane)updateCane(rig)
  updateJourneyJoints(rig)
}

function updateCane(rig:JourneyCharacterRig) {
  const cane=rig.cane!,p=rig.profile,arm=rig.arms[0],opposite=rig.legs[1]
  // The cane advances with the opposite leg; in stance its tip stays planted in world space.
  rig.group.updateMatrixWorld(true)
  cane.target.set(.18+opposite.footX,.83+opposite.lift*.3,p.width+.015)
  rig.group.localToWorld(cane.target);rig.body.worldToLocal(cane.target);cane.target.sub(arm.shoulder.position)
  const upper=p.arm,lower=p.arm*.92+.035,dx=cane.target.x,dy=-cane.target.y
  const distance=THREE.MathUtils.clamp(Math.hypot(dx,dy),.01,upper+lower-.001)
  const alpha=Math.acos(THREE.MathUtils.clamp((upper*upper+distance*distance-lower*lower)/(2*upper*distance),-1,1))
  arm.shoulder.rotation.z=Math.atan2(dx,dy)-alpha;arm.shoulder.rotation.x=0
  arm.elbow.rotation.z=Math.PI-Math.acos(THREE.MathUtils.clamp((upper*upper+lower*lower-distance*distance)/(2*upper*lower),-1,1))
  rig.group.updateMatrixWorld(true)
  cane.grip.set(0,-lower,0);arm.elbow.localToWorld(cane.grip);rig.group.worldToLocal(cane.grip)
  cane.group.position.copy(cane.grip)
  const tipHeight=.018+opposite.lift*.65,length=cane.grip.y-tipHeight
  cane.shaft.scale.y=length;cane.shaft.position.y=-length/2
  cane.tip.position.y=-length
}

export function poseJourneyGesture(rig:JourneyCharacterRig,kind:'wave'|'watch'|'chat'|'breathe',weight:number,beat:number) {
  if(weight<=0)return
  const arm=rig.arms[kind==='chat'&&rig.cane?1:0]
  const shoulder=kind==='wave'?1.65:kind==='watch'?.55:kind==='breathe'?-.25:.28
  const elbow=kind==='wave'?1.25:kind==='watch'?1.65:kind==='breathe'?.95:1.05
  arm.shoulder.rotation.z=THREE.MathUtils.lerp(arm.shoulder.rotation.z,shoulder+Math.sin(beat)*.09,weight)
  arm.elbow.rotation.z=THREE.MathUtils.lerp(arm.elbow.rotation.z,elbow,weight)
  arm.shoulder.rotation.x=THREE.MathUtils.lerp(arm.shoulder.rotation.x,kind==='watch'?-.35:.22,weight)
  rig.head.rotation.z+=weight*(kind==='watch'?-.13:Math.sin(beat)*.035)
  updateJourneyJoints(rig)
}

export function poseSlidePassenger(rig:JourneyCharacterRig,seated:number) {
  const p=rig.profile
  rig.body.rotation.z=.12*seated;rig.body.position.set(0,0,0)
  rig.legs.forEach(leg=>{
    leg.hip.position.y=p.hip;leg.hip.rotation.z=1.32*seated;leg.knee.rotation.z=-.28*seated
    leg.ankle.rotation.z=-1.04*seated;leg.contact.material.opacity=1-seated
  })
  rig.arms.forEach(arm=>{arm.shoulder.rotation.z=.55*seated;arm.elbow.rotation.z=.65*seated})
  updateJourneyJoints(rig)
}

// Two hands hold the page edges. The book and hands share the torso transform,
// so walking cannot leave the prop floating behind the wrists.
export function poseStudyBook(rig:JourneyCharacterRig) {
  if(!rig.book)return
  const p=rig.profile,upper=p.arm,lower=p.arm*.92+.035
  rig.arms.forEach(arm=>{
    const dx=.245,dy=arm.shoulder.position.y-rig.book!.position.y+.012
    const d=Math.min(Math.hypot(dx,dy),upper+lower-.001)
    arm.shoulder.rotation.x=0
    arm.shoulder.rotation.z=Math.atan2(dx,dy)-Math.acos((upper*upper+d*d-lower*lower)/(2*upper*d))
    arm.elbow.rotation.z=Math.PI-Math.acos((upper*upper+lower*lower-d*d)/(2*upper*lower))
  })
  rig.head.rotation.z=-.13
  updateJourneyJoints(rig)
}

// Seven cross-sections bridge each bend. End rings share the exact limb radii;
// their normals follow the limb axes, with no rigid caps visible at the joint.
export function updateJourneyJoints(rig:JourneyCharacterRig) {
  for(const a of rig.articulations){
    const angle=a.joint.rotation.z
    if(Math.abs(angle-a.angle)<.0001)continue
    a.angle=angle
    const position=a.mesh.geometry.getAttribute('position') as THREE.BufferAttribute
    for(let row=0;row<7;row++){
      const t=row/6,rotation=angle*THREE.MathUtils.smoothstep(t,0,1),c=Math.cos(rotation),s=Math.sin(rotation),y=a.reach*(1-2*t)
      for(let j=0;j<a.segments;j++){
        const theta=j/a.segments*Math.PI*2,x=Math.cos(theta)*a.radiusX,z=Math.sin(theta)*a.radiusZ
        position.setXYZ(row*a.segments+j,x*c-y*s,-a.length+x*s+y*c,z)
      }
    }
    position.needsUpdate=true;a.mesh.geometry.computeVertexNormals();a.mesh.geometry.computeBoundingSphere()
  }
}
