import React from 'react';
import type { Deal, Language } from '../types';
import { customerText, localizedNumber } from '../lib/customerLocale';

export function matchesChildrenAges(deal: Pick<Deal, 'ageRange' | 'targetAgeGroup'>, ages: number[]) {
  if (ages.length === 0) return true;
  for (const policy of [deal.targetAgeGroup, deal.ageRange]) {
    const label = policy?.split(/[·;]/)[0].trim();
    if (!label) continue;
    if (/^all ages$/i.test(label)) return true;
    const range = label.match(/^(?:ages?\s+)?(\d{1,2})\s*(?:[-–—]|to)\s*(\d{1,2})(?:\s*(?:years?|yrs?))?$/i);
    if (range) return ages.every(age => age >= Number(range[1]) && age <= Number(range[2]));
    const minimum = label.match(/^(?:ages?\s+)?(\d{1,2})\s*\+$/i);
    if (minimum) return ages.every(age => age >= Number(minimum[1]));
  }
  return false;
}

interface Props {
  ages: number[];
  onChange: (ages: number[]) => void;
  language: Language;
}

export function ChildrenAgeFilter({ ages, onChange, language }: Props) {
  const copy = (label: string) => customerText(label, language);
  const ageLabel = (age: number) => age === 0 ? copy('Under 1 year') : localizedNumber(age, language);

  return (
    <div className="my-3 flex flex-wrap items-center gap-2">
      <label className="inline-flex flex-wrap items-center gap-2 text-sm font-bold text-slate-800">
        {copy('Children’s ages')}
        <select className="rounded-xl border border-slate-300 bg-white px-3 py-2" value="" onChange={event => {
          if (event.target.value !== '') onChange([...ages, Number(event.target.value)].sort((a, b) => a - b));
        }}>
          <option value="">{copy('Add an age')}</option>
          {Array.from({ length: 18 }, (_, age) => (
            <option key={age} value={age} disabled={ages.includes(age)}>{ageLabel(age)}</option>
          ))}
        </select>
      </label>
      {ages.map(age => (
        <button key={age} type="button"
          aria-label={copy('Remove age {age}').replace('{age}', ageLabel(age))}
          className="min-h-9 rounded-full border border-blue-200 bg-blue-50 px-3 text-sm font-semibold text-blue-900"
          onClick={() => onChange(ages.filter(selected => selected !== age))}
        >
          {ageLabel(age)} <span aria-hidden="true">×</span>
        </button>
      ))}
      {ages.length > 0 && <p className="basis-full text-xs text-slate-600">{copy('Offers must match every selected age.')}</p>}
    </div>
  );
}
