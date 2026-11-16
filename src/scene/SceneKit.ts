import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

/** Per-mount, shared palette/geometry library. All assets are original procedural models. */
export function createSceneKit(low: boolean) {
  const labelUpdates: ((t: (key: string) => string) => void)[] = []
  const geometries = new Map<string, THREE.BufferGeometry>()
  const materials = new Map<string, THREE.MeshStandardMaterial>()
  const textures: THREE.Texture[] = []
  function geometry(key: string, make: () => THREE.BufferGeometry) {
    if (!geometries.has(key)) geometries.set(key, make())
    return geometries.get(key)!
  }
  function mat(color: string, roughness = .88, metalness = 0) {
    const key = `${color}/${roughness}/${metalness}`
    if (!materials.has(key)) materials.set(key, new THREE.MeshStandardMaterial({color,roughness,metalness}))
    return materials.get(key)!
  }
  function mesh(parent: THREE.Object3D, geo: THREE.BufferGeometry, material: THREE.Material, x=0,y=0,z=0, shadow=true) {
    const object = new THREE.Mesh(geo,material)
    object.position.set(x,y,z);object.castShadow=shadow;object.receiveShadow=true;parent.add(object)
    return object
  }
  function box(parent: THREE.Object3D, size: [number,number,number], color: string|THREE.Material, position: [number,number,number], radius=.025, shadow=true) {
    const key=`box/${size}/${radius}`
    return mesh(parent,geometry(key,()=>radius?new RoundedBoxGeometry(...size,2,radius):new THREE.BoxGeometry(...size)), typeof color==='string'?mat(color):color,...position,shadow)
  }
  function ball(parent: THREE.Object3D, size: [number,number,number], color: string|THREE.Material, position: [number,number,number], shadow=true) {
    const object=mesh(parent,geometry('sphere',()=>new THREE.SphereGeometry(1,low?10:14,low?7:10)),typeof color==='string'?mat(color):color,...position,shadow)
    object.scale.set(...size);return object
  }
  function tube(parent: THREE.Object3D, points: number[][], radius: number, color: string|THREE.Material, shadow=true) {
    const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p as [number,number,number])))
    return mesh(parent,geometry(`tube/${points}/${radius}`,()=>new THREE.TubeGeometry(curve,Math.max(8,points.length*4),radius,low?6:8,false)),typeof color==='string'?mat(color):color,0,0,0,shadow)
  }
  function rod(parent: THREE.Object3D, a: number[], b: number[], radius: number, color: string|THREE.Material, shadow=true) {
    const from=new THREE.Vector3(...a as [number,number,number]), to=new THREE.Vector3(...b as [number,number,number]), direction=to.clone().sub(from)
    const object=mesh(parent,geometry('cylinder',()=>new THREE.CylinderGeometry(1,1,1,low?8:12)),typeof color==='string'?mat(color):color,0,0,0,shadow)
    object.scale.set(radius,direction.length(),radius);object.position.copy(from.add(to).multiplyScalar(.5));object.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),direction.normalize());return object
  }
  function torus(parent: THREE.Object3D, radius: number, thickness: number, color: string, position: [number,number,number]) {
    return mesh(parent,geometry(`torus/${radius}/${thickness}`,()=>new THREE.TorusGeometry(radius,thickness,6,low?16:24)),mat(color),...position)
  }
  function label(parent: THREE.Object3D, text: string, width: number, height: number, pos: [number,number,number], bg='#344b4d', fg='#f1ead9') {
    const canvas=document.createElement('canvas');canvas.width=512;canvas.height=128
    const ctx=canvas.getContext('2d')!
    const draw=(value:string)=>{ctx.fillStyle=bg;ctx.fillRect(0,0,512,128);ctx.fillStyle=fg;ctx.font='500 45px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(value,256,66,480)}
    draw(text)
    const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;textures.push(map)
    labelUpdates.push(t=>{draw(t(text));map.needsUpdate=true})
    const material=new THREE.MeshStandardMaterial({map,roughness:.92})
    return mesh(parent,geometry(`plane/${width}/${height}`,()=>new THREE.PlaneGeometry(width,height)),material,...pos,false)
  }
  function plant(parent: THREE.Object3D, x:number,z:number, scale=1) {
    const group=new THREE.Group();group.position.set(x,.04,z);group.scale.setScalar(scale);parent.add(group)
    box(group,[.45,.30,.45],'#bbafa0',[0,.15,0],.06)
    for(let i=0;i<5;i++){
      const angle=i*2.4, leaf=ball(group,[.06,.32,.10],i%2?'#6d826a':'#8a9879',[Math.cos(angle)*.09,.49,Math.sin(angle)*.09],false)
      leaf.rotation.z=Math.cos(angle)*.35;leaf.rotation.x=Math.sin(angle)*.4
    }
    return group
  }
  function bicycle(parent: THREE.Object3D, x:number,z:number, scale=1,color='#9f6252') {
    const group=new THREE.Group();group.position.set(x,.035,z);group.scale.setScalar(scale);parent.add(group)
    for(const side of [-1,1]){
      torus(group,.29,.027,'#3e4647',[side*.49,.31,0]);torus(group,.245,.010,'#9aa3a0',[side*.49,.31,0])
      for(let i=0;i<6;i++){const a=i*Math.PI/3;rod(group,[side*.49,.31,0],[side*.49+Math.cos(a)*.25,.31+Math.sin(a)*.25,0],.006,'#bec4bb',false)}
    }
    for(const [a,b] of [[[.49,.31,0],[.25,.80,0]],[[.25,.80,0],[-.20,.74,0]],[[-.20,.74,0],[-.49,.31,0]],[[-.49,.31,0],[0,.31,0]],[[0,.31,0],[.25,.80,0]],[[0,.31,0],[-.20,.74,0]]])rod(group,a,b,.025,color)
    rod(group,[-.20,.72,0],[-.20,.88,0],.018,'#626968');box(group,[.21,.045,.14],'#424d4b',[-.21,.88,0],.02)
    tube(group,[[.25,.79,0],[.29,.96,0],[.37,1.0,.12],[.37,1.0,-.12]],.018,'#52645e')
    rod(group,[0,.31,-.12],[0,.31,.12],.018,'#566362');return group
  }
  function fence(parent:THREE.Object3D,x:number,z:number,length:number,height=.7,color='#8d9b91') {
    for(let i=0;i<=Math.floor(length/.5);i++)box(parent,[.045,height,.045],color,[x+i*.5,height/2,z],.01)
    for(const y of [.22,height-.1])box(parent,[length,.04,.045],color,[x+length/2,y,z],.01)
  }
  return {low,geometry,mat,mesh,box,ball,tube,rod,torus,label,plant,bicycle,fence,
    translateLabels(t:(key:string)=>string){labelUpdates.forEach(update=>update(t))},
    dispose(){geometries.forEach(g=>g.dispose());textures.forEach(t=>t.dispose())},
  }
}
export type SceneKit = ReturnType<typeof createSceneKit>

/** Merge static scenery per material/shadow policy. Animated subtrees opt out. */
export function batchScenery(root:THREE.Group) {
  root.updateMatrixWorld(true)
  const inverse=new THREE.Matrix4().copy(root.matrixWorld).invert()
  const buckets=new Map<string,{material:THREE.Material;cast:boolean;receive:boolean;geometries:THREE.BufferGeometry[]}>()
  const originals:THREE.Mesh[]=[]
  function visit(object:THREE.Object3D) {
    if(object.userData.animated)return
    if(object instanceof THREE.Mesh && !Array.isArray(object.material)) {
      const key=`${object.material.uuid}/${object.castShadow}/${object.receiveShadow}`
      if(!buckets.has(key))buckets.set(key,{material:object.material,cast:object.castShadow,receive:object.receiveShadow,geometries:[]})
      const transformed=object.geometry.clone().applyMatrix4(new THREE.Matrix4().multiplyMatrices(inverse,object.matrixWorld))
      const g=transformed.index?transformed.toNonIndexed():transformed
      if(g!==transformed)transformed.dispose()
      // Every merged surface uses the same attribute set; UVs are kept for signs.
      if(!g.getAttribute('uv'))g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(g.getAttribute('position').count*2),2))
      buckets.get(key)!.geometries.push(g);originals.push(object)
    }
    object.children.forEach(visit)
  }
  root.children.forEach(visit)
  for(const bucket of buckets.values()) {
    const geometry=mergeGeometries(bucket.geometries,false)
    bucket.geometries.forEach(g=>g.dispose())
    if(!geometry)throw new Error('Scenery geometry attributes do not match')
    const mesh=new THREE.Mesh(geometry,bucket.material);mesh.castShadow=bucket.cast;mesh.receiveShadow=bucket.receive;root.add(mesh)
  }
  originals.forEach(mesh=>mesh.removeFromParent())
}
