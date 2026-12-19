import { useState } from 'react';
import type { FlavorConcept } from '../data/presentationData';

interface FlavorMediaProps {
  flavor: FlavorConcept;
}

export function FlavorMedia({ flavor }: FlavorMediaProps) {
  const [imgError, setImgError] = useState(false);

  if (flavor.image && !imgError) {
    return (
      <img
        src={flavor.image}
        alt={`${flavor.faName} — ${flavor.enName}`}
        referrerPolicy="no-referrer"
        loading="lazy"
        onError={() => setImgError(true)}
        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
      />
    );
  }

  // Bespoke studio botanical/material swatch plate for flavors without photo slots
  return (
    <div
      className="relative flex h-full w-full items-center justify-center overflow-hidden"
      style={{
        background: `radial-gradient(circle at 32% 28%, ${flavor.swatchColors.ribbon}, ${flavor.swatchColors.base} 68%, ${flavor.swatchColors.fleck} 125%)`,
      }}
    >
      <svg
        viewBox="0 0 120 120"
        className="h-20 w-20 opacity-85"
        aria-hidden="true"
      >
        {flavor.id === 'vanilla' ? (
          <g fill="none" stroke="#30251F" strokeWidth="1.4" strokeLinecap="round">
            <path d="M35 88 C45 58, 68 38, 86 24" />
            <path d="M39 91 C52 66, 72 47, 90 32" opacity="0.65" />
            <circle cx="54" cy="64" r="1.4" fill="#30251F" />
            <circle cx="63" cy="54" r="1.2" fill="#30251F" />
            <circle cx="71" cy="46" r="1.5" fill="#30251F" />
            <circle cx="48" cy="72" r="1.1" fill="#30251F" />
          </g>
        ) : (
          <g fill="none" stroke="#F3EFE7" strokeWidth="1.4">
            <ellipse cx="54" cy="62" rx="18" ry="15" transform="rotate(-18 54 62)" />
            <path d="M40 56 C48 48, 62 49, 69 57" opacity="0.7" />
            <ellipse cx="74" cy="49" rx="13" ry="11" transform="rotate(14 74 49)" opacity="0.8" />
          </g>
        )}
      </svg>
      <span className="font-en-serif absolute bottom-2 right-2.5 text-[10px] tracking-[0.18em] uppercase text-[#30251F]/65">
        {flavor.enName}
      </span>
    </div>
  );
}
