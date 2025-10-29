'use client';
import { useEffect, useState } from 'react';

export function SearchInput({ 
  placeholder, 
  onChange, 
  delay = 300 
}: { 
  placeholder?: string; 
  onChange: (q: string) => void; 
  delay?: number; 
}) {
  const [val, setVal] = useState('');
  
  useEffect(() => {
    const t = setTimeout(() => onChange(val.trim()), delay);
    return () => clearTimeout(t);
  }, [val, onChange, delay]);
  
  return (
    <input 
      className="input input-sm w-full max-w-xs" 
      placeholder={placeholder || 'Search...'} 
      value={val} 
      onChange={e => setVal(e.target.value)}
    />
  );
}

