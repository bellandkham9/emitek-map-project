'use client';
import { Statut, Priorite, Axe } from '@/lib/types';

export function StatutBadge({ statut }: { statut: Statut }) {
  const map: Record<Statut, { label: string; color: string; bg: string }> = {
    'en-cours': { label: 'En cours', color: 'var(--c-en-cours)', bg: 'var(--c-en-cours-bg)' },
    'attente':  { label: 'En attente', color: 'var(--c-attente)', bg: 'var(--c-attente-bg)' },
    'risque':   { label: 'En risque', color: 'var(--c-risque)', bg: 'var(--c-risque-bg)' },
    'cloture':  { label: 'Clôturé', color: 'var(--c-cloture)', bg: 'var(--c-cloture-bg)' },
  };
  const s = map[statut];
  return (
    <span style={{ background: s.bg, color: s.color, fontSize: 11, fontWeight: 500, padding: '3px 9px', borderRadius: 20, whiteSpace: 'nowrap', border: `1px solid ${s.color}22` }}>
      {s.label}
    </span>
  );
}

export function PrioriteDot({ priorite }: { priorite: Priorite }) {
  const map: Record<Priorite, string> = {
    critique: 'var(--c-critique)',
    haute: 'var(--c-haute)',
    normale: 'var(--c-normale)',
  };
  return (
    <span title={`Priorité ${priorite}`} style={{ width: 8, height: 8, borderRadius: '50%', background: map[priorite], display: 'inline-block', flexShrink: 0 }} />
  );
}

export function AxeBadge({ axe }: { axe: Axe }) {
  const map: Record<string, string> = {
    Transformation: 'var(--c-transfo)',
    Croissance: 'var(--c-croissance)',
    Sécurité: 'var(--c-securite)',
    Ops: 'var(--c-ops)',
  };
  const color = map[axe] || '#666';
  return (
    <span style={{ fontSize: 11, color, fontWeight: 500 }}>● {axe}</span>
  );
}

export function ProgressBar({ value, statut }: { value: number; statut: Statut }) {
  const colors: Record<Statut, string> = {
    'en-cours': 'var(--c-en-cours)',
    'attente': 'var(--c-attente)',
    'risque': 'var(--c-risque)',
    'cloture': 'var(--c-cloture)',
  };
  return (
    <div style={{ width: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'flex-end', fontSize: 11, color: 'var(--text3)', marginBottom: 3 }}>{value}%</div>
      <div style={{ height: 4, borderRadius: 2, background: 'var(--surface2)', overflow: 'hidden' }}>
        <div style={{ height: '100%', width: `${value}%`, borderRadius: 2, background: colors[statut], transition: 'width 0.5s ease' }} />
      </div>
    </div>
  );
}
