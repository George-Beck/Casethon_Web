'use client';

import { SPECIES, type Species } from '@/lib/types';

interface ProbabilityBarsProps {
  probs: Record<Species, number>;
  topClass: Species;
}

const speciesColors: Record<Species, string> = {
  Scallop: 'bg-blue-500',
  Roundfish: 'bg-green-500',
  Crab: 'bg-orange-500',
  Whelk: 'bg-purple-500',
  Skate: 'bg-pink-500',
  Flatfish: 'bg-yellow-500',
  Eel: 'bg-red-500',
};

export function ProbabilityBars({ probs, topClass }: ProbabilityBarsProps) {
  const sortedSpecies = SPECIES.sort((a, b) => probs[b] - probs[a]);

  return (
    <div className="space-y-2">
      {sortedSpecies.map((species) => {
        const prob = probs[species];
        const percentage = Math.round(prob * 100);
        const isTop = species === topClass;
        
        return (
          <div key={species} className="space-y-1">
            <div className="flex items-center justify-between">
              <span className={`text-xs font-medium ${isTop ? 'text-foreground' : 'text-muted-foreground'}`}>
                {species}
              </span>
              <span className={`text-xs ${isTop ? 'font-bold text-foreground' : 'text-muted-foreground'}`}>
                {percentage}%
              </span>
            </div>
            <div className="w-full bg-muted rounded-full h-2">
              <div
                className={`h-2 rounded-full transition-all duration-300 ${
                  isTop ? speciesColors[species] : 'bg-muted-foreground/30'
                }`}
                style={{ width: `${percentage}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
