'use client';
import { useEffect, useState } from 'react';
import { createCompany, createProject } from '../actions';

export default function CreateOrSelect({ userId, onCompanyChange, onProjectChange }:{
  userId: string,
  onCompanyChange: (id: string|null)=>void,
  onProjectChange: (id: string|null)=>void
}){
  const [companies, setCompanies] = useState<{id:string;name:string}[]>([]);
  const [projects, setProjects] = useState<{id:string;name:string;companyId:string|null}[]>([]);
  const [companyId, setCompanyId] = useState<string|undefined>();
  const [projectId, setProjectId] = useState<string|undefined>();

  // In real app, fetch via SWR/React Query from /api
  useEffect(()=>{ /* fetch companies/projects */ },[]);

  function addCompany(){
    const name = prompt('New company name?');
    if(!name) return;
    const colorHex = '#'+Math.floor(Math.random()*16777215).toString(16).padStart(6,'0');
    createCompany(name, colorHex, userId).then(c=>{
      setCompanies(prev=>[...prev, {id:c.id,name:c.name}]);
      setCompanyId(c.id); onCompanyChange(c.id);
    });
  }
  function addProject(){
    const name = prompt('New project name?');
    if(!name) return;
    createProject(name, companyId ?? null, '#A3E', userId).then(p=>{
      setProjects(prev=>[...prev, {id:p.id,name:p.name,companyId:p.companyId??null}]);
      setProjectId(p.id); onProjectChange(p.id);
    });
  }

  return (
    <div className="flex gap-2">
      <select value={companyId} onChange={e=>{
        const v=e.target.value||undefined; 
        if(v === '__add') { 
          addCompany(); 
          return; 
        }
        setCompanyId(v); 
        onCompanyChange(v??null);
      }} className="select">
        <option value="">Company (or Personal)</option>
        {companies.map(c=> <option key={c.id} value={c.id}>{c.name}</option>)}
        <option value="__add">+ Add New…</option>
      </select>

      <select value={projectId} onChange={e=>{
        const v=e.target.value||undefined; 
        if(v === '__add') { 
          addProject(); 
          return; 
        }
        setProjectId(v); 
        onProjectChange(v??null);
      }} className="select">
        <option value="">Project (optional)</option>
        {projects.filter(p=>!companyId || p.companyId===companyId).map(p=> <option key={p.id} value={p.id}>{p.name}</option>)}
        <option value="__add">+ Add New…</option>
      </select>
    </div>
  );
}