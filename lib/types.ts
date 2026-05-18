export type Statut = 'en-cours' | 'attente' | 'risque' | 'cloture';
export type Priorite = 'critique' | 'haute' | 'normale';
export type Axe = 'Transformation' | 'Croissance' | 'Sécurité' | 'Ops' | string;
export type Role = 'admin' | 'membre' | 'lecture';

export interface Projet {
  id: string;
  titre: string;
  description: string;
  axe: Axe;
  statut: Statut;
  equipe: string;
  responsable: string;
  budget: number;
  avancement: number;
  priorite: Priorite;
  dateDebut: string;
  dateFin: string;
  deps: string[];
  bloque: string[];
  tags: string[];
  organisation_id?: string;
  created_by?: string;
  created_at?: string;
  updated_at?: string;
}

export interface Organisation {
  id: string;
  nom: string;
  slug: string;
  created_at: string;
}

export interface Membre {
  id: string;
  user_id: string;
  organisation_id: string;
  role: Role;
  email?: string;
}

export interface Activite {
  id: string;
  organisation_id: string;
  user_id: string | null;
  projet_id: string | null;
  action: 'created' | 'updated' | 'deleted';
  details: Record<string, unknown>;
  created_at: string;
  user_email?: string;
}

export function dbToProjet(row: Record<string, unknown>): Projet {
  return {
    id: row.id as string,
    titre: row.titre as string,
    description: (row.description as string) || '',
    axe: row.axe as string,
    statut: row.statut as Statut,
    equipe: row.equipe as string,
    responsable: row.responsable as string,
    budget: row.budget as number,
    avancement: row.avancement as number,
    priorite: row.priorite as Priorite,
    dateDebut: (row.date_debut as string) || '',
    dateFin: (row.date_fin as string) || '',
    deps: (row.deps as string[]) || [],
    bloque: (row.bloque as string[]) || [],
    tags: (row.tags as string[]) || [],
    organisation_id: row.organisation_id as string,
    created_by: row.created_by as string,
    created_at: row.created_at as string,
    updated_at: row.updated_at as string,
  };
}

export function projetToDb(p: Projet, orgId: string) {
  return {
    id: p.id,
    organisation_id: orgId,
    titre: p.titre,
    description: p.description,
    axe: p.axe,
    statut: p.statut,
    equipe: p.equipe,
    responsable: p.responsable,
    budget: p.budget,
    avancement: p.avancement,
    priorite: p.priorite,
    date_debut: p.dateDebut || null,
    date_fin: p.dateFin || null,
    deps: p.deps,
    bloque: p.bloque,
    tags: p.tags,
  };
}
