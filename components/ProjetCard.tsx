'use client';
import { Projet } from '@/lib/types';
import { StatutBadge, PrioriteDot, AxeBadge, ProgressBar } from './Badges';
import { Pencil, Trash2, ArrowRight } from 'lucide-react';

interface Props {
  projet: Projet;
  allProjets: Projet[];
  onEdit: (p: Projet) => void;
  onDelete: (id: string) => void;
  onSelect: (p: Projet) => void;
}

export default function ProjetCard({ projet: p, allProjets, onEdit, onDelete, onSelect }: Props) {
  const depProjects = p.deps.map(id => allProjets.find(x => x.id === id)).filter(Boolean) as Projet[];
  const bloqueProjects = p.bloque.map(id => allProjets.find(x => x.id === id)).filter(Boolean) as Projet[];

  return (
    <div
      onClick={() => onSelect(p)}
      style={{
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        borderRadius: 12,
        padding: '14px 16px',
        cursor: 'pointer',
        transition: 'border-color 0.15s, box-shadow 0.15s',
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
      }}
      onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = 'var(--border2)'; (e.currentTarget as HTMLElement).style.boxShadow = '0 2px 8px rgba(0,0,0,0.06)'; }}
      onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = 'var(--border)'; (e.currentTarget as HTMLElement).style.boxShadow = 'none'; }}
    >
      {/* Row 1: title + statut */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flex: 1, minWidth: 0 }}>
          <PrioriteDot priorite={p.priorite} />
          <span style={{ fontSize: 14, fontWeight: 500, color: 'var(--text)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {p.titre}
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
          <StatutBadge statut={p.statut} />
          <button
            onClick={e => { e.stopPropagation(); onEdit(p); }}
            title="Modifier"
            style={{ padding: 5, borderRadius: 6, border: '1px solid var(--border)', background: 'var(--surface2)', cursor: 'pointer', display: 'flex', color: 'var(--text2)' }}>
            <Pencil size={12} />
          </button>
          <button
            onClick={e => { e.stopPropagation(); if (confirm(`Supprimer "${p.titre}" ?`)) onDelete(p.id); }}
            title="Supprimer"
            style={{ padding: 5, borderRadius: 6, border: '1px solid var(--border)', background: 'var(--surface2)', cursor: 'pointer', display: 'flex', color: 'var(--c-critique)' }}>
            <Trash2 size={12} />
          </button>
        </div>
      </div>

      {/* Row 2: meta */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
        <AxeBadge axe={p.axe} />
        <span style={{ fontSize: 12, color: 'var(--text3)' }}>{p.equipe}</span>
        <span style={{ fontSize: 12, color: 'var(--text3)' }}>
          <span style={{ fontWeight: 500, color: 'var(--text2)' }}>{p.responsable}</span>
        </span>
        <span style={{ fontSize: 12, color: 'var(--text3)', marginLeft: 'auto' }}>
          <span style={{ fontFamily: 'DM Mono, monospace', fontWeight: 500, color: 'var(--text2)' }}>{p.budget} FCFA</span>
        </span>
      </div>

      {/* Row 3: progress */}
      <ProgressBar value={p.avancement} statut={p.statut} />

      {/* Row 4: deps */}
      {(depProjects.length > 0 || bloqueProjects.length > 0) && (
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {depProjects.map(d => (
            <span key={d.id} style={{ fontSize: 10, padding: '2px 7px', borderRadius: 10, background: 'var(--c-attente-bg)', color: 'var(--c-attente)', border: '1px solid #fbbf2422', display: 'flex', alignItems: 'center', gap: 3 }}>
              ⟵ attend <em>{d.titre}</em>
            </span>
          ))}
          {bloqueProjects.map(b => (
            <span key={b.id} style={{ fontSize: 10, padding: '2px 7px', borderRadius: 10, background: 'var(--c-risque-bg)', color: 'var(--c-risque)', border: '1px solid #f4366422', display: 'flex', alignItems: 'center', gap: 3 }}>
              ⟶ bloque <em>{b.titre}</em>
            </span>
          ))}
        </div>
      )}

      {/* Tags */}
      {p.tags.length > 0 && (
        <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
          {p.tags.map(t => (
            <span key={t} style={{ fontSize: 10, padding: '2px 7px', borderRadius: 10, background: 'var(--surface2)', color: 'var(--text3)' }}>{t}</span>
          ))}
        </div>
      )}
    </div>
  );
}
