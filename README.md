# Plannificateur Maison

Application d'organisation familiale.

## Journal des modifications

01/01 (46)
- Menus : nouvelle vue « par repas » avec quatre onglets (petit-déjeuner, déjeuner, dîner, goûter) et les sept jours affichés dans chaque onglet, pour un agenda plus compact
- Menus : les repas manuels sont conservés comme portions fixes dans le calcul des objectifs nutritionnels ; ils ne sont ni régénérés ni redimensionnés, et les repas générés compensent le reste à couvrir
- Liste de courses : classement des ingrédients corrigé pour les apostrophes, les pluriels et les alias (skyr, œufs, Chocapic, amandes, chia), afin de limiter la catégorie « Autres »
- Liste de courses : potimarron et roquette sont rangés dans « Légumes », et biscuit dans « Épiceries sucrées »
- Menus : les portions partagées sont calculées individuellement selon les objectifs de chaque membre ; pour les enfants, les protéines sont réparties entre les repas partagés et individuels, avec des quantités de courses adaptées
- Menus : les portions générées sont ajustées sur tous les repas avec une marge maximale de 50 % (50 à 150 % de la portion normale), sans modifier les repas manuels ; les anciennes propositions individuelles hors de cette marge sont réinitialisées
- Menus : prototype local de propositions de repas (simule l'IA, sans aucun appel réseau) — nouveau panneau « Règles de génération » dans l'onglet Menus (saison automatique ou forcée, régime, allergies/exclusions) et bouton « Proposer des menus (proto local) »
- Menus : réglages distincts pour le déjeuner et le dîner — « Avec viande » impose un plat carné, « Végétarien » exclut aussi le poisson et les fruits de mer
- Liste de courses : addition automatique des quantités des ingrédients partageant le même libellé et la même unité ; les ingrédients sans quantité conservent leur multiplicateur d’occurrences
- Menus et courses : le stock non périmé est priorisé dans les propositions, les aliments à consommer vite sont favorisés en début de semaine et les quantités disponibles sont déduites de la liste de courses générée (conversions g/kg et ml/cl/L)
- Ergonomie des menus : panneau de réglages replié, jours repliés par défaut et notes accessibles via « Notes » pour alléger l’affichage
- Correction des volets quotidiens : les cartes fermées ne s’étirent plus et les jours ouverts restent ouverts après modification d’un menu
- Les propositions sont créées à partir de catalogues locaux de recettes avec ingrédients, étapes et estimations nutritionnelles, sans piocher dans la bibliothèque Admin › Repas ; le petit-déjeuner et le goûter sont générés individuellement pour chaque membre, le déjeuner et le dîner restent partagés
- Nouveau bouton « Ajouter les recettes générées à Admin › Repas » pour les transférer dans la bibliothèque sans doublon
- 37 recettes issues des plannings Markdown sont importées une seule fois dans Admin › Repas et ajoutées au catalogue local de génération, avec déduplication des variantes et macros estimées modifiables
- Filtrage strict par saison pour tous les repas, avec des goûters adaptés aux enfants et aux adultes
- Participants au déjeuner calculés depuis les statuts : « Sur site », « En sortie » et la cantine sont exclus sauf option « toujours compter » ; le dîner compte tous les membres
- Nouvelle case « Toujours compter pour les repas (midi et soir) » sur la fiche membre pour inclusion obligatoire, notamment pour ton fils ; les quantités des propositions et la liste de courses sont adaptées au nombre de participants
- Prompt libre avec filtres simples : les mots-clés sont privilégiés et les termes après « sans », « pas de » ou « évite » sont exclus
- Dégoûts alimentaires par membre dans la fiche membre, pris en compte pour les participants de chaque repas, avec reconnaissance des formes singulières et plurielles (concombre/concombres)
- Notes 1–5 par membre et par repas dans l’agenda des menus : les notes ≤ 2 excluent le plat pour ce participant et les notes ≥ 4 sont favorisées lors des générations suivantes ; l’historique reste local
- Objectifs nutritionnels journaliers par membre dans la fiche membre : kcal prioritaires avec une marge de 5 %, portions adaptées automatiquement pour approcher la cible, et minima de protéines, glucides, lipides et fibres facultatifs ; les quantités au-dessus des minima restent vertes et les objectifs partagés sont répartis selon les repas suivis
- Saisons : options estivales poulet-quinoa-brocoli et lentilles-skyr pour atteindre les objectifs protéiques sans dépasser les calories, et cinq recettes d’hiver supplémentaires pour varier les plats
- Variété hebdomadaire : les recettes déjà utilisées sont pénalisées séparément pour le déjeuner, le dîner, les petits-déjeuners et les goûters, avec une préférence pour les combinaisons nutritionnellement proches et non encore utilisées
- Contrôle quotidien des totaux dans le panneau Menus, petits-déjeuners et goûters individuels inclus, et sélection des combinaisons qui respectent au mieux ces objectifs, basé sur des estimations locales et non sur une garantie diététique
- Admin › Repas : choix des types de repas (petit-déjeuner, déjeuner, dîner, goûter) et des valeurs nutritionnelles par portion (kcal, protéines, glucides, lipides, fibres), avec filtrage des repas proposés dans les menus
- Les propositions initiales sont conservées après un choix manuel et restaurables via « Rétablir la proposition initiale »
- Les repas choisis manuellement, avec leurs recettes et leurs valeurs nutritionnelles, ne sont pas écrasés lors d’une nouvelle génération ; le bouton « Vider les menus » permet de repartir d’un planning vide sans supprimer les recettes, le stock ni les objectifs
- Portions : le badge de pourcentage permet d’afficher les quantités ajustées pour une personne et la portion normale ; les grammes, millilitres et unités comptées sont arrondis aux entiers lors de la génération des menus et de l’affichage de la liste de courses générée

28/12 (45)
- Rendez-vous → Calendrier : nouveau bouton « Exporter le mois en PDF » pour le mois affiché
- PDF local avec tableau Date / Heure / Événement / Type et couleurs pour les rendez-vous, les rendez-vous à planifier, les commandes de médicaments et les rappels
- Partage natif du PDF vers WhatsApp ou une autre application de chat, avec téléchargement du fichier en fallback pour l’envoyer manuellement ; aucune donnée n’est envoyée à un service cloud

06/12 (44)
- Comptes → Statistiques : la « Prévision Mois +1 » se base désormais sur le même mois des années précédentes (jusqu'à 10 ans d'historique) au lieu de la moyenne globale — ex : pour janvier 2027, comparaison des dépenses/épargnes de janvier 2026, 2025, 2024...
- Ajustement inflation appliqué **uniquement aux dépenses** (les salaires/épargnes ne sont pas forcément indexés) : chaque dépense historique est majorée d'un taux annuel (2 %/an par défaut, proche de la moyenne française des 10 dernières années), modifiable directement dans la carte Prévision
- Tableau comparatif années par années : dépenses réelles vs ajustées inflation, épargnes non ajustées
- Si aucun historique n'existe pour le même mois, retour à la moyenne depuis le début (mention explicite dans le sous-titre)

06/12 (43)
- Nouvelle catégorie d'opérations « Animal Domestique » dans le formulaire des comptes (après Dépenses personnelles), disponible aussi dans le filtre par catégorie

06/12 (42)
- Comptes : import d'un relevé bancaire au format CSV (bouton « Importer un relevé (CSV) ») — détection automatique de l'en-tête : colonne « Date opération » (date, à défaut « Date de valeur »), « Libellé opération » (libellé), montants via les colonnes « Débits » (dépense) / « Crédit » (épargne) ou « MONTANT EN EUR » ; lignes « titres » ignorées ; choix du compte cible, de l'année (dates JJ/MM) et de la catégorie, prévisualisation décochable avant import avec catégorie automatique : si une opération au libellé équivalent existe déjà dans l'historique (dates et références ignorées), sa catégorie est reprise, sinon la catégorie « À catégoriser » est appliquée (ou catégorie forcée manuellement)
- Comptes : nouveau filtre par catégorie sur les opérations de chaque compte (combinable avec année/mois/type, pris en compte par « Tout supprimer »)
- Comptes : bouton « Tout supprimer » — sans filtre actif, supprime toutes les opérations du compte ; avec filtres (année, mois, type), supprime uniquement les opérations correspondantes, avec confirmation

06/12 (41)
- Nouvelles catégories d'opérations « Frais Voiture » (après Transports) et « Débit Différé » (après Banque) dans le formulaire des comptes

06/12 (40)
- Nouvelle catégorie d'opération « Remboursement » dans le formulaire des comptes (après Dettes)

06/12 (39)
- Suppression des blocs « Préparation du déjeuner / dîner » générés automatiquement avant chaque repas (créait un doublon avec les obligations de préparation créées manuellement)
- Le champ « Préparation avant chaque repas » est retiré des réglages Horaires & repas

06/12 (38)
- Récapitulatif : nouvelle carte « Solde actuel » en tête, affichant la somme cumulée du ou des comptes sélectionnés à l'instant T (affichée même si le mois sélectionné n'a aucune opération)

06/12 (37)
- Nouvel onglet Statistiques dans les comptes : dépenses / épargnes / bénéfice net du mois sélectionné, moyennes mensuelles depuis le début (dépenses, épargnes, bénéfice net) et prévision du mois suivant (M+1) avec solde estimé, calculées sur la moyenne depuis le début
- Historique mois par mois (dépenses, épargnes, bénéfice net) avec total depuis le début ; filtres par compte et par mois, virements inclus pour un compte précis et exclus du global

06/12 (36)
- Filtres sur chaque onglet de compte : par année, par mois et par type (Dépenses / Épargnes / Virements), avec bouton de réinitialisation
- Récapitulatif mensuel : filtre par année et option « Tous les mois » (totaux et libellés adaptés : du mois, de l'année ou totales)

06/12 (35)
- Nouvelle catégorie d'opération « Impôts » dans le formulaire des comptes

06/12 (34)
- Nouvelles catégories d'opérations « Salaire » et « Loyer » dans le formulaire des comptes (en tête de liste)

06/12 (33)
- Le menu Comptes passe au multi-comptes : un onglet par compte (Compte commun, Compte Baptiste, Compte Lucie, LDD Baptiste, LDD Lucie, Livret A Baptiste, Livret A Lucie, Livret A Sacha, Assurance Vie Baptiste, Assurance Vie Lucie), chacun avec son total modifiable manuellement et ses opérations
- Nouveau type d'opération « Virement vers un autre compte » : le montant est déduit du compte d'origine et ajouté au compte de destination (ex : dépense -200 du compte commun vers Compte Lucie) ; le virement apparaît des deux côtés (sortant / reçu)
- Le récapitulatif mensuel peut être filtré par compte (ou « Tous les comptes ») ; les virements apparaissent comme catégorie « Virements » quand un compte précis est sélectionné et sont exclus des totaux globaux
- Les anciennes données du compte commun (solde et opérations) sont automatiquement conservées et rattachées au Compte commun

06/12 (32)
- Nouveau menu « Comptes » avec un onglet Compte commun : le total du compte est affiché en haut, modifiable manuellement via « Modifier le total »
- Ajout d'opérations Dépense / Épargne avec catégorie (Alimentation, Santé/médecine, Habitation, Transports, Dépenses personnelles, Banque, Voyage, Dettes, Epargnes, Dons), libellé, montant et date
- Liste des opérations modifiables et supprimables ; les épargnes incrémentent le total, les dépenses le décrémentent
- Nouvel onglet Récapitulatif mensuel : sélecteur de mois, totaux dépenses / épargnes / variation nette et tableau par catégorie

06/12 (31)
- Une obligation réglée sur « Possible sur site le midi ? = Non » n'est jamais planifiée entre 12h00 et 14h00, pour toutes les personnes (elle ne peut pas non plus y être tronquée)
- Avec « Oui », elle peut être placée le midi comme avant

06/12 (30)
- Les blocs d'obligations de l'agenda affichent « Obligation : … » au lieu de « Loisir : … »

06/12 (29)
- Correction : les obligations n'apparaissaient pas certains jours car un loisir aléatoire consommait le dernier créneau disponible ; les obligations sont maintenant **placées en priorité** avant les loisirs aléatoires
- Les obligations sont posées au début du créneau (sans décalage aléatoire) pour laisser l'espace restant aux activités suivantes
- Une petite obligation (ex. 5 min) peut se placer dans un petit temps libre

06/12 (28)
- Une obligation n'est planifiée qu'**une seule fois par jour** (elle ne remplit plus plusieurs temps libres)
- Une obligation réglée sur « Tous les jours » apparaît bien chaque jour dans le planning (une fois par jour)

06/12 (27)
- Nouveau choix « Type d'activité » sur les cartes Loisir de l'Admin : Loisir ou Obligation, avec un badge rouge « Obligation »
- Couleur des blocs d'agenda : Loisirs en vert, Obligations en rouge, Rituels en violet, École/Garderie/Cantine et Travail en bleu, Tâches en orange

06/12 (26)
- Correction : les loisirs Écran aléatoires pouvaient encore apparaître les jours d'école (École/Garderie, École/Cantine/Garderie) ; la règle « pas d'écran les jours d'école » s'applique maintenant à tous les modes

06/12 (25)
- Nouvelle option « Activité sur écran ? » (oui/non) sur les cartes Loisir de l'Admin, avec un badge orange « Écran »
- Nouveau champ « Écran/sem. (min) » par personne, à côté de l'heure de coucher : le temps d'écran hebdomadaire est réparti entre les 7 jours (ex. 70 min/semaine = 10 min/jour)
- Les loisirs cochés Écran ne peuvent pas dépasser le temps d'écran restant de la journée : la durée est tronquée au budget (fixe, en commun, aléatoire et remplissage des temps libres)
- Aucun loisir de type Écran n'est planifié les jours d'école
- Sans temps d'écran défini (vide ou 0), seule la règle « pas d'écran les jours d'école » s'applique

06/12 (24)
- Les blocs Loisir de l'agenda passent en vert
- Le pied de page affiche 2026 au lieu de 2024

06/12 (23)
- Correction : un coucher réglé après minuit (ex. 1h00) était interprété comme 1h du matin en cours de journée, ce qui inversait le bloc Coucher (7h30 - 1h00) et cassait l'agenda
- Un coucher avant 6h00 est maintenant compté comme le lendemain : la journée s'étend du réveil jusqu'à 1h00, le bloc Coucher s'affiche 0h45 - 1h00 et tous les blocs restent dans l'ordre chronologique
- Les horaires après minuit s'affichent modulo 24h (ex. 25h00 affiché 1h00)

06/12 (22)
- Correction : les horaires des loisirs « Fixe » n'étaient pas enregistrés à la sauvegarde du formulaire — ils apparaissaient « Fixe · -- » et le bloc ne s'affichait jamais dans l'agenda
- Les loisirs fixes créés avant cette correction doivent être modifiés une fois pour ressaisir leurs horaires
- Le bouton « Régénérer l'agenda » devient « Nouvelle répartition des loisirs » avec une info-bulle explicative (l'intitulé précédent s'affichait mal)

06/12 (21)
- Nouveau bouton « Régénérer l'agenda » dans l'onglet Agenda : relance le calcul complet du planning avec une nouvelle répartition des loisirs aléatoires et des créneaux en commun
- Les placements restent calculés à partir des règles (travail, école, rituels, repas, accompagnements, tâches, midi sur site) — seule la répartition aléatoire change à chaque clic

06/12 (20)
- Nouvelle option sur chaque loisir : « Possible sur site le midi ? » (Oui/Non)
- Si Oui, le loisir peut être planifié dans le créneau du midi (12h00-14h00) même quand la personne est Sur site ; si Non (défaut), il reste interdit à midi et est placé ailleurs
- L'option s'applique aussi aux loisirs en commun : un créneau commun à midi n'est proposé que si les participants concernés l'autorisent
- Badge bleu « Possible sur site le midi » affiché sur la carte du loisir

06/12 (19)
- Les temps libres restants sont maintenant remplis avec un loisir pris parmi les activités disponibles, même si la durée indiquée ne tient pas (ex : un créneau de 15 min reçoit le loisir prévu pour 30 min, tronqué)
- Si tous les loisirs sont déjà placés, ils sont réutilisés pour couvrir les temps libres restants ; les blocs identiques adjacents sont fusionnés
- Correction au passage : les loisirs en commun retrouvent leur créneau partagé (la passe de remplissage ne doit pas s'appliquer aux calculs de disponibilité)

06/12 (18)
- Sur site : les loisirs aléatoires et les loisirs en commun ne sont plus placés dans le créneau du midi (12h00-14h00) car la personne est au bureau à ce moment-là
- Le loisir est replacé dans un autre temps libre de la journée ; le créneau du midi reste affiché en temps libre
- Pour les loisirs en commun, un créneau horaire commun est cherché en dehors du midi pour les participants Sur site

06/12 (17)
- Suppression du trajet garderie (aller) 16h10-16h30 dans l'agenda de l'adulte : aucun accompagnement n'est prévu à ce moment
- Le retour reste couvert par le trajet école (retour — accompagnement) 18h30-18h40

06/12 (16)
- Correction : quand le même adulte accompagne à l'école et à la garderie, un seul créneau de retour 18h30-18h40 au lieu de trois trajets qui se chevauchaient

06/12 (15)
- Loisirs aléatoires : les temps libres restants (ex : 18h40-19h00) sont occupés par un loisir même si sa durée configurée ne tient pas entièrement — il est tronqué à la place d'afficher « Temps libre »

06/12 (14)
- Accompagnement garderie : même règle de priorité que l'école (En congés, puis Télétravail, puis Sur site)

06/12 (13)
- Correction : le rituel du soir est désormais réservé en priorité en fin de journée — les loisirs aléatoires ou communs ne peuvent plus l'empêcher d'apparaître dans le planning
- Les loisirs sont replacés dans les autres temps libres ; seules les tâches du rituel qui ne tiennent physiquement pas avant le coucher restent absentes

06/12 (12)
- Accompagnement à l'école : l'adulte désigné suit la priorité En congés, puis Télétravail, puis Sur site
- Les trajets école de l'accompagnement (aller avant l'école, retour après l'école ou la garderie) apparaissent dans l'Agenda de l'adulte concerné

06/12 (11)
- Congés : plus de bloc « Journée de congés » — le planning reste affiché avec rituels, loisirs, repas et temps libre (sans travail ni école)
- Agenda : les tâches ménagères distribuées dans le menu Tâches apparaissent dans le planning de chaque membre, placées dans les temps libres avec une période dédiée

06/12 (10)
- Loisirs en commun : si plusieurs membres ont une activité aléatoire du même nom (ex : jeu de société), l'Agenda leur réserve une plage horaire commune pour jouer ensemble
- Le bloc indique « (avec ...) » et un badge « En commun avec » apparaît sur les cartes Loisir ; sans créneau commun disponible, chaque personne garde son placement individuel

06/12 (9)
- Correction : les lignes Rituels / Loisirs avec plusieurs badges (accompagnant, jour, trajet) passent à la ligne au lieu de déborder de la carte

06/12 (8)
- Rituels et loisirs d'un mineur : accompagnant optionnel (adulte) dans les formulaires Admin
- La tâche ou l'activité accompagnée apparaît aussi dans le planning de l'accompagnant, aux mêmes horaires (trajets inclus), avec badge « Accompagné par » sur les cartes

06/12 (7)
- Heure de réveil par membre, modifiable dans Admin → Horaires & repas à côté de l'heure de coucher
- L'Agenda démarre la journée de chaque membre à son heure de réveil (par défaut 7h00)

06/12 (6)
- Durée des repas ramenée à 30 minutes (au lieu de 60) dans l'Agenda
- Nouveau champ réglable « Durée du repas (minutes) » dans Admin → Horaires & repas

06/12 (5)
- Heures de coucher modifiables directement dans l'onglet Admin → Horaires & repas (champ par membre, enregistrées avec le bouton Enregistrer)

06/12 (4)
- Loisirs : jour de l'activité (tous les jours ou un jour précis) et temps de trajet réglables dans le formulaire
- Le trajet d'un loisir apparaît dans l'Agenda avant et après l'activité (aller et retour)

06/12 (3)
- Horaires scolaires ajustés : École 8h30-11h30 / 13h30-16h30 (trajet 10 min avant 8h30)
- Heure du coucher par personne (fiche membre) : l'Agenda se termine au coucher, avec un bloc « Coucher »
- Admin → Horaires & repas : heure du déjeuner et du dîner réglables pour toute la famille, repas affichés dans l'Agenda de chacun
- Préparation des repas : durée réglable (30 min par défaut) ajoutée automatiquement avant chaque repas pour un adulte (télétravail prioritaire)

06/12 (2)
- Onglet Agenda refait : un onglet par personne avec sélecteur de jour et journée type générée automatiquement (École 9h-11h30 / 13h30-16h30, Cantine 11h30-13h30, Garderie 16h30-18h30, Télétravail 9h-12h / 14h-18h, Sur site 9h-12h / 14h-17h30)
- Trajets automatiques : 10 min avant/après l'école ou la garderie, 30 min avant/après le travail sur site, et 20 min aller/retour garderie assignés à un adulte majeur
- Admin : nouveaux statuts hebdomadaires École, École/Cantine, École/Garderie, École/Cantine/Garderie
- Admin : onglet Rituels — tâches du matin et du soir avec durée par personne, placées automatiquement dans l'Agenda
- Admin : onglet Loisirs par personne — activités fixes (horaire défini) ou aléatoires (placées dans les temps libres)
- Temps libres restants affichés comme « à planifier en auto »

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

## Planning hebdomadaire des tâches

- Dans le menu Tâches, après avoir généré la répartition, cliquez sur « Exporter / partager la semaine en PDF ».
- Le PDF contient les sept jours, les tâches de chaque membre, leurs durées et leur statut, avec des couleurs pour distinguer les personnes.
- Le partage natif permet de choisir WhatsApp. Si le partage de fichiers n’est pas disponible, le PDF est téléchargé pour être joint manuellement à un message.
## Export PDF de l’agenda

- Dans l’onglet Agenda, choisissez la personne et le jour, puis cliquez sur « Exporter / partager en PDF ».
- Le PDF est généré localement, sans bibliothèque externe ni synchronisation cloud, et ne contient pas les Comptes.
- Le planning est présenté sous forme de tableau « Horaire / Activité », avec les horaires en gras et les couleurs reprises de l’agenda.
- Si le partage natif est disponible, choisissez votre application de chat dans le menu de partage. Sinon, le PDF est téléchargé pour être joint manuellement à WhatsApp ou Google Chat.

## Version mobile et partage

- Interface adaptable aux écrans de téléphone.
- Nouvel onglet « Partage » : choix d’une personne, d’un jour et d’un mois pour créer un récapitulatif contenant les menus, le planning de la personne, ses tâches et ses rendez-vous.
- Partage natif de l’appareil, ouverture de WhatsApp avec le texte prérempli, ou copie du texte pour le coller dans Google Chat.
- Les Comptes ne sont jamais inclus dans un message partagé.

## Sécurité des données

L’application fonctionne uniquement en local dans le navigateur et ne synchronise aucune donnée vers un service cloud. Les Comptes sont stockés dans `localStorage` sans chiffrement applicatif : évitez de saisir des données sensibles sur un appareil partagé. Pour un usage impliquant des données personnelles ou sensibles, faites évaluer les mesures de sécurité et les obligations RGPD applicables.
