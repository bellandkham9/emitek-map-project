'use client'
import { useState, useEffect, useRef, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowLeft, Download, RefreshCw } from 'lucide-react'
import { fetchProjets } from '@/lib/db'
import { Projet } from '@/lib/types'

const AXE_COLORS: Record<string, { fill: string; stroke: string; text: string; zone: string; zoneStroke: string }> = {
  Croissance:     { fill: '#5DCAA5', stroke: '#0F6E56', text: '#04342C', zone: '#E1F5EE', zoneStroke: '#5DCAA5' },
  Transformation: { fill: '#AFA9EC', stroke: '#534AB7', text: '#26215C', zone: '#EEEDFE', zoneStroke: '#AFA9EC' },
  Ops:            { fill: '#85B7EB', stroke: '#185FA5', text: '#042C53', zone: '#E6F1FB', zoneStroke: '#85B7EB' },
  Sécurité:       { fill: '#F09595', stroke: '#A32D2D', text: '#501313', zone: '#FCEBEB', zoneStroke: '#F09595' },
}

const PRIO_RING: Record<string, { r: number; ring: number; ringColor: string; dasharray: string }> = {
  critique: { r: 36, ring: 46, ringColor: '#D85A30', dasharray: '4 3' },
  haute:    { r: 28, ring: 38, ringColor: '#EF9F27', dasharray: '6 4' },
  normale:  { r: 22, ring: 0,  ringColor: 'none',   dasharray: '' },
}

const STATUT_BADGE: Record<string, string> = {
  'en-cours': '#1D9E75',
  'attente':  '#BA7517',
  'risque':   '#E24B4A',
  'cloture':  '#888780',
}

interface NodePos { id: string; cx: number; cy: number; r: number }

function layoutNodes(projets: Projet[]): NodePos[] {
  const axes = ['Croissance', 'Transformation', 'Ops', 'Sécurité']
  const quadrants = [
    { x: 30,  y: 60,  w: 290, h: 320 },
    { x: 350, y: 60,  w: 300, h: 320 },
    { x: 30,  y: 400, w: 290, h: 320 },
    { x: 350, y: 400, w: 300, h: 320 },
  ]
  const positions: NodePos[] = []
  axes.forEach((axe, qi) => {
    const group = projets.filter(p => p.axe === axe)
    const q = quadrants[qi]
    const cols = Math.ceil(Math.sqrt(group.length || 1))
    group.forEach((p, i) => {
      const col = i % cols
      const row = Math.floor(i / cols)
      const totalCols = Math.min(cols, group.length)
      const totalRows = Math.ceil(group.length / cols)
      const cellW = q.w / totalCols
      const cellH = q.h / totalRows
      const cx = q.x + cellW * col + cellW / 2
      const cy = q.y + cellH * row + cellH / 2
      const r = PRIO_RING[p.priorite]?.r ?? 22
      positions.push({ id: p.id, cx, cy, r })
    })
  })
  return positions
}

export default function CartePage() {
  const [projets, setProjets] = useState<Projet[]>([])
  const [loading, setLoading] = useState(true)
  const [tooltip, setTooltip] = useState<{ p: Projet; x: number; y: number } | null>(null)
  const svgRef = useRef<SVGSVGElement>(null)
  const router = useRouter()

  useEffect(() => {
    fetchProjets().then(setProjets).finally(() => setLoading(false))
  }, [])

  const positions = layoutNodes(projets)
  const getPos = (id: string) => positions.find(p => p.id === id)

  function downloadPNG() {
    const svg = svgRef.current
    if (!svg) return
    const serializer = new XMLSerializer()
    const svgStr = serializer.serializeToString(svg)
    const scale = 2
    const vb = svg.viewBox.baseVal
    const canvas = document.createElement('canvas')
    canvas.width = vb.width * scale
    canvas.height = vb.height * scale
    const ctx = canvas.getContext('2d')!
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    const img = new Image()
    const blob = new Blob([svgStr], { type: 'image/svg+xml' })
    const url = URL.createObjectURL(blob)
    img.onload = () => {
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
      const a = document.createElement('a')
      a.download = 'cartographie-projets.png'
      a.href = canvas.toDataURL('image/png')
      a.click()
      URL.revokeObjectURL(url)
    }
    img.src = url
  }

  const VW = 680
  const VH = 800

  const btn: React.CSSProperties = {
    display: 'flex', alignItems: 'center', gap: 6,
    padding: '8px 14px', fontSize: 13, borderRadius: 8,
    border: '1px solid var(--border2)', background: 'var(--surface)',
    color: 'var(--text2)', cursor: 'pointer', fontFamily: 'DM Sans, sans-serif',
  }

    // Ajoute cet état en haut du composant avec les autres useState :
    const [today, setToday] = useState('')

    useEffect(() => {
    setToday(new Date().toLocaleDateString('fr-FR', {
        weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
    }))
    }, [])

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      {/* Header */}
      <header style={{ background: 'var(--surface)', borderBottom: '1px solid var(--border)', position: 'sticky', top: 0, zIndex: 30 }}>
        <div style={{ maxWidth: 900, margin: '0 auto', padding: '0 16px', height: 56, display: 'flex', alignItems: 'center', gap: 12 }}>
          <button onClick={() => router.push('/')} style={btn}>
            <ArrowLeft size={14} /> Retour
          </button>
          <span style={{ fontSize: 15, fontWeight: 600, flex: 1 }}>Cartographie visuelle</span>
          <button onClick={() => fetchProjets().then(setProjets)} style={btn}>
            <RefreshCw size={13} /> Actualiser
          </button>
          <button onClick={downloadPNG} style={{ ...btn, background: 'var(--text)', color: '#fff', border: 'none' }}>
            <Download size={13} /> Télécharger PNG
          </button>
        </div>
      </header>

      <main style={{ maxWidth: 900, margin: '0 auto', padding: '24px 16px' }}>
        {loading ? (
          <div style={{ textAlign: 'center', padding: '80px 0', color: 'var(--text3)', fontSize: 14 }}>
            Chargement de la cartographie…
          </div>
        ) : projets.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '80px 0', color: 'var(--text3)', fontSize: 14 }}>
            Aucun projet à afficher.
          </div>
        ) : (
          <div style={{ background: 'var(--surface)', borderRadius: 16, border: '1px solid var(--border)', padding: 16, position: 'relative' }}>
            {/* Tooltip */}
            {tooltip && (
              <div style={{
                position: 'absolute', zIndex: 20, pointerEvents: 'none',
                left: tooltip.x + 12, top: tooltip.y - 10,
                background: 'var(--surface)', border: '1px solid var(--border2)',
                borderRadius: 10, padding: '10px 14px', fontSize: 12,
                color: 'var(--text)', boxShadow: '0 4px 16px rgba(0,0,0,0.1)',
                maxWidth: 200, lineHeight: 1.6,
              }}>
                <div style={{ fontWeight: 600, marginBottom: 4 }}>{tooltip.p.titre}</div>
                <div style={{ color: 'var(--text2)' }}>{tooltip.p.responsable} · {tooltip.p.budget}k€</div>
                <div style={{ color: 'var(--text2)' }}>{tooltip.p.avancement}% · {tooltip.p.statut}</div>
                {tooltip.p.tags.length > 0 && (
                  <div style={{ marginTop: 4, display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                    {tooltip.p.tags.map(t => (
                      <span key={t} style={{ fontSize: 10, padding: '1px 6px', borderRadius: 8, background: 'var(--surface2)', color: 'var(--text3)' }}>{t}</span>
                    ))}
                  </div>
                )}
              </div>
            )}

            <svg
              ref={svgRef}
              width="100%"
              viewBox={`0 0 ${VW} ${VH}`}
              role="img"
              xmlns="http://www.w3.org/2000/svg"
              style={{ display: 'block' }}
            >
              <title>Cartographie des projets digitaux</title>
              <desc>Vue visuelle des projets par axe stratégique, priorité et interdépendances</desc>

               {/* Titre et date dans le SVG pour export PNG */}
                <text x={20} y={22} fontSize={14} fontWeight={600} fill="#1a1917" fontFamily="DM Sans, sans-serif">
                EMITEK · Cartographie des projets
                </text>
                <text x={VW - 20} y={22} textAnchor="end" fontSize={11} fill="#9e9c97" fontFamily="DM Mono, monospace">
                {today}
                </text>
                <line x1={20} y1={32} x2={VW - 20} y2={32} stroke="#D3D1C7" strokeWidth={0.5}/>

              <defs>
                <marker id="arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
                  <path d="M2 1L8 5L2 9" fill="none" stroke="#888780" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                </marker>
              </defs>

              {/* Quadrant zones */}
              {(['Croissance', 'Transformation', 'Ops', 'Sécurité'] as const).map((axe, i) => {
                const quads = [
                    { x: 20,  y: 70,  w: 300, h: 330 },   // était y:50
                    { x: 340, y: 70,  w: 320, h: 330 },   // était y:50
                    { x: 20,  y: 415, w: 300, h: 330 },   // était y:395
                    { x: 340, y: 415, w: 320, h: 330 },   // était y:395
                    ]
                const c = AXE_COLORS[axe]
                const q = quads[i]
                return (
                  <g key={axe}>
                    <rect x={q.x} y={q.y} width={q.w} height={q.h} rx={14}
                      fill={c.zone} stroke={c.zoneStroke} strokeWidth={0.5} opacity={0.5}/>
                    <text x={q.x + 16} y={q.y + 22} fontSize={11} fontWeight={500} fill={c.stroke} fontFamily="sans-serif">{axe}</text>
                  </g>
                )
              })}

              {/* Interdependency lines — drawn BEFORE nodes so nodes appear on top */}
              {projets.flatMap(p =>
                    p.bloque.map(targetId => ({ srcId: p.id, tgtId: targetId }))
                    ).map(({ srcId, tgtId }) => {
                    const src = getPos(srcId)
                    const tgt = getPos(tgtId)
                    if (!src || !tgt) return null
                    const dx = tgt.cx - src.cx
                    const dy = tgt.cy - src.cy
                    const dist = Math.sqrt(dx * dx + dy * dy)
                    if (dist === 0) return null
                    const nx = dx / dist
                    const ny = dy / dist
                    const x1 = src.cx + nx * src.r
                    const y1 = src.cy + ny * src.r
                    const x2 = tgt.cx - nx * (tgt.r + 4)
                    const y2 = tgt.cy - ny * (tgt.r + 4)
                    return (
                        <line key={`${srcId}-${tgtId}`}
                        x1={x1} y1={y1} x2={x2} y2={y2}
                        stroke="#888780" strokeWidth={1}
                        strokeDasharray="5 4"
                        markerEnd="url(#arr)"
                        opacity={0.55}
                        />
                    )
                    })}

              {/* Project nodes */}
              {projets.map(p => {
                const pos = getPos(p.id)
                if (!pos) return null
                const { cx, cy, r } = pos
                const c = AXE_COLORS[p.axe] ?? AXE_COLORS['Ops']
                const prio = PRIO_RING[p.priorite]
                const isCloture = p.statut === 'cloture'
                const nodeFill = isCloture ? '#D3D1C7' : c.fill
                const nodeStroke = isCloture ? '#888780' : c.stroke
                const nodeText = isCloture ? '#444441' : c.text

                const titleWords = p.titre.split(' ')
                const line1 = titleWords.slice(0, 2).join(' ')
                const line2 = titleWords.slice(2, 4).join(' ')

                return (
                  <g key={p.id} style={{ cursor: 'pointer' }}
                    onMouseEnter={e => {
                      const svgRect = svgRef.current?.getBoundingClientRect()
                      const containerRect = svgRef.current?.parentElement?.getBoundingClientRect()
                      if (!svgRect || !containerRect) return
                      const scaleX = svgRect.width / VW
                      const scaleY = svgRect.height / VH
                      setTooltip({
                        p,
                        x: cx * scaleX,
                        y: cy * scaleY,
                      })
                    }}
                    onMouseLeave={() => setTooltip(null)}
                  >
                    {/* Priority ring */}
                    {prio.ring > 0 && (
                      <circle cx={cx} cy={cy} r={prio.ring}
                        fill="none" stroke={prio.ringColor} strokeWidth={1.5}
                        strokeDasharray={prio.dasharray} opacity={0.6}/>
                    )}
                    {/* Progress arc background */}
                    <circle cx={cx} cy={cy} r={r}
                      fill={nodeFill} stroke={nodeStroke} strokeWidth={0.5} opacity={0.92}/>
                    {/* Status dot */}
                    <circle cx={cx + r * 0.7} cy={cy - r * 0.7} r={5}
                      fill={STATUT_BADGE[p.statut] ?? '#888'} stroke="#fff" strokeWidth={1}/>
                    {/* Critique badge */}
                    {p.priorite === 'critique' && (
                      <>
                        <circle cx={cx + r * 0.7} cy={cy - r * 0.7} r={6}
                          fill="#E24B4A" stroke="#fff" strokeWidth={1}/>
                        <text x={cx + r * 0.7} y={cy - r * 0.7 + 1}
                          textAnchor="middle" dominantBaseline="central"
                          fontSize={7} fontWeight={700} fill="#fff" fontFamily="sans-serif">!</text>
                      </>
                    )}
                    {/* Title */}
                    <text x={cx} y={line2 ? cy - 6 : cy}
                      textAnchor="middle" dominantBaseline="central"
                      fontSize={r >= 36 ? 11 : 10} fontWeight={500}
                      fill={nodeText} fontFamily="sans-serif">{line1}</text>
                    {line2 && (
                      <text x={cx} y={cy + 8}
                        textAnchor="middle" dominantBaseline="central"
                        fontSize={9} fill={nodeText} fontFamily="sans-serif" opacity={0.8}>{line2}</text>
                    )}
                    {/* Progress % */}
                    <text x={cx} y={cy + (line2 ? 20 : 14)}
                      textAnchor="middle" dominantBaseline="central"
                      fontSize={9} fill={nodeText} fontFamily="sans-serif" opacity={0.7}>
                      {p.avancement}%
                    </text>
                  </g>
                )
              })}

              {/* Legend */}
              <rect x={20} y={VH - 38} width={VW - 40} height={1} fill="#D3D1C7"/>
              <circle cx={44} cy={VH - 18} r={7} fill="#E24B4A" opacity={0.9}/>
              <text x={56} y={VH - 14} fontSize={10} fill="#5F5E5A" fontFamily="sans-serif">Critique</text>
              <circle cx={124} cy={VH - 18} r={5} fill="#EF9F27" opacity={0.6}/>
              <text x={134} y={VH - 14} fontSize={10} fill="#5F5E5A" fontFamily="sans-serif">Haute priorité</text>
              <circle cx={224} cy={VH - 18} r={4} fill="#888780" opacity={0.4}/>
              <text x={234} y={VH - 14} fontSize={10} fill="#5F5E5A" fontFamily="sans-serif">Normale</text>
              <line x1={304} y1={VH - 18} x2={334} y2={VH - 18} stroke="#888780" strokeWidth={1} strokeDasharray="4 3"/>
              <text x={340} y={VH - 14} fontSize={10} fill="#5F5E5A" fontFamily="sans-serif">Dépendance</text>
              <circle cx={434} cy={VH - 18} r={4} fill="#D3D1C7" stroke="#888780" strokeWidth={0.5}/>
              <text x={444} y={VH - 14} fontSize={10} fill="#5F5E5A" fontFamily="sans-serif">Clôturé</text>
            </svg>
          </div>
        )}
      </main>
    </div>
  )
}