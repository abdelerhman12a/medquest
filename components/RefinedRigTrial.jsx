'use client'
import {Suspense,useMemo,useEffect,useRef} from 'react'
import {Canvas,useLoader,useFrame} from '@react-three/fiber'
import {OrbitControls} from '@react-three/drei'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {clone,retargetClip} from 'three/examples/jsm/utils/SkeletonUtils.js'
import {AnimationMixer,AnimationClip,Vector3,Quaternion,Matrix4,Group,Box3,MeshStandardMaterial,SkinnedMesh,BufferGeometry,Float32BufferAttribute,Uint16BufferAttribute,DoubleSide} from 'three'
function Rig({onInfo}){
 const [raw,anim]=useLoader(GLTFLoader,['/trial/candidate.gltf','/trial/animation.glb'])
 const data=useMemo(()=>{
  const model=clone(raw.scene),source=clone(anim.scene);let body,sm;
  model.traverse(o=>{if(o.isSkinnedMesh&&o.name==='SuperHero_Male')body=o});source.traverse(o=>{if(o.isSkinnedMesh)sm=o})
  body.geometry=body.geometry.clone();body.material=new MeshStandardMaterial({color:'#cda78c',roughness:.9})
  // Separate skinned garment shell: retain all body faces; never cut anatomy.
  const geo=new BufferGeometry(),verts=[],gidx=[],joints=[],weights=[];const seg=40;
  const rings=[[.68,.235,.155],[.80,.235,.16],[.95,.24,.16],[1.10,.215,.16],[1.25,.235,.18],[1.39,.245,.16],[1.44,.22,.14],[1.48,.10,.095]];
  const bp=body.geometry.attributes.position,si=body.geometry.attributes.skinIndex,sw=body.geometry.attributes.skinWeight;
  for(const [y,rx,rz] of rings)for(let k=0;k<=seg;k++){
   const ang=k/seg*Math.PI*2,x=Math.cos(ang)*rx,z=-.012+Math.sin(ang)*rz;verts.push(x,y,z);let best=Infinity,at=0;
   for(let i=0;i<bp.count;i++){const d=(bp.getX(i)-x)**2+(bp.getY(i)-y)**2+(bp.getZ(i)-z)**2;if(d<best){best=d;at=i}}
   const name=y<.96?'pelvis':y<1.14?'spine_01':y<1.32?'spine_02':'spine_03';const bi=body.skeleton.bones.findIndex(b=>b.name===name);joints.push(bi,0,0,0);weights.push(1,0,0,0)
  }
  for(let i=0;i<rings.length-1;i++)for(let k=0;k<seg;k++){const a=i*(seg+1)+k,b=a+seg+1;gidx.push(a,b,a+1,b,b+1,a+1)}
  geo.setAttribute('position',new Float32BufferAttribute(verts,3));geo.setAttribute('skinIndex',new Uint16BufferAttribute(joints,4));geo.setAttribute('skinWeight',new Float32BufferAttribute(weights,4));geo.setIndex(gidx);geo.computeVertexNormals();
  const gown=new SkinnedMesh(geo,new MeshStandardMaterial({color:'#bdd4d8',roughness:1,side:DoubleSide}));gown.name='TrialGown';body.parent.add(gown);gown.bind(body.skeleton,body.bindMatrix)
  model.updateMatrixWorld(true);source.updateMatrixWorld(true);const names={};body.skeleton.bones.forEach(b=>names[b.name]=b.name)
  const clip=retargetClip(body,sm.skeleton,anim.animations.find(a=>a.name==='Idle_Loop'),{names,hip:'pelvis',fps:24});const tracks=clip.tracks.map(t=>{t=t.clone();t.name=t.name.replace(/^\.bones\[([^\]]+)\]/,'$1');return t});const mixer=new AnimationMixer(model);mixer.clipAction(new AnimationClip('pose',clip.duration,tracks)).play();mixer.setTime(0);mixer.stopAllAction();
  const bones=Object.fromEntries(body.skeleton.bones.map(b=>[b.name,b]));
  const aim=(name,child,direction)=>{
   model.updateMatrixWorld(true);const bone=bones[name],end=bones[child];const from=end.getWorldPosition(new Vector3()).sub(bone.getWorldPosition(new Vector3())).normalize();const q=new Quaternion().setFromUnitVectors(from,new Vector3(...direction).normalize());const qw=bone.getWorldQuaternion(new Quaternion());const parent=bone.parent.getWorldQuaternion(new Quaternion());bone.quaternion.copy(parent.invert().multiply(q.multiply(qw)));model.updateMatrixWorld(true)
  }
  for(const [side,sign] of [['l',1],['r',-1]]){
   aim('upperarm_'+side,'lowerarm_'+side,[sign*.16,-1,.015]);aim('lowerarm_'+side,'hand_'+side,[sign*.04,-1,.09]);
   aim('thigh_'+side,'calf_'+side,[sign*.035,-1,0]);aim('calf_'+side,'foot_'+side,[0,-1,.025]);
  }
  const poses={};for(const k of ['Head','neck_01','hand_l','hand_r','spine_03'])poses[k]=bones[k].quaternion.clone()
  const root=new Group();root.add(model);root.quaternion.setFromRotationMatrix(new Matrix4().makeBasis(new Vector3(0,0,-1),new Vector3(-1,0,0),new Vector3(0,1,0)));root.updateMatrixWorld(true);const box=new Box3().setFromObject(root);const center=box.getCenter(new Vector3());root.position.set(-center.x,.57-box.min.y,-center.z);root.updateMatrixWorld(true)
  const surface=[],headSurface=[];const v=new Vector3();for(let i=0;i<body.geometry.attributes.position.count;i++){v.fromBufferAttribute(body.geometry.attributes.position,i);const isHead=v.y>1.6;body.applyBoneTransform(i,v);v.applyMatrix4(body.matrixWorld);surface.push(v.clone());if(isHead)headSurface.push(v.clone())}const hb=new Box3().setFromPoints(headSurface);const hc=hb.getCenter(new Vector3());const pillow=[hc.x,hb.min.y-.045,hc.z]
  return {root,bones,poses,body,gown,surface,pillow}
 },[raw,anim])
 const clock=useRef(0)
 const pose=(t)=>{
  const {bones,poses}=data;const breath=Math.sin(t*19*Math.PI/30);
  bones.spine_03.scale.set(1,1+.006*breath,1+.012*breath)
  bones.Head.quaternion.copy(poses.Head).multiply(new Quaternion().setFromAxisAngle(new Vector3(0,1,0),.04*Math.sin(t*.65)))
  bones.hand_r.quaternion.copy(poses.hand_r).multiply(new Quaternion().setFromAxisAngle(new Vector3(0,0,1),.045*Math.sin(t*.8)))
  data.root.updateMatrixWorld(true)
 }
 useEffect(()=>{onInfo('65 bones | breathing 19/min | subtle head / wrist movement');window.__refinedReady=true;window.__refinedTime=(t)=>{window.__refinedFreeze=true;pose(t)}},[data,onInfo])
 useFrame((_,dt)=>{if(!window.__refinedFreeze){clock.current+=Math.min(dt,.1);pose(clock.current)}})
 return <><primitive object={data.root}/><Sheet surface={data.surface}/><mesh position={data.pillow}><boxGeometry args={[.42,.09,.50]}/><meshStandardMaterial color="#edf0eb"/></mesh></>
}
function Sheet({surface}){
 const g=useMemo(()=>{const geo=new BufferGeometry(),p=[],ids=[];const nx=28,nz=18;
 for(let i=0;i<=nx;i++)for(let j=0;j<=nz;j++){const x=-.04+i/nx*.69,z=-.37+j/nz*.74;let y=.585;for(const v of surface){if(Math.abs(v.x-x)<.055&&Math.abs(v.z-z)<.065)y=Math.max(y,v.y+.035)}p.push(x,y,z)}
 for(let step=0;step<5;step++){const next=p.slice();for(let i=1;i<nx;i++)for(let j=1;j<nz;j++){const a=(i*(nz+1)+j)*3+1;next[a]=(p[a]*4+p[a-3]+p[a+3]+p[a-3*(nz+1)]+p[a+3*(nz+1)])/8}for(let k=1;k<p.length;k+=3)p[k]=next[k]}for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const a=i*(nz+1)+j,b=(i+1)*(nz+1)+j;ids.push(a,b,a+1,b,b+1,a+1)}geo.setAttribute('position',new Float32BufferAttribute(p,3));geo.setIndex(ids);geo.computeVertexNormals();return geo},[surface])
 return <mesh geometry={g}><meshStandardMaterial color="#618c88" roughness={1} side={DoubleSide}/></mesh>
}
export default function RefinedRigTrial({onInfo}){
 const cam=useMemo(()=>{if(typeof window==='undefined')return [-2.5,2.15,2.75];const v=(new URLSearchParams(window.location.search).get('rigcam')||'').split(',').map(Number);return v.length===3&&v.every(Number.isFinite)?v:[-2.5,2.15,2.75]},[])
 return <Canvas camera={{position:cam,fov:38}} dpr={[1,1.5]}><color attach="background" args={['#102630']}/><ambientLight intensity={1.7}/><directionalLight position={[-2,5,4]} intensity={2}/><directionalLight position={[3,3,-2]} intensity={.6}/>
 <mesh position={[0,.40,0]}><boxGeometry args={[2.25,.18,.98]}/><meshStandardMaterial color="#91a9b5"/></mesh>
 <mesh position={[0,.515,0]}><boxGeometry args={[2.20,.09,.94]}/><meshStandardMaterial color="#d8e2e5"/></mesh>

 <Suspense fallback={null}><Rig onInfo={onInfo}/></Suspense>
 <gridHelper args={[8,16,'#32565d','#19343d']}/><OrbitControls target={[0,.65,0]} enablePan={false}/></Canvas>
}

