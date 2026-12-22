'use client'
import {Suspense,useMemo,useEffect} from 'react'
import {Canvas,useLoader} from '@react-three/fiber'
import {OrbitControls} from '@react-three/drei'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {GLB_DECODERS} from '../lib/glbDecoders'
import {clone} from 'three/examples/jsm/utils/SkeletonUtils.js'
import {Vector3,Quaternion,Matrix4,Group,Box3,MeshStandardMaterial,BufferGeometry,Float32BufferAttribute,Uint16BufferAttribute,SkinnedMesh,DoubleSide} from 'three'
function Patient({which,gown}){
 const raw=useLoader(GLTFLoader,'/candidate7/'+which+'.glb',GLB_DECODERS)
 const data=useMemo(()=>{
 const model=clone(raw.scene),bones={};model.traverse(o=>{if(o.isBone)bones[o.name]=o});model.updateMatrixWorld(true);
 const maps=which==='sam'?{upper:['upperarm_l','upperarm_r'],lower:['lowerarm_l','lowerarm_r'],hand:['hand_l','hand_r'],thigh:['thigh_l','thigh_r'],calf:['calf_l','calf_r'],foot:['foot_l','foot_r'],head:'head'}:{upper:['LeftArm','RightArm'],lower:['LeftForeArm','RightForeArm'],hand:['LeftHand','RightHand'],thigh:['LeftUpLeg','RightUpLeg'],calf:['LeftLeg','RightLeg'],foot:['LeftFoot','RightFoot'],head:'Head'};
 const aim=(name,child,d)=>{model.updateMatrixWorld(true);const b=bones[name],end=bones[child];const from=end.getWorldPosition(new Vector3()).sub(b.getWorldPosition(new Vector3())).normalize(),q=new Quaternion().setFromUnitVectors(from,new Vector3(...d).normalize()),qw=b.getWorldQuaternion(new Quaternion()),pq=b.parent.getWorldQuaternion(new Quaternion());b.quaternion.copy(pq.invert().multiply(q.multiply(qw)));model.updateMatrixWorld(true)};
 for(let i=0;i<2;i++){const sign=i===0?1:-1;aim(maps.upper[i],maps.lower[i],[sign*.13,-1,.04]);aim(maps.lower[i],maps.hand[i],[sign*.05,-1,.07]);aim(maps.thigh[i],maps.calf[i],[sign*.035,-1,0]);aim(maps.calf[i],maps.foot[i],[0,-1,.025]);}

 // Provided clothing retained. Gown adaptation was rejected because this candidate did not provide verified intact underlying anatomy.

 const root=new Group();root.add(model);root.quaternion.setFromRotationMatrix(new Matrix4().makeBasis(new Vector3(0,0,-1),new Vector3(-1,0,0),new Vector3(0,1,0)));root.updateMatrixWorld(true);const box=new Box3().setFromObject(root),size=box.getSize(new Vector3());root.scale.setScalar(1.80/size.x);root.updateMatrixWorld(true);const bb=new Box3().setFromObject(root),c=bb.getCenter(new Vector3());root.position.set(-c.x,.57-bb.min.y,-c.z);root.updateMatrixWorld(true);
 const hp=bones[maps.head].getWorldPosition(new Vector3());let count=0,tris=0;model.traverse(o=>{if(o.isMesh){count++;tris+=(o.geometry.index?o.geometry.index.count:o.geometry.attributes.position.count)/3}})
 return {root,pillow:[hp.x,.63,hp.z],meshCount:count,triangles:tris,bones:Object.keys(bones).length,model}
 },[raw,which,gown]);
 useEffect(()=>{window.__candidateReady=true;window.__candidateInfo={which,meshCount:data.meshCount,triangles:data.triangles,bones:data.bones};},[data,which]);
 return <><primitive object={data.root}/><mesh position={data.pillow}><boxGeometry args={[.42,.09,.50]}/><meshStandardMaterial color="#edf0eb"/></mesh></>
}
export default function CandidatePatientTrial({which='sam',close=false,gown=false}){return <Canvas camera={{position:close?[-1.05,1.02,-.85]:[-2.2,1.8,-2.4],fov:38}} dpr={1}><color attach="background" args={['#102630']}/><ambientLight intensity={.8}/><hemisphereLight args={['#dcecf5','#85888a',1.5]}/><directionalLight position={[-1,5,-2]} intensity={1.6}/><directionalLight position={[2,2,3]} intensity={.8}/><mesh position={[0,.4,0]}><boxGeometry args={[2.25,.18,.98]}/><meshStandardMaterial color="#91a9b5"/></mesh><mesh position={[0,.515,0]}><boxGeometry args={[2.20,.09,.94]}/><meshStandardMaterial color="#d8e2e5"/></mesh><Suspense fallback={null}><Patient which={which} gown={gown}/></Suspense><OrbitControls target={close?[-.48,.79,-.02]:[0,.65,0]}/></Canvas>}

