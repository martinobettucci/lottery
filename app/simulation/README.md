# Simulation algorithmique de course de canards

Dans le cadre de la collaboration entre **P2ENJOY SAS** et **BOONTY**, une animation de course de canards a été conçue pour rendre la phase de remise des prix des jeux concours plus captivante. L’issue des tirages, déterminée par **smart contract**, est enrichie par une représentation visuelle dynamique et immersive simulant une course.

---

## Objectifs et principes

L’objectif est de transformer un tirage au sort en une expérience engageante et immersive, en reproduisant des comportements de course réalistes et crédibles. Le simulateur génère des données de télémétrie pour chaque concurrent, offrant l’illusion d’un véritable affrontement, bien que le classement soit prédéfini.

- **Engagement** : une narration visuelle où des accélérations, dépassements et moments de suspense rythment la course.
- **Déterminisme** : un générateur pseudo-aléatoire avec une graine garantit une simulation reproductible à l’identique.
- **Suspense et réalisme** : des variations de comportement créent l’impression que tout peut basculer, malgré un résultat déjà fixé.

---

## Architecture algorithmique

### Distribution des durées

Chaque concurrent reçoit une durée prédéterminée qui correspond à son temps total de course. Le gagnant est associé à la durée la plus courte, tandis que des écarts calculés pseudo-aléatoirement (et déterministes grâce à la graine) régulent les autres durées. Cela garantit que les résultats sont cohérents avec le classement fixé.

### Machine à états

Le comportement de chaque canard repose sur une machine à états. Trois états principaux modulent la vitesse et l’endurance au fil de la simulation :
- **Throttling** : allure modérée pour récupérer progressivement de l’endurance.
- **Sprinting** : accélération maximale, avec une consommation rapide de l’endurance.
- **Recovering** : phase de récupération plus lente après un sprint.

Les transitions entre ces états sont régies par des seuils d’endurance et des probabilités cumulées, rendant le déroulement fluide et crédible.

### Modulation de vitesse

La vitesse de chaque canard varie légèrement autour d’une valeur de base, avec une variance aléatoire ajoutée à chaque pas de temps. L’endurance limite les sprints prolongés et impose des phases de récupération. Cette dynamique crée un déroulement visuellement varié et maintient l’attention.

### Synchronisation des distances

La course est simulée pour chaque concurrent sur une durée totale correspondant à son temps prédéterminé. Les distances parcourues sont ensuite recalibrées pour donner l’impression que tous les canards couvrent un parcours identique (ex. 1000 mètres), tout en respectant leur classement final.

---

## Choix techniques

- **Pseudo-aléatoire déterministe** : permet de reproduire exactement la même course en utilisant une graine, offrant une maîtrise complète sur les simulations.
- **Transitions progressives** : les états évoluent de manière fluide, évitant des changements brusques ou irréalistes dans les comportements.
- **Suspense contrôlé** : des fluctuations de vitesse et des dépassements temporaires simulent des rebondissements, masquant le caractère prédéfini du classement.

---

Ce modèle algorithmique propose une base robuste et réaliste pour enrichir l’expérience utilisateur, tout en respectant les résultats établis par le smart contract.