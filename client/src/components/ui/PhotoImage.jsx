import { useState } from 'react';

export function PhotoImage({ src, alt, className = '' }) {
  const [failed, setFailed] = useState(false);
  return (
    <div className={`relative overflow-hidden bg-gradient-to-br from-emerald-950 via-emerald-800 to-amber-800 ${className}`}>
      {src && !failed && (
        <img src={src} alt={alt} loading="lazy" onError={() => setFailed(true)} className="absolute inset-0 w-full h-full object-cover" />
      )}
      <div className="absolute inset-0 bg-slate-950/15" />
    </div>
  );
}
