# Outils d'organisation des annales de prépa

Deux petits scripts Node.js que j'utilise pour ranger mes PDF de révision.

- **`lister_maths.js`** : liste tous les PDF d'un dossier `Maths` (sous-dossiers
  `Maths 1` et `Maths 2`) et en fait l'inventaire.
- **`organiser_chapitres.js`** : parcourt un dossier par chapitre de physique-chimie
  et indique, pour chaque fichier, à quel concours (CNC, CCINP, Centrale…) il se rapporte.

## Lancer

```bash
node lister_maths.js
node organiser_chapitres.js
```

Les deux ne lisent que des fichiers déjà présents sur mon ordinateur ; ils ne
téléchargent rien et ne touchent à aucun site.
