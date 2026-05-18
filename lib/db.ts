import { createClient } from './supabase/client'
import { Projet } from './types'

// Map DB snake_case → app camelCase
function toProjet(row: Record<string, unknown>): Projet {
  return {
    id: row.id as string,
    titre: row.titre as string,
    description: (row.description as string) || '',
    axe: row.axe as string,
    statut: row.statut as Projet['statut'],
    equipe: row.equipe as string,
    responsable: row.responsable as string,
    budget: row.budget as number,
    avancement: row.avancement as number,
    priorite: row.priorite as Projet['priorite'],
    dateDebut: (row.date_debut as string) || '',
    dateFin: (row.date_fin as string) || '',
    deps: (row.deps as string[]) || [],
    bloque: (row.bloque as string[]) || [],
    tags: (row.tags as string[]) || [],
  }
}

// Map app camelCase → DB snake_case
function toRow(p: Partial<Projet>) {
  return {
    ...(p.titre !== undefined && { titre: p.titre }),
    ...(p.description !== undefined && { description: p.description }),
    ...(p.axe !== undefined && { axe: p.axe }),
    ...(p.statut !== undefined && { statut: p.statut }),
    ...(p.equipe !== undefined && { equipe: p.equipe }),
    ...(p.responsable !== undefined && { responsable: p.responsable }),
    ...(p.budget !== undefined && { budget: p.budget }),
    ...(p.avancement !== undefined && { avancement: p.avancement }),
    ...(p.priorite !== undefined && { priorite: p.priorite }),
    ...(p.dateDebut !== undefined && { date_debut: p.dateDebut || null }),
    ...(p.dateFin !== undefined && { date_fin: p.dateFin || null }),
    ...(p.deps !== undefined && { deps: p.deps }),
    ...(p.bloque !== undefined && { bloque: p.bloque }),
    ...(p.tags !== undefined && { tags: p.tags }),
  }
}

export async function fetchProjets(): Promise<Projet[]> {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('projets')
    .select('*')
    .order('created_at', { ascending: false })
  if (error) throw error
  return (data || []).map(toProjet)
}

export async function createProjet(p: Omit<Projet, 'id'>): Promise<Projet> {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('projets')
    .insert(toRow(p as Partial<Projet>))
    .select()
    .single()
  if (error) throw error
  return toProjet(data)
}

export async function updateProjet(id: string, p: Partial<Projet>): Promise<Projet> {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('projets')
    .update(toRow(p))
    .eq('id', id)
    .select()
    .single()
  if (error) throw error

  // Mettre à jour le champ "bloque" des projets dépendants
  if (p.deps !== undefined) {
    // 1. Retirer cet ID de tous les "bloque" existants
    const { data: all } = await supabase.from('projets').select('id, bloque')
    for (const row of all ?? []) {
      const hadDep = (row.bloque as string[]).includes(id)
      const shouldHave = (p.deps ?? []).includes(row.id)
      if (hadDep && !shouldHave) {
        await supabase.from('projets').update({
          bloque: (row.bloque as string[]).filter((b: string) => b !== id)
        }).eq('id', row.id)
      }
      if (!hadDep && shouldHave) {
        await supabase.from('projets').update({
          bloque: [...(row.bloque as string[]), id]
        }).eq('id', row.id)
      }
    }
  }

  return toProjet(data)
}

export async function deleteProjet(id: string): Promise<void> {
  const supabase = createClient()
  const { error } = await supabase.from('projets').delete().eq('id', id)
  if (error) throw error
}

export function subscribeToChanges(
  onInsert: (p: Projet) => void,
  onUpdate: (p: Projet) => void,
  onDelete: (id: string) => void
) {
  const supabase = createClient()
  const channel = supabase
    .channel('projets-changes')
    .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'projets' },
      payload => onInsert(toProjet(payload.new as Record<string, unknown>))
    )
    .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'projets' },
      payload => onUpdate(toProjet(payload.new as Record<string, unknown>))
    )
    .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'projets' },
      payload => onDelete((payload.old as { id: string }).id)
    )
    .subscribe()

  return () => supabase.removeChannel(channel)
}
