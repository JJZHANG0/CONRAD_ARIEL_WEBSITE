import { CatmullRomCurve3, MathUtils, Vector3 } from 'three'

// Shared geometry and timing keep the slide and signal choreography reversible.
export const SLIDE_POINTS=[[0,1.18,.55],[0,.95,1],[0,.3,1.55],[0,.13,1.95]] as const
export const slideCurve=new CatmullRomCurve3(SLIDE_POINTS.map(p=>new Vector3(...p)))
const slidePoint=new Vector3()
export const CROSSING_GREEN=.962
export const FOLLOW_GAP=1.65
export function playgroundFloor(x:number,z:number) {
  if(z< -3.7 && z> -4.5 && x>=3.3 && x<=5.7)return (5.7-x)/2.4*1.18
  return 0
}
type Waypoint=readonly[p:number,x:number,z:number,y?:number]
const routes:readonly(readonly Waypoint[])[]=[
  [[0,0,0],[.06,2.9,0],[.076,2.9,0],[.104,5.7,-4.1],[.132,3.3,-4.1,1.18],[.143,2.7,-3.55,1.18],[.15,2.7,-3.55,1.18],[.174,2.7,-2.15,.13],[.183,2.7,-1.85],[.2,6.35,0]],
  [[.2,6.35,0],[.4,14.35,0]],
  [[.4,14.35,0],[.437,16,0],[.458,16,0],[.58,21.5,0],[.6,22.3,0]],
  [[.6,22.3,0],[.67,24.4,0],[.697,24.4,0],[.8,28.2,0]],
  [[.8,28.2,0],[.829,29.4,0],[.861,29.7,-1.2],[.895,29.7,-1.2],[.917,31,0],[.946,34.4,0],[.966,34.4,0],[.994,39.1,0],[1,39.1,0]],
]
const starts=[0,6.35,14.35,22.3,28.2]
const strides=[.30,.41,.48,.44,.29]
// Extra excursion distance is carried across age boundaries in gait phase units.
const phaseOffsets=[0]
for(let stage=1;stage<5;stage++){
  const route=routes[stage-1]
  let length=0
  for(let i=1;i<route.length;i++)length+=Math.hypot(route[i][1]-route[i-1][1],route[i][2]-route[i-1][2],(route[i][3]||0)-(route[i-1][3]||0))
  phaseOffsets[stage]=phaseOffsets[stage-1]+(length-(starts[stage]-starts[stage-1]))/strides[stage-1]
}
export type JourneyActivity='walk'|'play-watch'|'climb'|'slide'|'reading'|'watch-check'|'jog'|'breathing'|'market-chat'|'signal-wait'|'crossing'|'rest'
export type JourneyStory={stage:number;x:number;z:number;elevation:number;seated:number;robotX:number;robotZ:number;gaitX:number;yaw:number;run:number;gesture:number;activity:JourneyActivity;groceries:boolean;green:boolean}
export function createJourneyStory():JourneyStory{return {stage:0,x:0,z:0,elevation:0,seated:0,robotX:-FOLLOW_GAP,robotZ:-.65,gaitX:0,yaw:0,run:0,gesture:0,activity:'walk',groceries:false,green:false}}
const smooth=MathUtils.smoothstep
function beat(p:number,a:number,b:number,c:number,d:number){return smooth(p,a,b)*(1-smooth(p,c,d))}
function heading(p:number,keys:readonly(readonly[number,number])[]){for(let i=1;i<keys.length;i++)if(p<=keys[i][0])return MathUtils.lerp(keys[i-1][1],keys[i][1],smooth(p,keys[i-1][0],keys[i][0]));return keys[keys.length-1][1]}
export function sampleJourneyStory(progress:number,out:JourneyStory){
  const p=MathUtils.clamp(progress,0,1),stage=Math.min(4,Math.floor(p*5)),route=routes[stage]
  let distance=0
  for(let i=0;i<route.length-1;i++){
    const a=route[i],b=route[i+1],length=Math.hypot(b[1]-a[1],b[2]-a[2],(b[3]||0)-(a[3]||0))
    if(p<=b[0]||i===route.length-2){const t=smooth(p,a[0],b[0]);out.x=MathUtils.lerp(a[1],b[1],t);out.z=MathUtils.lerp(a[2],b[2],t);out.elevation=MathUtils.lerp(a[3]||0,b[3]||0,t);distance+=length*t;break}distance+=length
  }
  out.stage=stage;out.gaitX=starts[stage]+distance+phaseOffsets[stage]*strides[stage];out.yaw=0;out.run=0;out.gesture=0;out.seated=0;out.activity='walk';out.groceries=stage===4&&p>=.891;out.green=stage===4&&p>=CROSSING_GREEN
  if(stage===0){
    out.gesture=beat(p,.052,.062,.072,.083)
    out.yaw=heading(p,[[0,0],[.055,0],[.07,.42],[.083,.97],[.098,.97],[.108,Math.PI],[.129,Math.PI],[.142,Math.PI*1.5],[.178,Math.PI*1.5],[.189,Math.PI*2-.47],[.198,Math.PI*2],[.2,Math.PI*2]])
    if(out.gesture>.5)out.activity='play-watch'
    if(p>=.104&&p<.143)out.activity='climb'
    out.seated=beat(p,.143,.15,.174,.183)
    if(p>=.15&&p<=.174){slideCurve.getPoint(smooth(p,.15,.174),slidePoint);out.z=-4.1+slidePoint.z;out.elevation=slidePoint.y}
    // Seated pelvis sits just above the chute; standing feet remain the anchor.
    out.elevation-=out.seated*(.55-.09+.035)
    if(out.seated>.1)out.activity='slide'
  }else if(stage===1){out.activity='reading'}
  else if(stage===2){out.gesture=beat(p,.429,.438,.451,.464);out.run=beat(p,.46,.48,.575,.597);if(out.gesture>.5)out.activity='watch-check';else if(out.run>.15)out.activity='jog'}
  else if(stage===3){out.gesture=beat(p,.66,.675,.69,.707);if(out.gesture>.5)out.activity='breathing'}
  else if(stage===4){out.gesture=beat(p,.851,.864,.884,.899);out.yaw=beat(p,.822,.843,.889,.909)*1.326-beat(p,.895,.905,.913,.924)*.75;if(out.gesture>.5)out.activity='market-chat';if(p>=.946&&p<.966)out.activity='signal-wait';if(p>=.966&&p<.994)out.activity='crossing';if(p>=.994)out.activity='rest'}
  out.robotX=out.x-FOLLOW_GAP;out.robotZ=-.65
  if(stage===0){
    // The robot stays at the play-area entrance, never on the ramp or slide.
    const leave=smooth(p,.076,.102),rejoin=smooth(p,.183,.2)
    out.robotX=MathUtils.lerp(Math.min(out.x,2.9)-FOLLOW_GAP,4.45,leave)
    out.robotX=MathUtils.lerp(out.robotX,6.35-FOLLOW_GAP,rejoin)
    out.robotZ=MathUtils.lerp(-.65,-1.3,leave)*(1-rejoin)-.65*rejoin
  }
  return out
}
