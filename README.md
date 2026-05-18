# ProjectMap v2 — Backend Supabase

Cartographie de projets digitaux avec auth, PostgreSQL et sync temps réel multi-utilisateurs.

## Mise en place (15 min)

### 1. Créer un projet Supabase
- https://supabase.com → New project
- Attendre ~2 min la création

### 2. Créer la base de données
- Supabase Dashboard → SQL Editor
- Coller le contenu de `supabase/schema.sql` → Run

### 3. Variables d'environnement
```bash
cp .env.example .env.local
```
Remplir avec vos clés : Supabase → Settings → API

### 4. Inviter des utilisateurs
Supabase → Authentication → Users → Invite user

### 5. Lancer
```bash
npm install && npm run dev
```

## Accès mobile

**Réseau local :**
```bash
npm run dev -- -H 0.0.0.0
# Puis accéder via http://192.168.x.x:3000
```

**Déploiement Vercel (recommandé) :**
```bash
npm i -g vercel && vercel
# Ajouter les env vars dans le dashboard Vercel
```

## Fonctionnalités
- Auth email : magic link (sans mot de passe) ou email + password
- Sessions JWT sécurisées via cookies httpOnly
- RLS : tous les utilisateurs connectés partagent le même portefeuille
- Temps réel : les modifications apparaissent instantanément chez tous les collaborateurs
- Toasts de notification quand un collègue modifie un projet
- Export JSON du portefeuille complet
