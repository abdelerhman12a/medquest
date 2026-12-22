'use client'
import {useEffect,useState} from 'react'
import DressedPatientTrial from '../../components/DressedPatientTrial'
export default function Page(){const [close,setClose]=useState(false);useEffect(()=>setClose(new URLSearchParams(window.location.search).has('close')),[]);return <main style={{background:'#07101e',color:'white',height:'100vh',padding:20,boxSizing:'border-box',fontFamily:'Arial'}}><h1 style={{margin:'0 0 8px'}}>MedSim | تطوير المريض البديل</h1><p>معاينة محلية - الجسم ولبسه الأصلي محفوظين. التنفس مبسّط وليس محاكاة طبية.</p><div style={{height:'75vh'}}><DressedPatientTrial key={String(close)} close={close}/></div><p>19 نفس/دقيقة - شكل المريض ولبسه الأصلي محفوظين. لا خُراج أو تفاعل سريري على البديل بعد.</p></main>}

