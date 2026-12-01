# SmartBudget

Application mobile (React Native + Expo + TypeScript) pour suivre ses dépenses et ses revenus au quotidien.
Tout est enregistré dans SQLite sur le téléphone, donc l'app marche sans Internet.

## Lancer le projet

```bash
npm install
npx expo start
```

Ensuite scanne le QR code avec Expo Go (Android / iOS), ou appuie sur `a` pour l'émulateur Android.

## Ce que fait l'app

- Tableau de bord : solde, revenus et dépenses du mois, taux d'épargne, dernières transactions
- Ajouter, modifier, supprimer des dépenses et des revenus
- Historique avec recherche, filtres (type, catégorie, paiement, dates) et tri
- Catégories personnalisées (couleur + icône), suppression avec réaffectation
- Budgets du mois (global ou par catégorie) et notification à 80 % et 100 %
- Statistiques jour / semaine / mois / année : camembert, histogramme, courbe du solde
- Thème clair / sombre, devise d'affichage, export CSV

## Organisation du code

```
src/
  database/      ouverture de SQLite, création des tables
  repositories/  requêtes SQL (toutes paramétrées)
  services/      règles métier : validation, seuils de budget
  screens/       écrans
  components/    petits composants réutilisables + thème
  navigation/    onglets et pile de navigation
  hooks/ utils/ models/
```

Les montants sont stockés en centimes (entiers). Les statistiques sont calculées par des requêtes SQL à chaque affichage.

## À ajouter pour le rendu
[▶ Voir la vidéo de démonstration](Video/Video.mp4)

La vidéo montre : l'ajout d'une dépense et d'un revenu, la modification et la suppression,
les statistiques, le dépassement de budget, et la persistance des données après redémarrage.

