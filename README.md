# Plannificateur Maison

Application d'organisation familiale.

## Journal des modifications

06/12
- Section Menus : agenda des repas (déjeuner / dîner) pour les 7 jours de la semaine
- Liste de courses générée automatiquement depuis les repas planifiés, triée par type d'ingrédient (Fruits, Légumes, Viandes, Produits laitiers, ...) avec cases à cocher
- Import d'un planning de menus depuis un fichier Markdown : titres par jour avec lignes « Déjeuner : » / « Dîner : », ou tableaux (colonne Jour + colonne Menu), avec rapprochement automatique des repas de la bibliothèque
- Import de la liste de courses du fichier Markdown (sous-titres par rayon), affichée dans l'onglet Liste de courses avec possibilité de recalcul depuis la bibliothèque
- Impression dédiée de l'agenda et de la liste de courses

01/08
- Création de l'application
- Ajout de la page d'accueil
- Ajout des fonctionalités du bouton Admin

24/11
- Ajout de la gestion du stock alimentaire : types, lieux de rangement, quantités et dates de péremption
- Vue du stock par lieu de rangement (Réfrigérateur, Congélateur, Placard)
- Filtres : recherche, type, rangement, péremption
- Export du stock en tableau Excel (CSV)
