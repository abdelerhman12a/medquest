'use client'
import {Suspense,useMemo,useRef,useEffect,useState} from 'react'
import {Canvas,useLoader,useFrame} from '@react-three/fiber'
import {OrbitControls} from '@react-three/drei'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {clone,retargetClip} from 'three/examples/jsm/utils/SkeletonUtils.js'
import {AnimationMixer,Box3,Vector3,AnimationClip} from 'three'
import ExamRoom from '../../components/ExamRoom'
function Candidate({clipName,onInfo}){
 const [raw,library]=useLoader(GLTFLoader,['/trial/candidate.gltf','/trial/animation.glb'])
 const model=useMemo(()=>clone(raw.scene),[raw]);const lib=useMemo(()=>clone(library.scene),[library]);const mix=useRef(null)
 useEffect(()=>{
  let target,source;model.traverse(o=>{if(o.isSkinnedMesh&&o.name==='SuperHero_Male')target=o});lib.traverse(o=>{if(o.isSkinnedMesh)source=o});
  if(!target||!source){onInfo('Missing skinned mesh');return}
  model.updateMatrixWorld(true);lib.updateMatrixWorld(true)
  const srcClip=library.animations.find(c=>c.name===clipName)
  const names={};target.skeleton.bones.forEach(b=>names[b.name]=b.name)
  try{
   const retargeted=retargetClip(target,source.skeleton,srcClip,{names,hip:'pelvis',fps:30,preserveBonePositions:true,preserveBoneMatrix:true})
   // Bind by bone names on the whole character so eyes/brows follow the shared rig too.
   const tracks=retargeted.tracks.map(t=>{const c=t.clone();c.name=c.name.replace(/^\.bones\[([^\]]+)\]/,'$1');return c})
   mix.current=new AnimationMixer(model);mix.current.clipAction(new AnimationClip(clipName,retargeted.duration,tracks)).play()
   onInfo(`${target.skeleton.bones.length} bones | ${tracks.length} retargeted tracks | ${srcClip.duration.toFixed(1)}s loop`)
   window.__motionTrial={clip:clipName,bones:target.skeleton.bones.length,tracks:tracks.length,errors:[]};window.__trialSetTime=(t)=>{window.__trialFreeze=true;mix.current.setTime(t)}
  }catch(e){onInfo('Retarget failed: '+e.message);console.error(e)}
  return ()=>{mix.current?.stopAllAction();mix.current=null}
 },[model,lib,library,clipName,onInfo])
 useFrame((_,dt)=>{if(!window.__trialFreeze) mix.current?.update(Math.min(dt,.1))})
 return <primitive object={model}/>
}
export default function Trial(){
 const [clip,setClip]=useState('Idle_Loop');const [info,setInfo]=useState('Loading rig...')
 useEffect(()=>{window.__setTrialClip=setClip},[])
 return <main style={{background:'#07101e',color:'#e6edf8',height:'100vh',padding:24,fontFamily:'Arial',boxSizing:'border-box'}}>
 <h1 style={{margin:'0 0 6px',fontSize:26}}>MedSim | مقارنة الحركة</h1>
 <p style={{margin:'0 0 14px',color:'#a9bdd5'}}>تجربة محلية فقط - الشخصية الحالية محفوظة، بدون استبدال أو نشر.</p>
 <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:18,height:'69vh'}}>
 <section style={{border:'1px solid #29425a',borderRadius:12,overflow:'hidden',display:'flex',flexDirection:'column'}}><h2 style={{padding:'12px 16px',margin:0,fontSize:19}}>A | الشخصية الحالية</h2><div style={{flex:1,minHeight:0}}><ExamRoom condition={0.2} presentation={{signs:[{t:'abscess',site:'forearm-left'}]}}/></div><p style={{padding:'0 14px',color:'#a9bdd5',fontSize:14}}>الوضع الحالي: استلقاء وتنفس بسيط. عيب لون الأصابع ما زال موجودًا.</p></section>
 <section style={{border:'1px solid #326d66',borderRadius:12,overflow:'hidden',display:'flex',flexDirection:'column'}}><h2 style={{padding:'12px 16px',margin:0,fontSize:19}}>B | تجربة تحريك المفاصل</h2><div style={{flex:1,minHeight:0}}><Canvas camera={{position:[2.6,1.65,3.7],fov:34}} dpr={[1,1.5]}><color attach="background" args={['#102630']}/><ambientLight intensity={1.6}/><directionalLight position={[3,5,4]} intensity={2.7}/><directionalLight position={[-3,2,-2]} intensity={1}/><Suspense fallback={null}><Candidate clipName={clip} onInfo={setInfo}/></Suspense><gridHelper args={[6,12,'#325d65','#1e414c']}/><OrbitControls target={[0,.9,0]} enablePan={false}/></Canvas></div><p style={{padding:'0 14px',color:'#a9bdd5',fontSize:14}}>موديل تجريبي مختلف. الحركة عامة وليست أعراضًا طبية بعد.</p></section>
 </div><div style={{display:'flex',gap:10,marginTop:16}}>{[['Idle_Loop','وقوف هادئ'],['Idle_Talking_Loop','كلام وإشارات'],['Walk_Loop','مشي في المكان']].map(([k,label])=><button key={k} onClick={()=>setClip(k)} style={{padding:'10px 20px',border:0,borderRadius:7,background:clip===k?'#5ce0c2':'#203e51',color:clip===k?'#08131f':'white',fontWeight:700}}>{label}</button>)}</div>
 <p style={{fontSize:14,color:'#b8ced9'}}>{info}</p><p style={{fontSize:13,color:'#7d9eac'}}>Quaternius CC0 | اختبار لتحريك المفاصل، وليس مريضًا نهائيًا. الوجه والوضع على السرير وربط الحركة بالأعراض لم تُنجز بعد.</p>
 </main>
}

