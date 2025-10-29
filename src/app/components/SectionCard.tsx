import React from 'react';

export default function SectionCard({ 
  title, 
  right, 
  children 
}: { 
  title: React.ReactNode; 
  right?: React.ReactNode; 
  children: React.ReactNode; 
}) {
  return (
    <section className="border rounded-xl bg-white shadow-sm">
      <header className="px-3 py-2 border-b flex items-center justify-between sticky top-0 bg-white z-10">
        <h3 className="text-sm font-semibold">{title}</h3>
        {right}
      </header>
      <div className="p-3">{children}</div>
    </section>
  );
}

