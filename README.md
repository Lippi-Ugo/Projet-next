# Drops

Projet Next.js du cours R505. Drops permet de publier des messages géolocalisés, de les voir sur une carte et d’échanger en temps réel.

## Démarrer en local

Depuis le dossier `my-app`, installer les dépendances avec `npm ci`. Si `.env.local` n’existe pas encore, le créer avec `Copy-Item .env.example .env.local`. `API_URL` indique l’adresse à laquelle Next.js contacte l’API du cours.

Lancer `npm run dev`, puis ouvrir http://localhost:3000. Pour les essais d’écriture, utiliser ses propres données sur l’instance partagée.

## Vérifier le projet

```powershell
npm run lint
npx tsc --noEmit
npm run build
```

Le build télécharge les polices Geist. Pour régénérer les types à partir du contrat du cours, utiliser `npm run generate:api`.

## Repères dans le code

- `src/lib/api/client.ts` fait les requêtes vers l’API depuis le serveur Next.js.
- `src/app/drops/actions.ts` contient les actions utilisées par les formulaires de drops et de commentaires.
- `src/lib/realtime.ts` ouvre la socket et distribue les événements aux composants abonnés.
- `src/components/map` contient les vues Leaflet chargées dans le navigateur.
