'use client';
import { useState, useEffect, useMemo, useRef } from 'react';
import { Plus, Search, Map, LayoutGrid, Filter, Download, TrendingUp, AlertTriangle, CheckCircle, LogOut, Wifi, WifiOff } from 'lucide-react';
import { Projet } from '@/lib/types';
import { AXES, EQUIPES } from '@/lib/data';
import { fetchProjets, createProjet, updateProjet, deleteProjet, subscribeToChanges } from '@/lib/db';
import { createClient } from '@/lib/supabase/client';
import ProjetCard from '@/components/ProjetCard';
import ProjetModal from '@/components/ProjetModal';
import ProjetDetail from '@/components/ProjetDetail';
import { useRouter } from 'next/navigation'

type ViewMode = 'statut' | 'axe' | 'equipe' | 'liste';

const STATUT_LABELS: Record<string, string> = {
  'en-cours': 'En cours', attente: 'En attente', risque: 'En risque', cloture: 'Clôturé',
};
const AXE_COLORS: Record<string, string> = {
  Transformation: 'var(--c-transfo)', Croissance: 'var(--c-croissance)',
  Sécurité: 'var(--c-securite)', Ops: 'var(--c-ops)',
};
const STATUT_COLORS: Record<string, string> = {
  'en-cours': 'var(--c-en-cours)', attente: 'var(--c-attente)',
  risque: 'var(--c-risque)', cloture: 'var(--c-cloture)',
};

export default function Home() {
  const [projets, setProjets] = useState<Projet[]>([]);
  const [loading, setLoading] = useState(true);
  const [online, setOnline] = useState(true);
  const [toastMsg, setToastMsg] = useState('');
  const [viewMode, setViewMode] = useState<ViewMode>('statut');
  const [search, setSearch] = useState('');
  const [filterAxe, setFilterAxe] = useState('');
  const [filterStatut, setFilterStatut] = useState('');
  const [filterEquipe, setFilterEquipe] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [modal, setModal] = useState<{ open: boolean; projet?: Projet }>({ open: false });
  const [detail, setDetail] = useState<Projet | null>(null);
  const [userEmail, setUserEmail] = useState('');
  const toastTimer = useRef<ReturnType<typeof setTimeout>>();

  const router = useRouter()


  function toast(msg: string) {
    setToastMsg(msg);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastMsg(''), 3000);
  }

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => setUserEmail(data.user?.email || ''));

    fetchProjets()
      .then(setProjets)
      .catch(() => toast('Erreur de chargement'))
      .finally(() => setLoading(false));

    const unsub = subscribeToChanges(
      (p) => { setProjets(prev => [p, ...prev.filter(x => x.id !== p.id)]); toast(`✦ ${p.titre} ajouté par un collaborateur`); },
      (p) => { setProjets(prev => prev.map(x => x.id === p.id ? p : x)); toast(`↺ ${p.titre} mis à jour`); },
      (id) => { setProjets(prev => prev.filter(x => x.id !== id)); toast('Projet supprimé'); }
    );

    const handleOnline = () => setOnline(true);
    const handleOffline = () => setOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => { unsub(); window.removeEventListener('online', handleOnline); window.removeEventListener('offline', handleOffline); };
  }, []);

  async function handleSave(p: Projet) {
    try {
      const existing = projets.find(x => x.id === p.id);
      if (existing) {
        const updated = await updateProjet(p.id, p);
        setProjets(prev => prev.map(x => x.id === updated.id ? updated : x));
        toast('Projet mis à jour');
      } else {
        const { id, ...rest } = p;
        const created = await createProjet(rest);
        setProjets(prev => [created, ...prev]);
        toast('Projet créé');
      }
    } catch (e) {
      toast('Erreur : ' + (e as Error).message);
    }
  }

  async function handleDelete(id: string) {
    try {
      await deleteProjet(id);
      setProjets(prev => prev.filter(x => x.id !== id));
      toast('Projet supprimé');
    } catch (e) {
      toast('Erreur : ' + (e as Error).message);
    }
  }

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    location.href = '/login';
  }

  function exportJSON() {
    const blob = new Blob([JSON.stringify(projets, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'projets.json'; a.click();
    URL.revokeObjectURL(url);
  }

  const filtered = useMemo(() => projets.filter(p => {
    const q = search.toLowerCase();
    if (q && !p.titre.toLowerCase().includes(q) && !p.responsable.toLowerCase().includes(q) && !p.tags.some(t => t.toLowerCase().includes(q))) return false;
    if (filterAxe && p.axe !== filterAxe) return false;
    if (filterStatut && p.statut !== filterStatut) return false;
    if (filterEquipe && p.equipe !== filterEquipe) return false;
    return true;
  }), [projets, search, filterAxe, filterStatut, filterEquipe]);

  const stats = useMemo(() => ({
    total: projets.length,
    enCours: projets.filter(p => p.statut === 'en-cours').length,
    critique: projets.filter(p => p.priorite === 'critique').length,
    risque: projets.filter(p => p.statut === 'risque').length,
    budget: projets.reduce((s, p) => s + p.budget, 0),
    avgProgress: projets.length ? Math.round(projets.reduce((s, p) => s + p.avancement, 0) / projets.length) : 0,
  }), [projets]);

  function getGroups() {
    if (viewMode === 'liste') return [{ key: 'all', label: 'Tous les projets', items: filtered }];
    const k: 'statut' | 'axe' | 'equipe' = viewMode === 'statut' ? 'statut' : viewMode === 'axe' ? 'axe' : 'equipe';
    const order = viewMode === 'statut' ? ['en-cours', 'risque', 'attente', 'cloture'] : viewMode === 'axe' ? AXES : EQUIPES;
    const groups = order
      .map(key => ({ key, label: viewMode === 'statut' ? STATUT_LABELS[key] || key : key, items: filtered.filter(p => p[k] === key) }))
      .filter(g => g.items.length > 0);
    const known = new Set(order);
    const extra = filtered
      .map(p => p[k] as string)
      .filter((value, index, self) => self.indexOf(value) === index)
      .filter(value => !known.has(value));
    extra.forEach(key => { const items = filtered.filter(p => p[k] === key); if (items.length) groups.push({ key, label: key, items }); });
    return groups;
  }

  const btnBase: React.CSSProperties = { fontFamily: 'DM Sans, sans-serif', cursor: 'pointer' };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      {/* Toast */}
      {toastMsg && (
        <div className="anim-fade-up" style={{ position: 'fixed', bottom: 24, left: '50%', transform: 'translateX(-50%)', background: 'var(--text)', color: '#fff', fontSize: 13, padding: '10px 18px', borderRadius: 24, zIndex: 200, whiteSpace: 'nowrap', boxShadow: '0 4px 16px rgba(0,0,0,0.2)' }}>
          {toastMsg}
        </div>
      )}

      {/* Header */}
      <header style={{ background: 'var(--surface)', borderBottom: '1px solid var(--border)', position: 'sticky', top: 0, zIndex: 30 }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 16px', height: 56, display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flex: 1 }}>
            <div style={{ width: 48, height: 48, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <img src="/img/logo.png" alt="" />
            </div>
            <span style={{ fontSize: 15, fontWeight: 600, letterSpacing: '-0.01em' }}>EmiTek</span>
            {/* Realtime indicator */}
            <span title={online ? 'Synchronisation active' : 'Hors ligne'} style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, color: online ? 'var(--c-normale)' : 'var(--c-critique)', marginLeft: 8 }}>
              {online ? <Wifi size={12} /> : <WifiOff size={12} />}
              {online ? 'Live' : 'Offline'}
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {userEmail && <span style={{ fontSize: 11, color: 'var(--text3)', display: 'none' }} className="md-show">{userEmail}</span>}
            <button onClick={exportJSON} style={{ ...btnBase, padding: '7px 12px', fontSize: 12, borderRadius: 8, border: '1px solid var(--border2)', background: 'var(--surface)', color: 'var(--text2)', display: 'flex', alignItems: 'center', gap: 4 }}>
              <Download size={12} /> Exporter
            </button>
            <button onClick={handleLogout} style={{ ...btnBase, padding: '7px 10px', fontSize: 12, borderRadius: 8, border: '1px solid var(--border2)', background: 'var(--surface)', color: 'var(--text2)', display: 'flex', alignItems: 'center', gap: 4 }} title="Déconnexion">
              <LogOut size={12} />
            </button>
            <button onClick={() => setModal({ open: true })} style={{ ...btnBase, padding: '7px 14px', fontSize: 13, fontWeight: 500, borderRadius: 8, border: 'none', background: 'var(--text)', color: '#fff', display: 'flex', alignItems: 'center', gap: 6 }}>
              <Plus size={14} /> Nouveau
            </button>
                <button onClick={() => router.push('/carte')} style={{ ...btnBase, padding: '7px 12px', fontSize: 12, borderRadius: 8, border: '1px solid var(--border2)', background: 'var(--surface)', color: 'var(--text2)', display: 'flex', alignItems: 'center', gap: 4 }}>
                  <Map size={12} /> Carte visuelle
                </button>
          </div>
        </div>
      </header>

      <main style={{ maxWidth: 1200, margin: '0 auto', padding: '20px 16px' }}>
        {loading ? (
          <div style={{ textAlign: 'center', padding: '80px 0', color: 'var(--text3)' }}>
            <div style={{ fontSize: 13 }}>Chargement des projets…</div>
          </div>
        ) : (
          <>
            {/* Metrics */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 10, marginBottom: 20 }} className="stagger">
              {[
                { label: 'Total projets', value: stats.total, sub: `${stats.enCours} actifs`, icon: <LayoutGrid size={14} /> },
                { label: 'Critiques', value: stats.critique, sub: 'priorité haute', icon: <AlertTriangle size={14} />, color: 'var(--c-critique)' },
                { label: 'En risque', value: stats.risque, sub: 'à arbitrer', icon: <AlertTriangle size={14} />, color: 'var(--c-attente)' },
                { label: 'Avancement moy.', value: `${stats.avgProgress}%`, sub: 'portefeuille', icon: <TrendingUp size={14} />, color: 'var(--c-en-cours)' },
                { label: 'Budget total', value: `${stats.budget} FCFA`, sub: 'engagé', icon: <CheckCircle size={14} /> },
              ].map(s => (
                <div key={s.label} style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 12, padding: '12px 14px' }}>
                  <div style={{ fontSize: 11, color: 'var(--text3)', marginBottom: 4, display: 'flex', alignItems: 'center', gap: 4 }}>
                    <span style={{ color: s.color || 'var(--text3)' }}>{s.icon}</span> {s.label}
                  </div>
                  <div style={{ fontSize: 22, fontWeight: 600, color: s.color || 'var(--text)', fontFamily: 'DM Mono, monospace' }}>{s.value}</div>
                  <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 2 }}>{s.sub}</div>
                </div>
              ))}
            </div>

            {/* Toolbar */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14, flexWrap: 'wrap' }}>
              <div style={{ position: 'relative', flex: '1 1 200px', minWidth: 0 }}>
                <Search size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text3)', pointerEvents: 'none' }} />
                <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Rechercher…"
                  style={{ width: '100%', padding: '8px 12px 8px 32px', fontSize: 13, border: '1px solid var(--border2)', borderRadius: 8, background: 'var(--surface)', color: 'var(--text)', fontFamily: 'DM Sans, sans-serif', outline: 'none' }} />
              </div>
              <div style={{ display: 'flex', border: '1px solid var(--border2)', borderRadius: 8, overflow: 'hidden', flexShrink: 0 }}>
                {(['statut', 'axe', 'equipe', 'liste'] as ViewMode[]).map((v, i) => (
                  <button key={v} onClick={() => setViewMode(v)}
                    style={{ ...btnBase, padding: '7px 12px', fontSize: 12, border: 'none', borderRight: i < 3 ? '1px solid var(--border)' : 'none', background: viewMode === v ? 'var(--text)' : 'var(--surface)', color: viewMode === v ? '#fff' : 'var(--text2)', fontWeight: viewMode === v ? 500 : 400 }}>
                    {['Statut', 'Axe', 'Équipe', 'Liste'][i]}
                  </button>
                ))}
              </div>
              <button onClick={() => setShowFilters(f => !f)}
                style={{ ...btnBase, padding: '7px 12px', fontSize: 12, borderRadius: 8, border: `1px solid ${showFilters ? 'var(--accent)' : 'var(--border2)'}`, background: showFilters ? 'var(--accent-light)' : 'var(--surface)', color: showFilters ? 'var(--accent)' : 'var(--text2)', display: 'flex', alignItems: 'center', gap: 4 }}>
                <Filter size={12} /> Filtres {(filterAxe || filterStatut || filterEquipe) ? '●' : ''}
              </button>
            </div>

            {showFilters && (
              <div className="anim-fade-up" style={{ display: 'flex', gap: 10, marginBottom: 14, flexWrap: 'wrap', padding: '12px 14px', background: 'var(--surface)', borderRadius: 10, border: '1px solid var(--border)' }}>
                {[
                  { label: 'Axe', value: filterAxe, set: setFilterAxe, opts: AXES },
                  { label: 'Statut', value: filterStatut, set: setFilterStatut, opts: ['en-cours', 'attente', 'risque', 'cloture'] },
                  { label: 'Équipe', value: filterEquipe, set: setFilterEquipe, opts: EQUIPES },
                ].map(f => (
                  <div key={f.label} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <label style={{ fontSize: 12, color: 'var(--text3)' }}>{f.label}</label>
                    <select value={f.value} onChange={e => f.set(e.target.value)}
                      style={{ fontSize: 12, padding: '5px 10px', borderRadius: 6, border: '1px solid var(--border2)', background: 'var(--surface)', color: 'var(--text)', fontFamily: 'DM Sans, sans-serif', outline: 'none' }}>
                      <option value="">Tous</option>
                      {f.opts.map(o => <option key={o}>{o}</option>)}
                    </select>
                  </div>
                ))}
                {(filterAxe || filterStatut || filterEquipe) && (
                  <button onClick={() => { setFilterAxe(''); setFilterStatut(''); setFilterEquipe(''); }}
                    style={{ ...btnBase, fontSize: 12, padding: '5px 10px', borderRadius: 6, border: '1px solid var(--border2)', background: 'var(--surface2)', color: 'var(--text2)' }}>
                    Réinitialiser
                  </button>
                )}
              </div>
            )}

            {/* Groups */}
            {filtered.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--text3)', fontSize: 14 }}>
                Aucun projet.{' '}
                <button onClick={() => setModal({ open: true })} style={{ ...btnBase, color: 'var(--accent)', background: 'none', border: 'none', fontSize: 14 }}>
                  Créer le premier ?
                </button>
             
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
                {getGroups().map(group => (
                  <div key={group.key}>
                    {viewMode !== 'liste' && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                        <span style={{ fontSize: 13, fontWeight: 600, color: viewMode === 'statut' ? STATUT_COLORS[group.key] : viewMode === 'axe' ? AXE_COLORS[group.key] : 'var(--text)' }}>
                          {group.label}
                        </span>
                        <span style={{ fontSize: 11, color: 'var(--text3)', fontFamily: 'DM Mono, monospace' }}>{group.items.length}</span>
                        <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
                      </div>
                    )}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 10 }} className="stagger">
                      {group.items.map(p => (
                        <ProjetCard key={p.id} projet={p} allProjets={projets}
                          onEdit={proj => setModal({ open: true, projet: proj })}
                          onDelete={handleDelete}
                          onSelect={setDetail} />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </main>

      {modal.open && (
        <ProjetModal projet={modal.projet} allProjets={projets} onSave={handleSave} onClose={() => setModal({ open: false })} />
      )}
      {detail && (
        <ProjetDetail projet={detail} allProjets={projets}
          onEdit={proj => { setDetail(null); setModal({ open: true, projet: proj }); }}
          onClose={() => setDetail(null)} />
      )}
    </div>
  );
}
