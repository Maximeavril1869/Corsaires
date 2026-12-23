# Corsaires

Mise juste, ou passe par-dessus bord.

Application web (PWA) pour iPhone et iPad : jeu de plis où l'on annonce son nombre de plis. Mécanique inspirée de Skull King (Grandpa Beck's Games) ; nom, textes et visuels originaux, projet sans lien avec l'éditeur.

## Modes

- **Contre l'ordinateur**, trois niveaux.
- **En ligne** : deux humains, chacun sur son appareil, avec un code à 4 lettres et le même compte que les autres jeux.
- **Plateau** : un iPad affiche la partie sans y jouer.

## Écarts avec le jeu d'origine

- Les pouvoirs individuels des cinq pirates ne sont pas faits.
- Le décompte « Rascal » et le joueur fantôme à deux ne sont pas faits.
- À 8 joueurs, le nombre de cartes par manche est limité par la taille du paquet.
- Kraken, Baleine et Butin sont en option.

## Installer

Ouvrir l'adresse GitHub Pages dans Safari, puis Partager → « Sur l'écran d'accueil ». Fonctionne ensuite hors ligne.

## Tests

```
node --test tests/moteur.test.js
python3 tests/e2e/solo.py
python3 tests/e2e/en_ligne.py
```

Voir `ARCHITECTURE.md` et `CARNET_DE_BORD.md`.

## Licence

Tous droits réservés © Maximeavril1869. Code publié pour consultation uniquement. Voir `LICENSE`.
