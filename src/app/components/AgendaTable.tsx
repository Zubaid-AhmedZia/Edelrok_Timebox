'use client';
import { useState } from 'react';
import { setAgendaStatus } from '../actions';

export default function AgendaTable({ userId }:{ userId:string }){
  const [q, setQ] = useState('');
  const [companyId, setCompanyId] = useState<string|''>('');
  const [projectId, setProjectId] = useState<string|''>('');

  return (
    <div className="border rounded p-3">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-sm font-semibold text-sky-700">Agenda</h3>
        <div className="flex gap-2">
          <input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search agenda…" className="input input-sm"/>
          <select value={companyId} onChange={e=>setCompanyId(e.target.value)} className="select select-sm"><option value="">All companies</option></select>
          <select value={projectId} onChange={e=>setProjectId(e.target.value)} className="select select-sm"><option value="">All projects</option></select>
        </div>
      </div>
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left">
            <th className="py-2">Date</th>
            <th>Time</th>
            <th>Description</th>
            <th>Place</th>
            <th>Project</th>
            <th>Company</th>
            <th>Status</th>
            <th>Next Dependency</th>
            <th>Notes</th>
          </tr>
        </thead>
        <tbody>
          {/* map grouped rows here (meetings bold at top) */}
          <tr>
            <td>2025‑10‑28</td>
            <td>09:00</td>
            <td><b>Client meeting</b></td>
            <td>Zoom</td>
            <td>Project X</td>
            <td>Google</td>
            <td>
              <select className="select select-xs" onChange={e=>setAgendaStatus('TASK_ID', userId, e.target.value as 'DONE'|'CANCELLED'|'POSTPONED'|'IN_PROGRESS'|'WAITING')}>
                <option>IN_PROGRESS</option>
                <option>WAITING</option>
                <option>POSTPONED</option>
                <option>DONE</option>
                <option>CANCELLED</option>
              </select>
            </td>
            <td><button className="btn btn-xs">Add</button></td>
            <td><textarea className="textarea textarea-xs" placeholder="Notes…"/></td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}