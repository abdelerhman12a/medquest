'use client'
import {Suspense,useMemo,useEffect,useRef} from 'react'
import {Canvas,useLoader,useFrame} from '@react-three/fiber'
import {OrbitControls,RoundedBox} from '@react-three/drei'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {GLB_DECODERS} from '../lib/glbDecoders'
import {clone} from 'three/examples/jsm/utils/SkeletonUtils.js'
import {Vector3,Quaternion,Matrix4,Group,Box3,Float32BufferAttribute} from 'three'
function Patient({which,gown}){
 const raw=useLoader(GLTFLoader,'/candidate7/'+which+'.glb',GLB_DECODERS)
 const data=useMemo(()=>{
 const model=clone(raw.scene),bones={};model.traverse(o=>{if(o.isBone)bones[o.name]=o});model.updateMatrixWorld(true);
 const maps=which==='sam'?{upper:['upperarm_l','upperarm_r'],lower:['lowerarm_l','lowerarm_r'],hand:['hand_l','hand_r'],thigh:['thigh_l','thigh_r'],calf:['calf_l','calf_r'],foot:['foot_l','foot_r'],head:'head'}:{upper:['LeftArm','RightArm'],lower:['LeftForeArm','RightForeArm'],hand:['LeftHand','RightHand'],thigh:['LeftUpLeg','RightUpLeg'],calf:['LeftLeg','RightLeg'],foot:['LeftFoot','RightFoot'],head:'Head'};
 const aim=(name,child,d)=>{model.updateMatrixWorld(true);const b=bones[name],end=bones[child];const from=end.getWorldPosition(new Vector3()).sub(b.getWorldPosition(new Vector3())).normalize(),q=new Quaternion().setFromUnitVectors(from,new Vector3(...d).normalize()),qw=b.getWorldQuaternion(new Quaternion()),pq=b.parent.getWorldQuaternion(new Quaternion());b.quaternion.copy(pq.invert().multiply(q.multiply(qw)));model.updateMatrixWorld(true)};
 for(let i=0;i<2;i++){const sign=i===0?1:-1;aim(maps.upper[i],maps.lower[i],[sign*.13,-1,.04]);aim(maps.lower[i],maps.hand[i],[sign*.05,-1,.07]);aim(maps.thigh[i],maps.calf[i],[sign*.035,-1,0]);aim(maps.calf[i],maps.foot[i],[0,-1,.025]);}

 // Provided clothing retained. Gown adaptation was rejected because this candidate did not provide verified intact underlying anatomy.

 const root=new Group();root.add(model);root.quaternion.setFromRotationMatrix(new Matrix4().makeBasis(new Vector3(0,0,-1),new Vector3(-1,0,0),new Vector3(0,1,0)));root.updateMatrixWorld(true);model.traverse(o=>{if(o.isSkinnedMesh){o.skeleton.update();o.computeBoundingBox()}});const box=new Box3().setFromObject(root),size=box.getSize(new Vector3());root.scale.setScalar(1.80/size.x);root.updateMatrixWorld(true);const bb=new Box3().setFromObject(root),c=bb.getCenter(new Vector3());root.position.set(-c.x,.57-bb.min.y,-c.z);root.updateMatrixWorld(true);
 const hp=bones[maps.head].getWorldPosition(new Vector3());let count=0,tris=0;
 let body;model.traverse(o=>{if(o.isSkinnedMesh)body=o});body.geometry=body.geometry.clone();const geo=body.geometry,p=geo.attributes.position,base=Float32Array.from({length:p.count*3},(_,i)=>p.getComponent(Math.floor(i/3),i%3)),delta=new Float32Array(base.length);let max=0,peak=0;const audit={old:{},corrected:{},excludedDisplacementMax:0};const si=geo.attributes.skinIndex,sw=geo.attributes.skinWeight;
 for(let i=0;i<p.count;i++){const x=base[i*3],y=base[i*3+1],z=base[i*3+2];let torso=0,dominant='',dom=-1;for(let k=0;k<4;k++){const name=body.skeleton.bones[si.getComponent(i,k)].name,w=sw.getComponent(i,k);if(['Spine','Spine01','Spine02','Hips'].includes(name))torso+=w;if(w>dom){dom=w;dominant=name}}const front=Math.max(0,Math.min(1,z/.065)),width=Math.exp(-Math.pow(x/.18,4)),chest=Math.exp(-Math.pow((y-1.29)/.15,4)),abdomen=Math.exp(-Math.pow((y-1.08)/.14,4)),d=(torso>.9&&y>0.91&&y<1.48)?front*width*(.0055*chest+.0022*abdomen):0;delta[i*3+2]=d;if(d>max){max=d;peak=i}const add=(kind,d)=>{if(d>1e-6){const a=audit[kind][dominant]||(audit[kind][dominant]={vertices:0,maxMeters:0});a.vertices++;a.maxMeters=Math.max(a.maxMeters,d)}};add('corrected',d);const ox=p.array[i*3],oy=p.array[i*3+1],oz=p.array[i*3+2],old=(oy>.91&&oy<1.48)?Math.max(0,Math.min(1,oz/.065))*Math.exp(-Math.pow(ox/.18,4))*(.0055*Math.exp(-Math.pow((oy-1.29)/.15,4))+.0022*Math.exp(-Math.pow((oy-1.08)/.14,4))):0;add('old',old);}
 window.__maskAudit=audit;
 geo.morphAttributes.position=[new Float32BufferAttribute(delta,3)];geo.morphTargetsRelative=true;body.updateMorphTargets();body.morphTargetInfluences[0]=0;
model.traverse(o=>{if(o.isMesh){count++;tris+=(o.geometry.index?o.geometry.index.count:o.geometry.attributes.position.count)/3}})
 return {body,peak,max,root,pillow:[hp.x,.63,hp.z],meshCount:count,triangles:tris,bones:Object.keys(bones).length,model}
 },[raw,which,gown]);
 const time=useRef(0);const pose=t=>{const phase=(t%(60/19))/(60/19),b=phase<.4?(1-Math.cos(Math.PI*phase/.4))/2:(1+Math.cos(Math.PI*(phase-.4)/.6))/2;data.body.morphTargetInfluences[0]=b;const v=new Vector3();data.body.getVertexPosition(data.peak,v);v.applyMatrix4(data.body.matrixWorld);window.__dressedBreathing={rr:19,phase,inspiration:b,peakWorld:v.toArray(),maxAnteriorMeters:data.max*b}};useFrame((_,dt)=>{if(!window.__candidateFreeze){time.current+=dt;pose(time.current)}});
 useEffect(()=>{pose(0);window.__candidateTime=t=>{window.__candidateFreeze=true;pose(t)};window.__candidateReady=true;window.__candidateInfo={which,meshCount:data.meshCount,triangles:data.triangles,bones:data.bones};},[data,which]);
 return <><primitive object={data.root}/><RoundedBox position={data.pillow} args={[.42,.09,.50]} radius={.035} smoothness={3}><meshStandardMaterial color="#edf0eb" roughness={1}/></RoundedBox></>
}
export default function DressedPatientTrial({which='grab',close=false,gown=false}){return <Canvas camera={{position:close?[-1.55,1.24,-1.30]:[-2.2,1.8,-2.4],fov:38}} dpr={1}><color attach="background" args={['#102630']}/><ambientLight intensity={.8}/><hemisphereLight args={['#dcecf5','#85888a',1.5]}/><directionalLight position={[-1,5,-2]} intensity={1.6}/><directionalLight position={[2,2,3]} intensity={.8}/><mesh position={[0,.4,0]}><boxGeometry args={[2.25,.18,.98]}/><meshStandardMaterial color="#91a9b5"/></mesh><mesh position={[0,.515,0]}><boxGeometry args={[2.20,.09,.94]}/><meshStandardMaterial color="#d8e2e5"/></mesh><Suspense fallback={null}><Patient which={which} gown={gown}/></Suspense><OrbitControls target={close?[-.48,.79,-.02]:[0,.65,0]}/></Canvas>}

