'use client';
import { useState, useEffect } from 'react';
import { X, Plus, Trash2 } from 'lucide-react';
import { Projet, Statut, Priorite } from '@/lib/types';
import { AXES, EQUIPES } from '@/lib/data';

interface Props {
  projet?: Projet | null;
  allProjets: Projet[];
  onSave: (p: Projet) => void;
  onClose: () => void;
}

const EMPTY: Omit<Projet, 'id'> = {
  titre: '', description: '', axe: 'Croissance', statut: 'en-cours',
  equipe: 'Produit', responsable: '', budget: 0, avancement: 0,
  priorite: 'normale', dateDebut: '', dateFin: '', deps: [], bloque: [], tags: [],
};

export default function ProjetModal({ projet, allProjets, onSave, onClose }: Props) {
  const [form, setForm] = useState<Omit<Projet, 'id'>>(projet ? { ...projet } : { ...EMPTY });
  const [tagInput, setTagInput] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [onClose]);

  function set<K extends keyof typeof form>(k: K, v: typeof form[K]) {
    setForm(f => ({ ...f, [k]: v }));
    setErrors(e => { const n = { ...e }; delete n[k as string]; return n; });
  }

  function validate() {
    const e: Record<string, string> = {};
    if (!form.titre.trim()) e.titre = 'Titre requis';
    if (!form.responsable.trim()) e.responsable = 'Responsable requis';
    if (form.avancement < 0 || form.avancement > 100) e.avancement = '0–100';
    return e;
  }

  function submit() {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    
    onSave({ ...form, id: projet?.id || crypto.randomUUID() });
    onClose();
  }

  function addTag() {
    const t = tagInput.trim();
    if (t && !form.tags.includes(t)) { set('tags', [...form.tags, t]); }
    setTagInput('');
  }

  const others = allProjets.filter(p => p.id !== projet?.id);

  const label = (txt: string, err?: string) => (
    <label style={{ fontSize: 12, fontWeight: 500, color: err ? 'var(--c-critique)' : 'var(--text2)', marginBottom: 4, display: 'block' }}>
      {txt}{err ? ` — ${err}` : ''}
    </label>
  );

  const input = (style?: React.CSSProperties) => ({
    style: {
      width: '100%', padding: '8px 12px', fontSize: 14,
      border: '1px solid var(--border2)', borderRadius: 8,
      background: 'var(--surface)', color: 'var(--text)',
      outline: 'none', fontFamily: 'DM Sans, sans-serif',
      ...style,
    } as React.CSSProperties,
  });

  return (
    <div
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', zIndex: 100, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', padding: '0' }}
      className="anim-fade"
    >
      <div
        className="anim-slide"
        style={{
          background: 'var(--surface)', width: '100%', maxWidth: 640,
          maxHeight: '92vh', overflowY: 'auto', borderRadius: '16px 16px 0 0',
          boxShadow: '0 -8px 40px rgba(0,0,0,0.15)',
        }}
      >
        {/* Header */}
        <div style={{ position: 'sticky', top: 0, background: 'var(--surface)', zIndex: 10, padding: '16px 20px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <h2 style={{ fontSize: 16, fontWeight: 600 }}>{projet ? 'Modifier le projet' : 'Nouveau projet'}</h2>
          <button onClick={onClose} style={{ padding: 6, borderRadius: 8, border: 'none', background: 'var(--surface2)', cursor: 'pointer', display: 'flex', alignItems: 'center', color: 'var(--text2)' }}>
            <X size={16} />
          </button>
        </div>

        <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Titre */}
          <div>
            {label('Titre du projet', errors.titre)}
            <input {...input({ borderColor: errors.titre ? 'var(--c-critique)' : undefined })}
              value={form.titre} placeholder="Ex: Refonte app mobile"
              onChange={e => set('titre', e.target.value)} />
          </div>

          {/* Description */}
          <div>
            {label('Description')}
            <textarea {...input({ height: 80, resize: 'vertical' })}
              value={form.description} placeholder="Objectifs, périmètre, contexte…"
              onChange={e => set('description', e.target.value)} />
          </div>

          {/* Axe + Statut */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              {label('Axe stratégique')}
              <select {...input()} value={form.axe} onChange={e => set('axe', e.target.value)}>
                {AXES.map(a => <option key={a}>{a}</option>)}
              </select>
            </div>
            <div>
              {label('Statut')}
              <select {...input()} value={form.statut} onChange={e => set('statut', e.target.value as Statut)}>
                <option value="en-cours">En cours</option>
                <option value="attente">En attente</option>
                <option value="risque">En risque</option>
                <option value="cloture">Clôturé</option>
              </select>
            </div>
          </div>

          {/* Équipe + Responsable */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              {label('Équipe')}
              <select {...input()} value={form.equipe} onChange={e => set('equipe', e.target.value)}>
                {EQUIPES.map(eq => <option key={eq}>{eq}</option>)}
              </select>
            </div>
            <div>
              {label('Responsable', errors.responsable)}
              <input {...input({ borderColor: errors.responsable ? 'var(--c-critique)' : undefined })}
                value={form.responsable} placeholder="Ex: Marie D."
                onChange={e => set('responsable', e.target.value)} />
            </div>
          </div>

          {/* Priorité + Budget */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              {label('Priorité')}
              <select {...input()} value={form.priorite} onChange={e => set('priorite', e.target.value as Priorite)}>
                <option value="critique">Critique</option>
                <option value="haute">Haute</option>
                <option value="normale">Normale</option>
              </select>
            </div>
            <div>
              {label('Budget (FCFA)')}
              <input {...input()} type="number" min={0} value={form.budget}
                onChange={e => set('budget', Number(e.target.value))} />
            </div>
          </div>

          {/* Avancement */}
          <div>
            {label('Avancement (%)', errors.avancement)}
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <input type="range" min={0} max={100} value={form.avancement}
                onChange={e => set('avancement', Number(e.target.value))}
                style={{ flex: 1, accentColor: 'var(--accent)' }} />
              <span className="mono" style={{ fontSize: 14, fontWeight: 500, minWidth: 36, textAlign: 'right' }}>{form.avancement}%</span>
            </div>
          </div>

          {/* Dates */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              {label('Date de début')}
              <input {...input()} type="date" value={form.dateDebut}
                onChange={e => set('dateDebut', e.target.value)} />
            </div>
            <div>
              {label('Date de fin prévue')}
              <input {...input()} type="date" value={form.dateFin}
                onChange={e => set('dateFin', e.target.value)} />
            </div>
          </div>

          {/* Dépendances */}
          {others.length > 0 && (
            <div>
              {label('Ce projet dépend de…')}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {others.map(p => (
                  <button key={p.id}
                    onClick={() => set('deps', form.deps.includes(p.id) ? form.deps.filter(d => d !== p.id) : [...form.deps, p.id])}
                    style={{
                      fontSize: 12, padding: '4px 10px', borderRadius: 20, cursor: 'pointer',
                      border: `1px solid ${form.deps.includes(p.id) ? 'var(--c-en-cours)' : 'var(--border2)'}`,
                      background: form.deps.includes(p.id) ? 'var(--c-en-cours-bg)' : 'var(--surface)',
                      color: form.deps.includes(p.id) ? 'var(--c-en-cours)' : 'var(--text2)',
                      fontFamily: 'DM Sans, sans-serif',
                    }}>
                    {p.titre}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Tags */}
          <div>
            {label('Tags')}
            <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
              <input {...input({ flex: 1 } as React.CSSProperties)}
                value={tagInput} placeholder="Ajouter un tag…"
                onChange={e => setTagInput(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addTag(); } }} />
              <button onClick={addTag}
                style={{ padding: '8px 12px', borderRadius: 8, border: '1px solid var(--border2)', background: 'var(--surface2)', cursor: 'pointer', color: 'var(--text2)' }}>
                <Plus size={14} />
              </button>
            </div>
            {form.tags.length > 0 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {form.tags.map(t => (
                  <span key={t} style={{ fontSize: 11, padding: '3px 8px', borderRadius: 12, background: 'var(--surface2)', color: 'var(--text2)', display: 'flex', alignItems: 'center', gap: 4 }}>
                    {t}
                    <button onClick={() => set('tags', form.tags.filter(x => x !== t))}
                      style={{ border: 'none', background: 'none', cursor: 'pointer', padding: 0, display: 'flex', color: 'var(--text3)' }}>
                      <X size={10} />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div style={{ position: 'sticky', bottom: 0, background: 'var(--surface)', padding: '12px 20px', borderTop: '1px solid var(--border)', display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
          <button onClick={onClose}
            style={{ padding: '9px 16px', fontSize: 14, borderRadius: 8, border: '1px solid var(--border2)', background: 'var(--surface2)', cursor: 'pointer', color: 'var(--text2)', fontFamily: 'DM Sans, sans-serif' }}>
            Annuler
          </button>
          <button onClick={submit}
            style={{ padding: '9px 20px', fontSize: 14, fontWeight: 500, borderRadius: 8, border: 'none', background: 'var(--text)', color: '#fff', cursor: 'pointer', fontFamily: 'DM Sans, sans-serif' }}>
            {projet ? 'Enregistrer' : 'Créer le projet'}
          </button>
        </div>
      </div>
    </div>
  );
}
