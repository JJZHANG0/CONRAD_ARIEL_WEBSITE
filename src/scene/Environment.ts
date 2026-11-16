import * as THREE from 'three'
import { createSceneKit, batchScenery } from './SceneKit'
import { createTree, createBus, createLamp } from './WorldAssets'
import { createLifeScenes } from './LifeScenes'
import { COLORS, mulberry32, setShadows } from './palette'

export type JourneyWorld = {
  group:THREE.Group
  bus:THREE.Group
  treeOccluder:THREE.Group
  gate:THREE.Group
  lampGlow:THREE.MeshStandardMaterial
  zones:THREE.Group[]
  update:(progress:number,time:number,reduced:boolean,stage:number)=>void
  translateLabels:(t:(key:string)=>string)=>void
  dispose:()=>void
}

export function createJourneyWorld(quality:'high'|'low'):JourneyWorld {
  const low=quality==='low', kit=createSceneKit(low), group=new THREE.Group(),random=mulberry32(240519)
  const {box,mat}=kit
  const ground=kit.mesh(group,kit.geometry('ground',()=>new THREE.PlaneGeometry(140,70)),mat(COLORS.soil,.98),20,-.035,-8,false)
  ground.rotation.x=-Math.PI/2
  box(group,[58,.07,3.3],mat(COLORS.path,.96),[19,0,0],.025,false)
  for(const z of [-1.69,1.69])box(group,[58,.10,.09],'#ded8ca',[19,.025,z],.02,false)
  // Common trees and the established two transition landmarks join all five places.
  const treeOccluder=createTree(random,1.1);treeOccluder.position.set(6.65,0,.45);setShadows(treeOccluder);group.add(treeOccluder)
  const gate=new THREE.Group()
  for(const z of [-1.45,1.45])box(gate,[.42,2.6,.42],'#c8c3b8',[0,1.3,z],.04)
  box(gate,[.46,.34,3.3],'#c8c3b8',[0,2.55,0],.04);gate.position.x=15.3;group.add(gate)
  // Bridge column retains the later occlusion rhythm; trees stay behind the walking corridor.
  box(group,[.32,3.0,.32],'#a8b2ab',[23.22,1.5,1.4],.04)
  const tree=createTree(random,.95);tree.position.set(28.2,0,-2.3);setShadows(tree);group.add(tree)
  const lampGlow=new THREE.MeshStandardMaterial({color:'#d7e4de',emissive:'#cce9ee',emissiveIntensity:.2,roughness:.4})
  for(const x of [16,20,32.7]){const lamp=createLamp(lampGlow);lamp.position.set(x,0,-1.95);group.add(lamp)}
  // Shared distant canopy: low-detail and never a real-time shadow caster.
  for(let i=0;i<(low?7:11);i++){
    const hill=kit.mesh(group,kit.geometry('farCanopy',()=>new THREE.IcosahedronGeometry(1,1)),mat('#89958d',.98),-5+i*5.0,.7,-19-random()*6,false)
    hill.scale.set(3.3+random(),1.5,2.5)
  }
  batchScenery(group)
  const life=createLifeScenes(low,lampGlow);life.groups.forEach(g=>group.add(g))
  const bus=createBus();setShadows(bus,false,true);bus.position.set(22.4,-.01,-5.3);group.add(bus)
  return {group,bus,treeOccluder,gate,lampGlow,zones:life.groups,translateLabels:life.translateLabels,
    update(progress,time,reduced,stage){
      life.update(progress,time,reduced,stage)
      // Parked in its own bay behind the shelter, clear of the shop and crossing.
      bus.visible=stage>=1&&stage<=3
    },
    dispose(){life.dispose();kit.dispose()},
  }
}
