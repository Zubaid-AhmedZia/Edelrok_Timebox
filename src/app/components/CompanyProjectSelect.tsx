'use client';
import { useState } from 'react';
import { useCompanies, useCreateCompany } from '@/hooks/useCompanies';
import { useProjects, useCreateProject } from '@/hooks/useProjects';

type Company = { id: string; name: string; colorHex: string };
type Project = { id: string; name: string; colorHex?: string; companyId?: string | null };

export default function CompanyProjectSelect({
  companyId,
  projectId,
  onChange,
}: {
  companyId?: string | null;
  projectId?: string | null;
  onChange: (ids: { companyId: string | null; projectId: string | null }) => void;
}) {
  const [showCompanyDialog, setShowCompanyDialog] = useState(false);
  const [showProjectDialog, setShowProjectDialog] = useState(false);
  const [newCompanyName, setNewCompanyName] = useState('');
  const [newProjectName, setNewProjectName] = useState('');

  const { data: companies = [] } = useCompanies();
  const { data: projects = [] } = useProjects(companyId);
  const createCompany = useCreateCompany();
  const createProject = useCreateProject();

  const handleAddCompany = async () => {
    if (!newCompanyName.trim()) return;
    await createCompany.mutateAsync({ name: newCompanyName.trim() });
    setNewCompanyName('');
    setShowCompanyDialog(false);
  };

  const handleAddProject = async () => {
    if (!newProjectName.trim()) return;
    const project = await createProject.mutateAsync({ 
      name: newProjectName.trim(), 
      companyId 
    });
    setNewProjectName('');
    setShowProjectDialog(false);
    onChange({ companyId, projectId: project.id });
  };

  return (
    <div className="flex gap-2">
      {/* Company Select */}
      <div className="relative flex-1">
        <select
          className="select select-sm w-full"
          value={companyId || ''}
          onChange={(e) => {
            const newCompanyId = e.target.value || null;
            onChange({ companyId: newCompanyId, projectId: null });
          }}
        >
          <option value="">Company</option>
          {companies.map((c: Company) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
          <option value="__add">+ Add New</option>
        </select>
        
        {companyId && companies.find((c: Company) => c.id === companyId) && (
          <div
            className="absolute left-0 top-0 h-full w-1 rounded-l"
            style={{ backgroundColor: companies.find((c: Company) => c.id === companyId)?.colorHex }}
          />
        )}

        {showCompanyDialog && (
          <div className="absolute z-10 mt-1 w-full border rounded-lg bg-white p-3 shadow-lg">
            <input
              className="input input-sm w-full mb-2"
              placeholder="Company name"
              value={newCompanyName}
              onChange={(e) => setNewCompanyName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAddCompany()}
              autoFocus
            />
            <div className="flex gap-2">
              <button className="btn btn-xs" onClick={() => setShowCompanyDialog(false)}>
                Cancel
              </button>
              <button className="btn btn-xs bg-blue-600 text-white" onClick={handleAddCompany}>
                Add
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Project Select */}
      <div className="relative flex-1">
        <select
          className="select select-sm w-full"
          value={projectId || ''}
          onChange={(e) => {
            const newProjectId = e.target.value || null;
            onChange({ companyId, projectId: newProjectId });
          }}
          disabled={!companyId}
        >
          <option value="">Project</option>
          {projects
            .filter((p: Project) => !companyId || p.companyId === companyId)
            .map((p: Project) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          <option value="__add">+ Add New</option>
        </select>

        {projectId && projects.find((p: Project) => p.id === projectId) && (
          <div
            className="absolute left-0 top-0 h-full w-1 rounded-l"
            style={{
              backgroundColor: projects.find((p: Project) => p.id === projectId)?.colorHex || '#9CA3AF',
            }}
          />
        )}

        {showProjectDialog && (
          <div className="absolute z-10 mt-1 w-full border rounded-lg bg-white p-3 shadow-lg">
            <input
              className="input input-sm w-full mb-2"
              placeholder="Project name"
              value={newProjectName}
              onChange={(e) => setNewProjectName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAddProject()}
              autoFocus
            />
            <div className="flex gap-2">
              <button className="btn btn-xs" onClick={() => setShowProjectDialog(false)}>
                Cancel
              </button>
              <button className="btn btn-xs bg-blue-600 text-white" onClick={handleAddProject}>
                Add
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

