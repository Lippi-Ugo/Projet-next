# Drops

Projet Next.js du cours R505. Drops permet de publier des messages géolocalisés, de les voir sur une carte et d’échanger en temps réel.

## Fonctionnalités demandées dans le cours

| Séance | Fonctionnalités en place |
| --- | --- |
| **J1 · Mise en place** | Page `/status` pour voir si l’API répond. Les coordonnées d’un drop sont affichées par un Web Component natif avec un Shadow DOM, un template et un slot. |
| **J2 · Lire et s’authentifier** | Liste et détail des drops, recherche et filtre par catégorie dans l’URL. Inscription, connexion et déconnexion avec une session en cookie, contrôle des routes protégées et traitement de l’expiration de session. |
| **J3 · Écrire et fiabiliser** | Création, modification et suppression des drops, ajout et retrait des likes, publication des commentaires et remplissage de la position depuis le navigateur. Les formulaires indiquent l’envoi, affichent les erreurs de saisie et conservent les valeurs refusées. La liste et le détail gèrent le chargement, l’absence d’une ressource et la relance après erreur. |
| **J4 · Composer et connecter** | Composants d’interface réutilisables, dont les dialogues de confirmation. Une connexion WebSocket par onglet gère les utilisateurs en ligne, la présence sur un drop, les likes et commentaires en direct, les notifications de l’auteur et l’actualisation de la liste quand un drop est créé ou supprimé. La connexion retente après une panne temporaire. |
| **J5 · Cartographier** | Carte Leaflet synchronisée avec la liste. Sélection d’un drop depuis son épingle, affichage de sa position sur le détail et choix de sa position au clic ou par déplacement de l’épingle dans le formulaire. |
| **Profil utilisateur** | Depuis une session connectée, la page `/users/[username]` présente le profil d’un membre, sa biographie, ses statistiques et ses drops. |

## Fonctionnalités ajoutées en plus

- **Explorer les drops.** Tri par popularité, recherche dans la zone visible de la carte et recherche autour de soi avec l’autorisation du navigateur. Les filtres se combinent avec la recherche, la catégorie et la pagination. Les profils permettent aussi de parcourir toutes les pages de drops d’un auteur.
- **Gérer son profil.** Modification de son nom affiché, de sa biographie et de son avatar depuis `/profil`.
- **Échanger.** Fils de réponses paginés, suppression de ses commentaires ou réponses, likes et dislikes sur les drops, commentaires et réponses. Une réaction active peut être retirée. Les compteurs de réactions et de commentaires sont actualisés par les événements WebSocket.
- **Suivre l’activité.** Historique local des notifications avec état lu ou non lu et lien vers le drop concerné.
- **Signaler un drop.** Choix d’un motif, précisions facultatives et confirmation après envoi. En cas de refus de l’API, le formulaire conserve la saisie.
- **Soigner l’affichage.** Emplacement de remplacement pour les photos absentes ou cassées, confirmation temporaire après publication, navigation au clavier et retour du focus dans les dialogues.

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
