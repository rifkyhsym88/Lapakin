import React, { useState } from 'react';
import { Store, MapPin } from 'lucide-react';
import { SpaceListing } from '../types/lapakin';

interface SpaceImageProps {
  space: SpaceListing;
  className?: string;
}

export const SpaceImage: React.FC<SpaceImageProps> = ({ space, className = 'w-full h-full object-cover' }) => {
  const [failed, setFailed] = useState(false);

  if (space.imageUrl && !failed) {
    return (
      <img
        src={space.imageUrl}
        alt={`${space.title} di ${space.areaCluster}`}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={className}
      />
    );
  }

  return (
    <div
      className="w-full h-full bg-gradient-to-br from-zinc-100 via-orange-50/40 to-amber-50 flex flex-col justify-between p-5 select-none relative overflow-hidden"
      aria-label={`Ilustrasi arsitektural ${space.title}`}
    >
      {/* Architectural Grid Pattern */}
      <svg className="absolute inset-0 w-full h-full opacity-40 pointer-events-none" aria-hidden="true">
        <defs>
          <pattern id={`arch-${space.id}`} width="24" height="24" patternUnits="userSpaceOnUse">
            <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#d4d4d8" strokeWidth="0.8" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#arch-${space.id})`} />
      </svg>

      <div className="relative flex items-center justify-between text-xs text-zinc-600">
        <span className="font-medium text-zinc-800">{space.venueName}</span>
        <span className="font-mono tabular-nums text-zinc-700">{space.size}</span>
      </div>

      {/* Isometric Booth SVG Illustration */}
      <div className="relative my-auto flex items-center justify-center py-2">
        <svg viewBox="0 0 240 130" className="w-48 h-28" aria-hidden="true">
          {/* Floor Shadow */}
          <polygon points="120,115 45,86 120,58 195,86" fill="#fed7aa" opacity="0.65" />
          {/* Floor Slab */}
          <polygon points="120,108 52,82 120,56 188,82" fill="#ffffff" stroke="#ea580c" strokeWidth="1.5" />
          {/* Left Back Wall */}
          <polygon points="52,82 52,40 120,14 120,56" fill="#fff7ed" stroke="#ea580c" strokeWidth="1.5" />
          {/* Right Back Wall */}
          <polygon points="120,56 120,14 188,40 188,82" fill="#ffedd5" stroke="#ea580c" strokeWidth="1.5" />
          {/* Front Counter */}
          <polygon points="86,88 120,101 154,88 154,72 120,85 86,72" fill="#ea580c" />
          <polygon points="86,72 120,85 154,72 120,59" fill="#fb923c" />
          {/* Roof Canopy */}
          <polygon points="46,42 120,12 194,42 120,70" fill="#18181b" opacity="0.9" />
          <text x="120" y="45" textAnchor="middle" fill="#ffffff" fontSize="9" fontWeight="700" letterSpacing="1">
            {space.size.toUpperCase()}
          </text>
        </svg>
      </div>

      <div className="relative flex items-center justify-between text-xs text-zinc-700 border-t border-zinc-200/80 pt-2.5">
        <span className="inline-flex items-center gap-1 truncate">
          <MapPin className="w-3.5 h-3.5 text-orange-600 shrink-0" />
          <span className="truncate">{space.areaCluster}</span>
        </span>
        <span className="inline-flex items-center gap-1 font-medium text-zinc-800 shrink-0">
          <Store className="w-3.5 h-3.5 text-orange-600" />
          <span>{space.spatial.powerCapacityWatt}W</span>
        </span>
      </div>
    </div>
  );
};
