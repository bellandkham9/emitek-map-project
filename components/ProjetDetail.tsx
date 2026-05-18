'use client';
import { Projet } from '@/lib/types';
import { X, Pencil, Calendar, Users, TrendingUp, Tag, Link2 } from 'lucide-react';
import { StatutBadge, PrioriteDot, AxeBadge, ProgressBar } from './Badges';

interface Props {
  projet: Projet;
  allProjets: Projet[];
  onEdit: (p: Projet) => void;
  onClose: () => void;
}

function formatDate(d: string) {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
}

export default function ProjetDetail({ projet: p, allProjets, onEdit, onClose }: Props) {
  const depProjects = p.deps.map(id => allProjets.find(x => x.id === id)).filter(Boolean) as Projet[];
  const bloqueProjects = p.bloque.map(id => allProjets.find(x => x.id === id)).filter(Boolean) as Projet[];

  const section = (icon: React.ReactNode, title: string, children: React.ReactNode) => (
    <div style={{ borderTop: '1px solid var(--border)', paddingTop: 16, marginTop: 16 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 10, fontSize: 12, fontWeight: 500, color: 'var(--text2)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
        {icon}{title}
      </div>
      {children}
    </div>
  );

  return (
    <div
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
      style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.3)', zIndex: 50 }}
      className="anim-fade"
    >
      <div
        className="anim-slide"
        style={{
          position: 'absolute', right: 0, top: 0, bottom: 0,
          width: '100%', maxWidth: 420,
          background: 'var(--surface)', overflowY: 'auto',
          boxShadow: '-8px 0 40px rgba(0,0,0,0.12)',
        }}
      >
        {/* Header */}
        <div style={{ position: 'sticky', top: 0, background: 'var(--surface)', zIndex: 10, padding: '16px 20px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <PrioriteDot priorite={p.priorite} />
            <span style={{ fontSize: 15, fontWeight: 600 }}>{p.titre}</span>
          </div>
          <div style={{ display: 'flex', gap: 6 }}>
            <button onClick={() => onEdit(p)}
              style={{ padding: '6px 10px', fontSize: 12, borderRadius: 8, border: '1px solid var(--border2)', background: 'var(--surface2)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4, color: 'var(--text2)', fontFamily: 'DM Sans, sans-serif' }}>
              <Pencil size={12} /> Modifier
            </button>
            <button onClick={onClose}
              style={{ padding: 6, borderRadius: 8, border: 'none', background: 'var(--surface2)', cursor: 'pointer', display: 'flex', color: 'var(--text2)' }}>
              <X size={16} />
            </button>
          </div>
        </div>

        <div style={{ padding: 20 }}>
          {/* Status row */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16, flexWrap: 'wrap' }}>
            <StatutBadge statut={p.statut} />
            <AxeBadge axe={p.axe} />
            <span style={{ fontSize: 12, color: 'var(--text3)', marginLeft: 'auto', fontFamily: 'DM Mono, monospace', fontWeight: 500 }}>{p.budget} FCFA</span>
          </div>

          {/* Description */}
          {p.description && (
            <p style={{ fontSize: 14, color: 'var(--text2)', lineHeight: 1.6 }}>{p.description}</p>
          )}

          {/* Progress */}
          <div style={{ marginTop: 16 }}>
            <ProgressBar value={p.avancement} statut={p.statut} />
          </div>

          {/* Équipe & dates */}
          {section(
            <Users size={12} />, 'Équipe',
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {[
                { label: 'Équipe', value: p.equipe },
                { label: 'Responsable', value: p.responsable },
              ].map(({ label, value }) => (
                <div key={label} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                  <span style={{ color: 'var(--text3)' }}>{label}</span>
                  <span style={{ fontWeight: 500 }}>{value || '—'}</span>
                </div>
              ))}
            </div>
          )}

          {section(
            <Calendar size={12} />, 'Calendrier',
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {[
                { label: 'Début', value: formatDate(p.dateDebut) },
                { label: 'Fin prévue', value: formatDate(p.dateFin) },
              ].map(({ label, value }) => (
                <div key={label} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                  <span style={{ color: 'var(--text3)' }}>{label}</span>
                  <span style={{ fontWeight: 500, fontFamily: 'DM Mono, monospace', fontSize: 12 }}>{value}</span>
                </div>
              ))}
            </div>
          )}

          {(depProjects.length > 0 || bloqueProjects.length > 0) && section(
            <Link2 size={12} />, 'Interdépendances',
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {depProjects.map(d => (
                <div key={d.id} style={{ fontSize: 12, padding: '6px 10px', borderRadius: 8, background: 'var(--c-attente-bg)', color: 'var(--c-attente)', display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span>⟵</span> <span>attend <strong>{d.titre}</strong></span>
                </div>
              ))}
              {bloqueProjects.map(b => (
                <div key={b.id} style={{ fontSize: 12, padding: '6px 10px', borderRadius: 8, background: 'var(--c-risque-bg)', color: 'var(--c-risque)', display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span>⟶</span> <span>bloque <strong>{b.titre}</strong></span>
                </div>
              ))}
            </div>
          )}

          {p.tags.length > 0 && section(
            <Tag size={12} />, 'Tags',
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {p.tags.map(t => (
                <span key={t} style={{ fontSize: 12, padding: '4px 10px', borderRadius: 12, background: 'var(--surface2)', color: 'var(--text2)' }}>{t}</span>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
