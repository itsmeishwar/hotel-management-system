import { useState } from 'react';

export function PhotoImage({ src, alt, credit, className = '' }) {
  const [failed, setFailed] = useState(false);
  return (
    <div className={`relative overflow-hidden bg-gradient-to-br from-emerald-950 via-emerald-800 to-amber-800 ${className}`}>
      {src && !failed && (
        <img src={src} alt={alt} loading="lazy" onError={() => setFailed(true)} className="absolute inset-0 w-full h-full object-cover" />
      )}
      <div className="absolute inset-0 bg-slate-950/15" />
      {credit && (
        <a
          href="https://unsplash.com/?utm_source=grandview_hotel&utm_medium=referral"
          target="_blank"
          rel="noreferrer"
          className="absolute bottom-2 right-2 rounded bg-black/35 px-2 py-1 text-[10px] text-white/90 backdrop-blur-sm"
        >
          Photo via Unsplash
        </a>
      )}
    </div>
  );
}
