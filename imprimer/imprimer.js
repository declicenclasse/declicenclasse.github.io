/* Déclic en classe : le bouton « À imprimer », à côté du bouton Plein écran.
   Appel, dans l'en-tête de la page : script src="../imprimer/imprimer.js" defer
   Le nom du dossier de l'outil choisit ses documents dans DOCS. Aucun document : aucun bouton.
   Pour ajouter un document : déposer le PDF dans imprimer/pdf, puis une ligne dans DOCS.
   t : titre   n : précision   f : fichier
   p : "e" pour les élèves, "p" pour l'enseignant, "c" pour les fiches rangées par contenu d'apprentissage (g : son code, nommé dans CONTENUS) */
(function () {
var CONTENUS = {"B1.1": "Lire et décomposer les nombres", "B1.2": "Comparer et ordonner", "B1.3": "Fractions équivalentes", "B1.4": "Comparer des fractions", "B1.5": "Lire et représenter les décimaux", "B1.6": "Arrondir", "B1.7": "Fractions, décimaux et pourcentages", "B2.1": "Propriétés des opérations", "B2.2": "Faits de multiplication et de division", "B2.3": "Calcul mental", "B2.4": "Additionner et soustraire", "B2.5": "Additionner des fractions", "B2.6": "Multiplier", "B2.7": "Diviser", "B2.8": "Multiplier et diviser avec des fractions", "D1.1": "L'échantillonnage", "D1.2": "Collecter des données", "D1.3": "Choisir le bon diagramme", "D1.4": "Créer une infographie", "D1.5": "Moyenne, médiane et mode", "D1.6": "Analyser des diagrammes, même trompeurs", "D2.1": "La probabilité en fraction", "D2.2": "Probabilité théorique et expérimentale", "E2.1": "Choisir la bonne unité de mesure", "E2.2": "Convertir des unités", "E2.3": "Comparer des angles", "E2.4": "Utiliser le rapporteur", "E2.5": "L'aire du parallélogramme et du triangle", "F1.1": "Transférer de l'argent", "F1.2": "Le coût d'un achat, taxes comprises", "F1.3": "Faire un budget", "F1.4": "Le crédit et la dette", "F1.5": "Le prix unitaire", "F1.6": "Les taxes et leur usage", "C3.1": "Écrire des codes", "C3.2": "Lire et modifier des codes"};
var DOCS = {
 "facteurs":[
  {"t":"Invente ton niveau","p":"e","n":"4e à 6e année, 2 pages","f":"facteurs_invente-ton-niveau.pdf"},
  {"t":"Invente ton niveau : guide et corrigé","p":"p","n":"4e à 6e année","f":"facteurs_invente-ton-niveau_enseignant.pdf"},
  {"t":"La chasse aux facteurs","p":"e","n":"5e année, recto verso","f":"aquarium_a4_la_chasse_aux_facteurs.pdf"},
  {"t":"Carrés, triangles et multiples","p":"e","n":"5e année, recto verso","f":"aquarium_a5_carres_triangles_et_multiples.pdf"}
 ],
 "demeleur":[
  {"t":"Ma feuille à démêler","p":"e","n":"4e à 6e année, 2 pages","f":"demeleur_ma-feuille-a-demeler.pdf"},
  {"t":"Ma feuille à démêler : guide et corrigé","p":"p","n":"4e à 6e année","f":"demeleur_ma-feuille-a-demeler_enseignant.pdf"},
  {"t":"L’addition en grand","p":"c","n":"Fiche, recto verso","f":"b2-4_fiche1_l_addition_en_grand.pdf","g":"B2.4"},
  {"t":"La soustraction sans peur","p":"c","n":"Fiche, recto verso","f":"b2-4_fiche2_la_soustraction_sans_peur.pdf","g":"B2.4"},
  {"t":"Les décimaux s’additionnent","p":"c","n":"Fiche, recto verso","f":"b2-4_fiche3_les_decimaux_s_additionnent.pdf","g":"B2.4"},
  {"t":"Problèmes en plusieurs étapes","p":"c","n":"Fiche, recto verso","f":"b2-4_fiche4_problemes_en_plusieurs_etapes.pdf","g":"B2.4"},
  {"t":"Corrigé des fiches","p":"c","n":"Pour l'enseignant","f":"b2-4_corrige.pdf","g":"B2.4"},
  {"t":"Les chiffres perdus","p":"c","n":"Activité en équipe, guide et corrigé inclus","f":"b2-4_equipe_les_chiffres_perdus.pdf","g":"B2.4"},
  {"t":"Les super-pouvoirs des opérations","p":"c","n":"Fiche, recto verso","f":"b2-1_fiche1_les_super_pouvoirs_des_operations.pdf","g":"B2.1"},
  {"t":"Décomposer pour multiplier","p":"c","n":"Fiche, recto verso","f":"b2-1_fiche2_decomposer_pour_multiplier.pdf","g":"B2.1"},
  {"t":"Opérations cousines","p":"c","n":"Fiche, recto verso","f":"b2-1_fiche3_operations_cousines.pdf","g":"B2.1"},
  {"t":"Corrigé des fiches","p":"c","n":"Pour l'enseignant","f":"b2-1_corrige.pdf","g":"B2.1"},
  {"t":"Toujours, parfois, jamais","p":"c","n":"Activité en équipe, guide et corrigé inclus","f":"b2-1_equipe_toujours_parfois_jamais.pdf","g":"B2.1"},
  {"t":"Le triangle des égaux","p":"c","n":"Activité en équipe, guide et corrigé inclus","f":"b2-1_equipe_le_triangle_des_egaux.pdf","g":"B2.1"},
  {"t":"Chacun son indice","p":"c","n":"Activité en équipe, guide et corrigé inclus","f":"b2-1_equipe_chacun_son_indice.pdf","g":"B2.1"},
  {"t":"La galerie du bon sens","p":"c","n":"Activité en équipe, guide et corrigé inclus","f":"b2-1_equipe_la_galerie_du_bon_sens.pdf","g":"B2.1"}
 ],
 "voyage-systeme-solaire":[
  {"t":"Le système solaire de poche","p":"e","n":"6e année, 3 pages","f":"voyage-systeme-solaire_le-systeme-solaire-de-poche.pdf"},
  {"t":"Le système solaire de poche : guide et corrigé","p":"p","n":"6e année","f":"voyage-systeme-solaire_le-systeme-solaire-de-poche_enseignant.pdf"}
 ],
 "dans-le-mille":[
  {"t":"Dans le mille, sans écran","p":"e","n":"3e à 5e année, 3 pages","f":"dans-le-mille_sans-ecran.pdf"},
  {"t":"Dans le mille, sans écran : guide et corrigé","p":"p","n":"3e à 5e année","f":"dans-le-mille_sans-ecran_enseignant.pdf"}
 ],
 "le-poussin-affame":[
  {"t":"Ma planche de BD","p":"e","n":"1re à 6e année, 2 pages","f":"voyages-ouidire_ma-planche-de-bd.pdf"},
  {"t":"Ma planche de BD : guide et corrigé","p":"p","n":"1re à 6e année","f":"voyages-ouidire_ma-planche-de-bd_enseignant.pdf"}
 ],
 "dans-la-peau-d-une-goutte":[
  {"t":"Ma planche de BD","p":"e","n":"1re à 6e année, 2 pages","f":"voyages-ouidire_ma-planche-de-bd.pdf"},
  {"t":"Ma planche de BD : guide et corrigé","p":"p","n":"1re à 6e année","f":"voyages-ouidire_ma-planche-de-bd_enseignant.pdf"}
 ],
 "le-professeur-change-de-peau":[
  {"t":"Ma planche de BD","p":"e","n":"1re à 6e année, 2 pages","f":"voyages-ouidire_ma-planche-de-bd.pdf"},
  {"t":"Ma planche de BD : guide et corrigé","p":"p","n":"1re à 6e année","f":"voyages-ouidire_ma-planche-de-bd_enseignant.pdf"}
 ],
 "une-pelure-sous-terre":[
  {"t":"Ma planche de BD","p":"e","n":"1re à 6e année, 2 pages","f":"voyages-ouidire_ma-planche-de-bd.pdf"},
  {"t":"Ma planche de BD : guide et corrigé","p":"p","n":"1re à 6e année","f":"voyages-ouidire_ma-planche-de-bd_enseignant.pdf"}
 ],
 "voyage-oreille":[
  {"t":"Ma planche de BD","p":"e","n":"1re à 6e année, 2 pages","f":"voyages-ouidire_ma-planche-de-bd.pdf"},
  {"t":"Ma planche de BD : guide et corrigé","p":"p","n":"1re à 6e année","f":"voyages-ouidire_ma-planche-de-bd_enseignant.pdf"}
 ],
 "dans-la-peau-d-un-caillou":[
  {"t":"Ma planche de BD","p":"e","n":"1re à 6e année, 2 pages","f":"voyages-ouidire_ma-planche-de-bd.pdf"},
  {"t":"Ma planche de BD : guide et corrigé","p":"p","n":"1re à 6e année","f":"voyages-ouidire_ma-planche-de-bd_enseignant.pdf"}
 ],
 "le-voyage-d-une-bouchee":[
  {"t":"Ma planche de BD","p":"e","n":"1re à 6e année, 2 pages","f":"voyages-ouidire_ma-planche-de-bd.pdf"},
  {"t":"Ma planche de BD : guide et corrigé","p":"p","n":"1re à 6e année","f":"voyages-ouidire_ma-planche-de-bd_enseignant.pdf"}
 ],
 "le-professeur-decroche-la-lune":[
  {"t":"Ma planche de BD","p":"e","n":"1re à 6e année, 2 pages","f":"voyages-ouidire_ma-planche-de-bd.pdf"},
  {"t":"Ma planche de BD : guide et corrigé","p":"p","n":"1re à 6e année","f":"voyages-ouidire_ma-planche-de-bd_enseignant.pdf"}
 ],
 "maths-1re":[
  {"t":"Mon petit livre de maths","p":"e","n":"1re année, 2 pages","f":"maths-1re_mon-petit-livre.pdf"},
  {"t":"Mon petit livre de maths : guide et corrigé","p":"p","n":"1re année","f":"maths-1re_mon-petit-livre_enseignant.pdf"}
 ],
 "maths-2e":[
  {"t":"Mon petit livre de maths","p":"e","n":"2e année, 2 pages","f":"maths-2e_mon-petit-livre.pdf"},
  {"t":"Mon petit livre de maths : guide et corrigé","p":"p","n":"2e année","f":"maths-2e_mon-petit-livre_enseignant.pdf"}
 ],
 "maths-3e":[
  {"t":"Mon petit livre de maths","p":"e","n":"3e année, 2 pages","f":"maths-3e_mon-petit-livre.pdf"},
  {"t":"Mon petit livre de maths : guide et corrigé","p":"p","n":"3e année","f":"maths-3e_mon-petit-livre_enseignant.pdf"}
 ],
 "cadre-a-dix":[
  {"t":"Le théâtre des jetons","p":"e","n":"1re et 2e année, 3 pages","f":"cadre-a-dix_theatre-des-jetons.pdf"},
  {"t":"Le théâtre des jetons : guide et corrigé","p":"p","n":"1re et 2e année","f":"cadre-a-dix_theatre-des-jetons_enseignant.pdf"}
 ],
 "etang":[
  {"t":"Les nénuphars géants","p":"e","n":"1re année, 10 pages","f":"etang_nenuphars-geants.pdf"},
  {"t":"Les nénuphars géants : guide et corrigé","p":"p","n":"1re année","f":"etang_nenuphars-geants_enseignant.pdf"}
 ],
 "fusion-petits":[
  {"t":"La banque de Copeau","p":"e","n":"2e et 3e année, 4 pages","f":"fusion-petits_la-banque-de-copeau.pdf"},
  {"t":"La banque de Copeau : guide et corrigé","p":"p","n":"2e et 3e année","f":"fusion-petits_la-banque-de-copeau_enseignant.pdf"}
 ],
 "petit-etabli":[
  {"t":"Le plan de chantier","p":"e","n":"1re à 3e année, 3 pages","f":"petit-etabli_plan-de-chantier.pdf"},
  {"t":"Le plan de chantier : guide et corrigé","p":"p","n":"1re à 3e année","f":"petit-etabli_plan-de-chantier_enseignant.pdf"}
 ],
 "aquarium":[
  {"t":"Des groupes de poissons","p":"e","n":"5e année, recto verso","f":"aquarium_a1_des_groupes_de_poissons.pdf"},
  {"t":"Partager également","p":"e","n":"5e année, recto verso","f":"aquarium_a2_partager_egalement.pdf"},
  {"t":"Quatre façons d’écrire le reste","p":"e","n":"5e année, recto verso","f":"aquarium_a3_quatre_facons_d_ecrire_le_reste.pdf"},
  {"t":"La chasse aux facteurs","p":"e","n":"5e année, recto verso","f":"aquarium_a4_la_chasse_aux_facteurs.pdf"},
  {"t":"Carrés, triangles et multiples","p":"e","n":"5e année, recto verso","f":"aquarium_a5_carres_triangles_et_multiples.pdf"},
  {"t":"Corrigé des fiches","p":"p","n":"5e année","f":"aquarium_corrige.pdf"},
  {"t":"Les super-pouvoirs des opérations","p":"c","n":"Fiche, recto verso","f":"b2-1_fiche1_les_super_pouvoirs_des_operations.pdf","g":"B2.1"},
  {"t":"Décomposer pour multiplier","p":"c","n":"Fiche, recto verso","f":"b2-1_fiche2_decomposer_pour_multiplier.pdf","g":"B2.1"},
  {"t":"Opérations cousines","p":"c","n":"Fiche, recto verso","f":"b2-1_fiche3_operations_cousines.pdf","g":"B2.1"},
  {"t":"Corrigé des fiches","p":"c","n":"Pour l'enseignant","f":"b2-1_corrige.pdf","g":"B2.1"},
  {"t":"Toujours, parfois, jamais","p":"c","n":"Activité en équipe, guide et corrigé inclus","f":"b2-1_equipe_toujours_parfois_jamais.pdf","g":"B2.1"},
  {"t":"Le triangle des égaux","p":"c","n":"Activité en équipe, guide et corrigé inclus","f":"b2-1_equipe_le_triangle_des_egaux.pdf","g":"B2.1"},
  {"t":"Chacun son indice","p":"c","n":"Activité en équipe, guide et corrigé inclus","f":"b2-1_equipe_chacun_son_indice.pdf","g":"B2.1"},
  {"t":"La galerie du bon sens","p":"c","n":"Activité en équipe, guide et corrigé inclus","f":"b2-1_equipe_la_galerie_du_bon_sens.pdf","g":"B2.1"},
  {"t":"Partager en groupes égaux","p":"c","n":"Fiche, recto verso","f":"b2-7_fiche1_partager_en_groupes_egaux.pdf","g":"B2.7"},
  {"t":"La méthode des groupes","p":"c","n":"Fiche, recto verso","f":"b2-7_fiche2_la_methode_des_groupes.pdf","g":"B2.7"},
  {"t":"Que faire avec le reste?","p":"c","n":"Fiche, recto verso","f":"b2-7_fiche3_que_faire_avec_le_reste.pdf","g":"B2.7"},
  {"t":"Défis de division","p":"c","n":"Fiche, recto verso","f":"b2-7_fiche4_defis_de_division.pdf","g":"B2.7"},
  {"t":"Corrigé des fiches","p":"c","n":"Pour l'enseignant","f":"b2-7_corrige.pdf","g":"B2.7"},
  {"t":"Le triangle des quotients","p":"c","n":"Activité en équipe, guide et corrigé inclus","f":"b2-7_equipe_le_triangle_des_quotients.pdf","g":"B2.7"},
  {"t":"Que faire du reste?","p":"c","n":"Activité en équipe, guide et corrigé inclus","f":"b2-7_equipe_que_faire_du_reste.pdf","g":"B2.7"}
 ],
 "train":[
  {"t":"Compter en fractions","p":"e","n":"5e année, recto verso","f":"train_b1_compter_en_fractions.pdf"},
  {"t":"Fractions impropres et nombres fractionnaires","p":"e","n":"5e année, recto verso","f":"train_b2_fractions_impropres_et_nombres_fractionnaires.pdf"},
  {"t":"Des trains de même longueur","p":"e","n":"5e année, recto verso","f":"train_b3_des_trains_de_meme_longueur.pdf"},
  {"t":"Comparer des fractions","p":"e","n":"5e année, recto verso","f":"train_b4_comparer_des_fractions.pdf"},
  {"t":"Bâtir la même longueur","p":"e","n":"5e année, recto verso","f":"train_b5_batir_la_meme_longueur.pdf"},
  {"t":"Corrigé des fiches","p":"p","n":"5e année","f":"train_corrige.pdf"},
  {"t":"Même part, autre nom","p":"c","n":"Fiche, recto verso","f":"b1-3_fiche1_meme_part_autre_nom.pdf","g":"B1.3"},
  {"t":"Plus d’un tout!","p":"c","n":"Fiche, recto verso","f":"b1-3_fiche2_plus_d_un_tout.pdf","g":"B1.3"},
  {"t":"Recettes et rubans","p":"c","n":"Fiche, recto verso","f":"b1-3_fiche3_recettes_et_rubans.pdf","g":"B1.3"},
  {"t":"Corrigé des fiches","p":"c","n":"Pour l'enseignant","f":"b1-3_corrige.pdf","g":"B1.3"},
  {"t":"Les jumelles","p":"c","n":"Activité en équipe, guide et corrigé inclus","f":"b1-3_equipe_les_jumelles.pdf","g":"B1.3"},
  {"t":"La course des fractions","p":"c","n":"Fiche, recto verso","f":"b1-4_fiche1_la_course_des_fractions.pdf","g":"B1.4"},
  {"t":"Plus grand que 1?","p":"c","n":"Fiche, recto verso","f":"b1-4_fiche2_plus_grand_que_1.pdf","g":"B1.4"},
  {"t":"Le grand classement","p":"c","n":"Fiche, recto verso","f":"b1-4_fiche3_le_grand_classement.pdf","g":"B1.4"},
  {"t":"Corrigé des fiches","p":"c","n":"Pour l'enseignant","f":"b1-4_corrige.pdf","g":"B1.4"},
  {"t":"La bataille des fractions","p":"c","n":"Activité en équipe, guide et corrigé inclus","f":"b1-4_equipe_la_bataille_des_fractions.pdf","g":"B1.4"},
  {"t":"Des morceaux de même taille","p":"c","n":"Fiche, recto verso","f":"b2-5_fiche1_des_morceaux_de_meme_taille.pdf","g":"B2.5"},
  {"t":"Les fractions en action","p":"c","n":"Fiche, recto verso","f":"b2-5_fiche2_les_fractions_en_action.pdf","g":"B2.5"},
  {"t":"Corrigé des fiches","p":"c","n":"Pour l'enseignant","f":"b2-5_corrige.pdf","g":"B2.5"},
  {"t":"La boucle des fractions","p":"c","n":"Activité en équipe, guide et corrigé inclus","f":"b2-5_equipe_la_boucle_des_fractions.pdf","g":"B2.5"}
 ],
 "cent-carreaux":[
  {"t":"Lire une grille de cent","p":"e","n":"5e année, recto verso","f":"cent-carreaux_c1_lire_une_grille_de_cent.pdf"},
  {"t":"Colorier et décomposer","p":"e","n":"5e année, recto verso","f":"cent-carreaux_c2_colorier_et_decomposer.pdf"},
  {"t":"Comparer et ordonner des décimaux","p":"e","n":"5e année, recto verso","f":"cent-carreaux_c3_comparer_et_ordonner_des_decimaux.pdf"},
  {"t":"Des fractions aux décimaux","p":"e","n":"5e année, recto verso","f":"cent-carreaux_c4_des_fractions_aux_decimaux.pdf"},
  {"t":"Au centième près : 28 cartes à tâches","p":"e","n":"5e année, corrigé à la fin","f":"cartes-au-centieme-pres.pdf"},
  {"t":"Corrigé des fiches","p":"p","n":"5e année","f":"cent-carreaux_corrige.pdf"},
  {"t":"Dixièmes et centièmes","p":"c","n":"Fiche, recto verso","f":"b1-5_fiche1_dixiemes_et_centiemes.pdf","g":"B1.5"},
  {"t":"Le duel des décimaux","p":"c","n":"Fiche, recto verso","f":"b1-5_fiche2_le_duel_des_decimaux.pdf","g":"B1.5"},
  {"t":"Les décimaux dans la vie","p":"c","n":"Fiche, recto verso","f":"b1-5_fiche3_les_decimaux_dans_la_vie.pdf","g":"B1.5"},
  {"t":"Corrigé des fiches","p":"c","n":"Pour l'enseignant","f":"b1-5_corrige.pdf","g":"B1.5"},
  {"t":"Trouve quelqu'un qui…","p":"c","n":"Activité en équipe, guide et corrigé inclus","f":"b1-5_equipe_trouve_quelqu_un_qui.pdf","g":"B1.5"},
  {"t":"Trois façons de dire la même chose","p":"c","n":"Fiche, recto verso","f":"b1-7_fiche1_trois_facons_de_dire_la_meme_chose.pdf","g":"B1.7"},
  {"t":"Les fractions repères","p":"c","n":"Fiche, recto verso","f":"b1-7_fiche2_les_fractions_reperes.pdf","g":"B1.7"},
  {"t":"Les pourcentages au quotidien","p":"c","n":"Fiche, recto verso","f":"b1-7_fiche3_les_pourcentages_au_quotidien.pdf","g":"B1.7"},
  {"t":"Corrigé des fiches","p":"c","n":"Pour l'enseignant","f":"b1-7_corrige.pdf","g":"B1.7"},
  {"t":"La pêche aux familles","p":"c","n":"Activité en équipe, guide et corrigé inclus","f":"b1-7_equipe_la_peche_aux_familles.pdf","g":"B1.7"}
 ],
 "juste-milieu":[
  {"t":"Le mode","p":"e","n":"4e année, recto verso","f":"fiche_4-20_le_mode.pdf"},
  {"t":"La médiane","p":"e","n":"4e année, recto verso","f":"fiche_4-21_la_mediane.pdf"},
  {"t":"La moyenne","p":"e","n":"4e année, recto verso","f":"fiche_4-22_la_moyenne.pdf"},
  {"t":"Le mode","p":"e","n":"5e année, recto verso","f":"fiche_5-20_le_mode.pdf"},
  {"t":"La médiane","p":"e","n":"5e année, recto verso","f":"fiche_5-21_la_mediane.pdf"},
  {"t":"La moyenne","p":"e","n":"5e année, recto verso","f":"fiche_5-22_la_moyenne.pdf"},
  {"t":"Le mode","p":"e","n":"6e année, recto verso","f":"fiche_6-20_le_mode.pdf"},
  {"t":"La médiane","p":"e","n":"6e année, recto verso","f":"fiche_6-21_la_mediane.pdf"},
  {"t":"La moyenne","p":"e","n":"6e année, recto verso","f":"fiche_6-22_la_moyenne.pdf"},
  {"t":"L'étendue","p":"e","n":"6e année, recto verso","f":"fiche_6-23_l_etendue.pdf"},
  {"t":"Corrigé des fiches","p":"p","n":"4e à 6e année","f":"juste-milieu_corrige.pdf"}
 ],
 "angles":[
  {"t":"Mesurer avec le rapporteur","p":"e","n":"5e année, recto verso","f":"fiche_5-29_mesurer_avec_le_rapporteur.pdf"},
  {"t":"Estimer avec des angles repères","p":"e","n":"5e année, recto verso","f":"fiche_5-30_estimer_avec_des_angles_reperes.pdf"},
  {"t":"Quel angle est le plus grand?","p":"c","n":"Fiche, recto verso","f":"e2-3_fiche1_quel_angle_est_le_plus_grand.pdf","g":"E2.3"},
  {"t":"Mesurer avec des pointes","p":"c","n":"Fiche, recto verso","f":"e2-3_fiche2_mesurer_avec_des_pointes.pdf","g":"E2.3"},
  {"t":"Corrigé des fiches","p":"c","n":"Pour l'enseignant","f":"e2-3_corrige.pdf","g":"E2.3"},
  {"t":"Les pointes de pizza","p":"c","n":"Activité en équipe, guide et corrigé inclus","f":"e2-3_equipe_les_pointes_de_pizza.pdf","g":"E2.3"},
  {"t":"Les angles repères","p":"c","n":"Fiche, recto verso","f":"e2-4_fiche1_les_angles_reperes.pdf","g":"E2.4"},
  {"t":"Je lis un rapporteur","p":"c","n":"Fiche, recto verso","f":"e2-4_fiche2_je_lis_un_rapporteur.pdf","g":"E2.4"},
  {"t":"Je mesure et je construis des angles","p":"c","n":"Fiche, recto verso","f":"e2-4_fiche3_je_mesure_et_je_construis_des_angles.pdf","g":"E2.4"},
  {"t":"Corrigé des fiches","p":"c","n":"Pour l'enseignant","f":"e2-4_corrige.pdf","g":"E2.4"},
  {"t":"À l'œil, puis au degré","p":"c","n":"Activité en équipe, guide et corrigé inclus","f":"e2-4_equipe_a_l_oeil_puis_au_degre.pdf","g":"E2.4"}
 ],
 "quartier-peut-etre":[
  {"t":"Les mots de la chance","p":"e","n":"4e année, recto verso","f":"fiche_4-23_les_mots_de_la_chance.pdf"},
  {"t":"Comparer les chances","p":"e","n":"4e année, recto verso","f":"fiche_4-24_comparer_les_chances.pdf"},
  {"t":"La probabilité en fraction","p":"e","n":"5e année, recto verso","f":"fiche_5-23_la_probabilite_en_fraction.pdf"},
  {"t":"Prévoir et vérifier","p":"e","n":"5e année, recto verso","f":"fiche_5-24_prevoir_et_verifier.pdf"},
  {"t":"Fraction, décimal, pourcentage","p":"e","n":"6e année, recto verso","f":"fiche_6-24_fraction_decimal_pourcentage.pdf"},
  {"t":"Deux événements à la fois","p":"e","n":"6e année, recto verso","f":"fiche_6-25_deux_evenements_a_la_fois.pdf"},
  {"t":"Population ou échantillon?","p":"c","n":"Fiche, recto verso","f":"d1-1_fiche1_population_ou_echantillon.pdf","g":"D1.1"},
  {"t":"Choisir un échantillon juste","p":"c","n":"Fiche, recto verso","f":"d1-1_fiche2_choisir_un_echantillon_juste.pdf","g":"D1.1"},
  {"t":"Corrigé des fiches","p":"c","n":"Pour l'enseignant","f":"d1-1_corrige.pdf","g":"D1.1"},
  {"t":"Représentatif ou pas?","p":"c","n":"Activité en équipe, guide et corrigé inclus","f":"d1-1_equipe_representatif_ou_pas.pdf","g":"D1.1"},
  {"t":"Pointer et compter","p":"c","n":"Fiche, recto verso","f":"d1-2_fiche1_pointer_et_compter.pdf","g":"D1.2"},
  {"t":"Les fréquences relatives","p":"c","n":"Fiche, recto verso","f":"d1-2_fiche2_les_frequences_relatives.pdf","g":"D1.2"},
  {"t":"Mon enquête","p":"c","n":"Fiche, recto verso","f":"d1-2_fiche3_mon_enquete.pdf","g":"D1.2"},
  {"t":"Corrigé des fiches","p":"c","n":"Pour l'enseignant","f":"d1-2_corrige.pdf","g":"D1.2"},
  {"t":"L'enquête express","p":"c","n":"Activité en équipe, guide et corrigé inclus","f":"d1-2_equipe_l_enquete_express.pdf","g":"D1.2"},
  {"t":"Les parties d’un diagramme","p":"c","n":"Fiche, recto verso","f":"d1-3_fiche1_les_parties_d_un_diagramme.pdf","g":"D1.3"},
  {"t":"Je construis un diagramme à bandes","p":"c","n":"Fiche, recto verso","f":"d1-3_fiche2_je_construis_un_diagramme_a_bandes.pdf","g":"D1.3"},
  {"t":"Les bandes empilées","p":"c","n":"Fiche, recto verso","f":"d1-3_fiche3_les_bandes_empilees.pdf","g":"D1.3"},
  {"t":"Corrigé des fiches","p":"c","n":"Pour l'enseignant","f":"d1-3_corrige.pdf","g":"D1.3"},
  {"t":"Le bon diagramme","p":"c","n":"Activité en équipe, guide et corrigé inclus","f":"d1-3_equipe_le_bon_diagramme.pdf","g":"D1.3"},
  {"t":"Lire une infographie","p":"c","n":"Fiche, recto verso","f":"d1-4_fiche1_lire_une_infographie.pdf","g":"D1.4"},
  {"t":"Crée ton infographie","p":"c","n":"Fiche, recto verso","f":"d1-4_fiche2_cree_ton_infographie.pdf","g":"D1.4"},
  {"t":"Corrigé des fiches","p":"c","n":"Pour l'enseignant","f":"d1-4_corrige.pdf","g":"D1.4"},
  {"t":"L'infographie en morceaux","p":"c","n":"Activité en équipe, guide et corrigé inclus","f":"d1-4_equipe_l_infographie_en_morceaux.pdf","g":"D1.4"},
  {"t":"Le mode et la médiane","p":"c","n":"Fiche, recto verso","f":"d1-5_fiche1_le_mode_et_la_mediane.pdf","g":"D1.5"},
  {"t":"La moyenne, un partage équitable","p":"c","n":"Fiche, recto verso","f":"d1-5_fiche2_la_moyenne_un_partage_equitable.pdf","g":"D1.5"},
  {"t":"Quelle mesure choisir?","p":"c","n":"Fiche, recto verso","f":"d1-5_fiche3_quelle_mesure_choisir.pdf","g":"D1.5"},
  {"t":"Corrigé des fiches","p":"c","n":"Pour l'enseignant","f":"d1-5_corrige.pdf","g":"D1.5"},
  {"t":"Les cartes sur table","p":"c","n":"Activité en équipe, guide et corrigé inclus","f":"d1-5_equipe_les_cartes_sur_table.pdf","g":"D1.5"},
  {"t":"Lis et questionne le diagramme","p":"c","n":"Fiche, recto verso","f":"d1-6_fiche1_lis_et_questionne_le_diagramme.pdf","g":"D1.6"},
  {"t":"Attention, diagramme trompeur!","p":"c","n":"Fiche, recto verso","f":"d1-6_fiche2_attention_diagramme_trompeur.pdf","g":"D1.6"},
  {"t":"Des données pour décider","p":"c","n":"Fiche, recto verso","f":"d1-6_fiche3_des_donnees_pour_decider.pdf","g":"D1.6"},
  {"t":"Corrigé des fiches","p":"c","n":"Pour l'enseignant","f":"d1-6_corrige.pdf","g":"D1.6"},
  {"t":"Détectives de diagrammes","p":"c","n":"Activité en équipe, guide et corrigé inclus","f":"d1-6_equipe_detectives_de_diagrammes.pdf","g":"D1.6"},
  {"t":"D’impossible à certain","p":"c","n":"Fiche, recto verso","f":"d2-1_fiche1_d_impossible_a_certain.pdf","g":"D2.1"},
  {"t":"Prédire et décider","p":"c","n":"Fiche, recto verso","f":"d2-1_fiche2_predire_et_decider.pdf","g":"D2.1"},
  {"t":"Corrigé des fiches","p":"c","n":"Pour l'enseignant","f":"d2-1_corrige.pdf","g":"D2.1"},
  {"t":"La corde à linge des chances","p":"c","n":"Activité en équipe, guide et corrigé inclus","f":"d2-1_equipe_la_corde_a_linge_des_chances.pdf","g":"D2.1"},
  {"t":"Le sac sur mesure","p":"c","n":"Activité en équipe, guide et corrigé inclus","f":"d2-1_equipe_le_sac_sur_mesure.pdf","g":"D2.1"},
  {"t":"La probabilité théorique","p":"c","n":"Fiche, recto verso","f":"d2-2_fiche1_la_probabilite_theorique.pdf","g":"D2.2"},
  {"t":"J’expérimente","p":"c","n":"Fiche, recto verso","f":"d2-2_fiche2_j_experimente.pdf","g":"D2.2"},
  {"t":"Théorie ou expérience?","p":"c","n":"Fiche, recto verso","f":"d2-2_fiche3_theorie_ou_experience.pdf","g":"D2.2"},
  {"t":"Corrigé des fiches","p":"c","n":"Pour l'enseignant","f":"d2-2_corrige.pdf","g":"D2.2"},
  {"t":"La course des orignaux","p":"c","n":"Activité en équipe, guide et corrigé inclus","f":"d2-2_equipe_la_course_des_orignaux.pdf","g":"D2.2"},
  {"t":"Le sac voyageur","p":"c","n":"Activité en équipe, guide et corrigé inclus","f":"d2-2_equipe_le_sac_voyageur.pdf","g":"D2.2"}
 ],
 "rue-trente-sous":[
  {"t":"Les chemins de l’argent","p":"c","n":"Fiche, recto verso","f":"f1-1_fiche1_les_chemins_de_l_argent.pdf","g":"F1.1"},
  {"t":"Je choisis comment payer","p":"c","n":"Fiche, recto verso","f":"f1-1_fiche2_je_choisis_comment_payer.pdf","g":"F1.1"},
  {"t":"Corrigé des fiches","p":"c","n":"Pour l'enseignant","f":"f1-1_corrige.pdf","g":"F1.1"},
  {"t":"Comment je paie?","p":"c","n":"Activité en équipe, guide et corrigé inclus","f":"f1-1_equipe_comment_je_paie.pdf","g":"F1.1"},
  {"t":"J’estime le coût de mes achats","p":"c","n":"Fiche, recto verso","f":"f1-2_fiche1_j_estime_le_cout_de_mes_achats.pdf","g":"F1.2"},
  {"t":"Le total et la monnaie","p":"c","n":"Fiche, recto verso","f":"f1-2_fiche2_le_total_et_la_monnaie.pdf","g":"F1.2"},
  {"t":"Avec la taxe de vente","p":"c","n":"Fiche, recto verso","f":"f1-2_fiche3_avec_la_taxe_de_vente.pdf","g":"F1.2"},
  {"t":"Corrigé des fiches","p":"c","n":"Pour l'enseignant","f":"f1-2_corrige.pdf","g":"F1.2"},
  {"t":"Le magasin de sport","p":"c","n":"Activité en équipe, guide et corrigé inclus","f":"f1-2_equipe_le_magasin_de_sport.pdf","g":"F1.2"},
  {"t":"Revenus, dépenses, besoins et désirs","p":"c","n":"Fiche, recto verso","f":"f1-3_fiche1_revenus_depenses_besoins_et_desirs.pdf","g":"F1.3"},
  {"t":"Je planifie la fête de la classe","p":"c","n":"Fiche, recto verso","f":"f1-3_fiche2_je_planifie_la_fete_de_la_classe.pdf","g":"F1.3"},
  {"t":"J’équilibre mon budget","p":"c","n":"Fiche, recto verso","f":"f1-3_fiche3_j_equilibre_mon_budget.pdf","g":"F1.3"},
  {"t":"Corrigé des fiches","p":"c","n":"Pour l'enseignant","f":"f1-3_corrige.pdf","g":"F1.3"},
  {"t":"Un mois de surprises","p":"c","n":"Activité en équipe, guide et corrigé inclus","f":"f1-3_equipe_un_mois_de_surprises.pdf","g":"F1.3"},
  {"t":"Le crédit et la dette","p":"c","n":"Fiche, recto verso","f":"f1-4_fiche1_le_credit_et_la_dette.pdf","g":"F1.4"},
  {"t":"Le crédit et mes décisions","p":"c","n":"Fiche, recto verso","f":"f1-4_fiche2_le_credit_et_mes_decisions.pdf","g":"F1.4"},
  {"t":"Corrigé des fiches","p":"c","n":"Pour l'enseignant","f":"f1-4_corrige.pdf","g":"F1.4"},
  {"t":"Le vélo de 120 $","p":"c","n":"Activité en équipe, guide et corrigé inclus","f":"f1-4_equipe_le_velo_de_120.pdf","g":"F1.4"},
  {"t":"Le prix pour un","p":"c","n":"Fiche, recto verso","f":"f1-5_fiche1_le_prix_pour_un.pdf","g":"F1.5"},
  {"t":"Le meilleur achat","p":"c","n":"Fiche, recto verso","f":"f1-5_fiche2_le_meilleur_achat.pdf","g":"F1.5"},
  {"t":"Corrigé des fiches","p":"c","n":"Pour l'enseignant","f":"f1-5_corrige.pdf","g":"F1.5"},
  {"t":"Le meilleur achat","p":"c","n":"Activité en équipe, guide et corrigé inclus","f":"f1-5_equipe_le_meilleur_achat.pdf","g":"F1.5"},
  {"t":"Les taxes et les ordres de gouvernement","p":"c","n":"Fiche, recto verso","f":"f1-6_fiche1_les_taxes_et_les_ordres_de_gouvernement.pdf","g":"F1.6"},
  {"t":"Où va l’argent de nos taxes?","p":"c","n":"Fiche, recto verso","f":"f1-6_fiche2_ou_va_l_argent_de_nos_taxes.pdf","g":"F1.6"},
  {"t":"Corrigé des fiches","p":"c","n":"Pour l'enseignant","f":"f1-6_corrige.pdf","g":"F1.6"},
  {"t":"Qui s'occupe de quoi?","p":"c","n":"Activité en équipe, guide et corrigé inclus","f":"f1-6_equipe_qui_s_occupe_de_quoi.pdf","g":"F1.6"}
 ],
 "maitrise-nombres":[
  {"t":"Un nombre, plusieurs visages","p":"e","n":"6e année, recto verso","f":"fiche_6-01_un_nombre_plusieurs_visages.pdf"},
  {"t":"Trois façons de dire la même chose","p":"c","n":"Fiche, recto verso","f":"b1-7_fiche1_trois_facons_de_dire_la_meme_chose.pdf","g":"B1.7"},
  {"t":"Les fractions repères","p":"c","n":"Fiche, recto verso","f":"b1-7_fiche2_les_fractions_reperes.pdf","g":"B1.7"},
  {"t":"Les pourcentages au quotidien","p":"c","n":"Fiche, recto verso","f":"b1-7_fiche3_les_pourcentages_au_quotidien.pdf","g":"B1.7"},
  {"t":"Corrigé des fiches","p":"c","n":"Pour l'enseignant","f":"b1-7_corrige.pdf","g":"B1.7"},
  {"t":"La pêche aux familles","p":"c","n":"Activité en équipe, guide et corrigé inclus","f":"b1-7_equipe_la_peche_aux_familles.pdf","g":"B1.7"}
 ],
 "detecteur-fractions":[
  {"t":"Même part, autre nom","p":"c","n":"Fiche, recto verso","f":"b1-3_fiche1_meme_part_autre_nom.pdf","g":"B1.3"},
  {"t":"Plus d’un tout!","p":"c","n":"Fiche, recto verso","f":"b1-3_fiche2_plus_d_un_tout.pdf","g":"B1.3"},
  {"t":"Recettes et rubans","p":"c","n":"Fiche, recto verso","f":"b1-3_fiche3_recettes_et_rubans.pdf","g":"B1.3"},
  {"t":"Corrigé des fiches","p":"c","n":"Pour l'enseignant","f":"b1-3_corrige.pdf","g":"B1.3"},
  {"t":"Les jumelles","p":"c","n":"Activité en équipe, guide et corrigé inclus","f":"b1-3_equipe_les_jumelles.pdf","g":"B1.3"}
 ],
 "zoom-fractions":[
  {"t":"Même part, autre nom","p":"c","n":"Fiche, recto verso","f":"b1-3_fiche1_meme_part_autre_nom.pdf","g":"B1.3"},
  {"t":"Plus d’un tout!","p":"c","n":"Fiche, recto verso","f":"b1-3_fiche2_plus_d_un_tout.pdf","g":"B1.3"},
  {"t":"Recettes et rubans","p":"c","n":"Fiche, recto verso","f":"b1-3_fiche3_recettes_et_rubans.pdf","g":"B1.3"},
  {"t":"Corrigé des fiches","p":"c","n":"Pour l'enseignant","f":"b1-3_corrige.pdf","g":"B1.3"},
  {"t":"Les jumelles","p":"c","n":"Activité en équipe, guide et corrigé inclus","f":"b1-3_equipe_les_jumelles.pdf","g":"B1.3"},
  {"t":"La course des fractions","p":"c","n":"Fiche, recto verso","f":"b1-4_fiche1_la_course_des_fractions.pdf","g":"B1.4"},
  {"t":"Plus grand que 1?","p":"c","n":"Fiche, recto verso","f":"b1-4_fiche2_plus_grand_que_1.pdf","g":"B1.4"},
  {"t":"Le grand classement","p":"c","n":"Fiche, recto verso","f":"b1-4_fiche3_le_grand_classement.pdf","g":"B1.4"},
  {"t":"Corrigé des fiches","p":"c","n":"Pour l'enseignant","f":"b1-4_corrige.pdf","g":"B1.4"},
  {"t":"La bataille des fractions","p":"c","n":"Activité en équipe, guide et corrigé inclus","f":"b1-4_equipe_la_bataille_des_fractions.pdf","g":"B1.4"}
 ],
 "corde-a-linge":[
  {"t":"Au centième près : 28 cartes à tâches","p":"e","n":"5e année, corrigé à la fin","f":"cartes-au-centieme-pres.pdf"},
  {"t":"La course des fractions","p":"c","n":"Fiche, recto verso","f":"b1-4_fiche1_la_course_des_fractions.pdf","g":"B1.4"},
  {"t":"Plus grand que 1?","p":"c","n":"Fiche, recto verso","f":"b1-4_fiche2_plus_grand_que_1.pdf","g":"B1.4"},
  {"t":"Le grand classement","p":"c","n":"Fiche, recto verso","f":"b1-4_fiche3_le_grand_classement.pdf","g":"B1.4"},
  {"t":"Corrigé des fiches","p":"c","n":"Pour l'enseignant","f":"b1-4_corrige.pdf","g":"B1.4"},
  {"t":"La bataille des fractions","p":"c","n":"Activité en équipe, guide et corrigé inclus","f":"b1-4_equipe_la_bataille_des_fractions.pdf","g":"B1.4"},
  {"t":"Dixièmes et centièmes","p":"c","n":"Fiche, recto verso","f":"b1-5_fiche1_dixiemes_et_centiemes.pdf","g":"B1.5"},
  {"t":"Le duel des décimaux","p":"c","n":"Fiche, recto verso","f":"b1-5_fiche2_le_duel_des_decimaux.pdf","g":"B1.5"},
  {"t":"Les décimaux dans la vie","p":"c","n":"Fiche, recto verso","f":"b1-5_fiche3_les_decimaux_dans_la_vie.pdf","g":"B1.5"},
  {"t":"Corrigé des fiches","p":"c","n":"Pour l'enseignant","f":"b1-5_corrige.pdf","g":"B1.5"},
  {"t":"Trouve quelqu'un qui…","p":"c","n":"Activité en équipe, guide et corrigé inclus","f":"b1-5_equipe_trouve_quelqu_un_qui.pdf","g":"B1.5"}
 ],
 "operations-fractions":[
  {"t":"Des morceaux de même taille","p":"c","n":"Fiche, recto verso","f":"b2-5_fiche1_des_morceaux_de_meme_taille.pdf","g":"B2.5"},
  {"t":"Les fractions en action","p":"c","n":"Fiche, recto verso","f":"b2-5_fiche2_les_fractions_en_action.pdf","g":"B2.5"},
  {"t":"Corrigé des fiches","p":"c","n":"Pour l'enseignant","f":"b2-5_corrige.pdf","g":"B2.5"},
  {"t":"La boucle des fractions","p":"c","n":"Activité en équipe, guide et corrigé inclus","f":"b2-5_equipe_la_boucle_des_fractions.pdf","g":"B2.5"},
  {"t":"Une fraction d’un groupe","p":"c","n":"Fiche, recto verso","f":"b2-8_fiche1_une_fraction_d_un_groupe.pdf","g":"B2.8"},
  {"t":"Combien de parts?","p":"c","n":"Fiche, recto verso","f":"b2-8_fiche2_combien_de_parts.pdf","g":"B2.8"},
  {"t":"Corrigé des fiches","p":"c","n":"Pour l'enseignant","f":"b2-8_corrige.pdf","g":"B2.8"},
  {"t":"Les bandes de fractions","p":"c","n":"Activité en équipe, guide et corrigé inclus","f":"b2-8_equipe_les_bandes_de_fractions.pdf","g":"B2.8"}
 ],
 "arrondir":[
  {"t":"Le dixième le plus proche","p":"c","n":"Fiche, recto verso","f":"b1-6_fiche1_le_dixieme_le_plus_proche.pdf","g":"B1.6"},
  {"t":"Arrondir dans la vraie vie","p":"c","n":"Fiche, recto verso","f":"b1-6_fiche2_arrondir_dans_la_vraie_vie.pdf","g":"B1.6"},
  {"t":"Corrigé des fiches","p":"c","n":"Pour l'enseignant","f":"b1-6_corrige.pdf","g":"B1.6"},
  {"t":"Quatre en ligne","p":"c","n":"Activité en équipe, guide et corrigé inclus","f":"b1-6_equipe_quatre_en_ligne.pdf","g":"B1.6"}
 ],
 "zoom-nombres":[
  {"t":"Au centième près : 28 cartes à tâches","p":"e","n":"5e année, corrigé à la fin","f":"cartes-au-centieme-pres.pdf"},
  {"t":"Le grand jeu des milliers","p":"c","n":"Fiche, recto verso","f":"b1-1_fiche1_le_grand_jeu_des_milliers.pdf","g":"B1.1"},
  {"t":"Mille façons de décomposer","p":"c","n":"Fiche, recto verso","f":"b1-1_fiche2_mille_facons_de_decomposer.pdf","g":"B1.1"},
  {"t":"Les nombres autour de nous","p":"c","n":"Fiche, recto verso","f":"b1-1_fiche3_les_nombres_autour_de_nous.pdf","g":"B1.1"},
  {"t":"Corrigé des fiches","p":"c","n":"Pour l'enseignant","f":"b1-1_corrige.pdf","g":"B1.1"},
  {"t":"Dos à dos","p":"c","n":"Activité en équipe, guide et corrigé inclus","f":"b1-1_equipe_dos_a_dos.pdf","g":"B1.1"},
  {"t":"Qui est le plus grand?","p":"c","n":"Fiche, recto verso","f":"b1-2_fiche1_qui_est_le_plus_grand.pdf","g":"B1.2"},
  {"t":"Sur la piste des nombres","p":"c","n":"Fiche, recto verso","f":"b1-2_fiche2_sur_la_piste_des_nombres.pdf","g":"B1.2"},
  {"t":"Corrigé des fiches","p":"c","n":"Pour l'enseignant","f":"b1-2_corrige.pdf","g":"B1.2"},
  {"t":"La file des nombres","p":"c","n":"Activité en équipe, guide et corrigé inclus","f":"b1-2_equipe_la_file_des_nombres.pdf","g":"B1.2"},
  {"t":"Dixièmes et centièmes","p":"c","n":"Fiche, recto verso","f":"b1-5_fiche1_dixiemes_et_centiemes.pdf","g":"B1.5"},
  {"t":"Le duel des décimaux","p":"c","n":"Fiche, recto verso","f":"b1-5_fiche2_le_duel_des_decimaux.pdf","g":"B1.5"},
  {"t":"Les décimaux dans la vie","p":"c","n":"Fiche, recto verso","f":"b1-5_fiche3_les_decimaux_dans_la_vie.pdf","g":"B1.5"},
  {"t":"Corrigé des fiches","p":"c","n":"Pour l'enseignant","f":"b1-5_corrige.pdf","g":"B1.5"},
  {"t":"Trouve quelqu'un qui…","p":"c","n":"Activité en équipe, guide et corrigé inclus","f":"b1-5_equipe_trouve_quelqu_un_qui.pdf","g":"B1.5"}
 ],
 "zoom-mesures":[
  {"t":"La bonne unité","p":"c","n":"Fiche, recto verso","f":"e2-1_fiche1_la_bonne_unite.pdf","g":"E2.1"},
  {"t":"J’estime, puis je mesure","p":"c","n":"Fiche, recto verso","f":"e2-1_fiche2_j_estime_puis_je_mesure.pdf","g":"E2.1"},
  {"t":"Corrigé des fiches","p":"c","n":"Pour l'enseignant","f":"e2-1_corrige.pdf","g":"E2.1"},
  {"t":"Les olympiades de l'estimation","p":"c","n":"Activité en équipe, guide et corrigé inclus","f":"e2-1_equipe_les_olympiades_de_l_estimation.pdf","g":"E2.1"},
  {"t":"Les unités en base dix","p":"c","n":"Fiche, recto verso","f":"e2-2_fiche1_les_unites_en_base_dix.pdf","g":"E2.2"},
  {"t":"Je convertis","p":"c","n":"Fiche, recto verso","f":"e2-2_fiche2_je_convertis.pdf","g":"E2.2"},
  {"t":"Des problèmes de conversion","p":"c","n":"Fiche, recto verso","f":"e2-2_fiche3_des_problemes_de_conversion.pdf","g":"E2.2"},
  {"t":"Corrigé des fiches","p":"c","n":"Pour l'enseignant","f":"e2-2_corrige.pdf","g":"E2.2"},
  {"t":"Cherchez l'intrus","p":"c","n":"Activité en équipe, guide et corrigé inclus","f":"e2-2_equipe_cherchez_l_intrus.pdf","g":"E2.2"}
 ],
 "pont-nombres-ronds":[
  {"t":"10 fois, 100 fois plus petit","p":"c","n":"Fiche, recto verso","f":"b2-3_fiche1_10_fois_100_fois_plus_petit.pdf","g":"B2.3"},
  {"t":"Estimer avant de calculer","p":"c","n":"Fiche, recto verso","f":"b2-3_fiche2_estimer_avant_de_calculer.pdf","g":"B2.3"},
  {"t":"Corrigé des fiches","p":"c","n":"Pour l'enseignant","f":"b2-3_corrige.pdf","g":"B2.3"},
  {"t":"Le rallye des virgules","p":"c","n":"Activité en équipe, guide et corrigé inclus","f":"b2-3_equipe_le_rallye_des_virgules.pdf","g":"B2.3"},
  {"t":"L’addition en grand","p":"c","n":"Fiche, recto verso","f":"b2-4_fiche1_l_addition_en_grand.pdf","g":"B2.4"},
  {"t":"La soustraction sans peur","p":"c","n":"Fiche, recto verso","f":"b2-4_fiche2_la_soustraction_sans_peur.pdf","g":"B2.4"},
  {"t":"Les décimaux s’additionnent","p":"c","n":"Fiche, recto verso","f":"b2-4_fiche3_les_decimaux_s_additionnent.pdf","g":"B2.4"},
  {"t":"Problèmes en plusieurs étapes","p":"c","n":"Fiche, recto verso","f":"b2-4_fiche4_problemes_en_plusieurs_etapes.pdf","g":"B2.4"},
  {"t":"Corrigé des fiches","p":"c","n":"Pour l'enseignant","f":"b2-4_corrige.pdf","g":"B2.4"},
  {"t":"Les chiffres perdus","p":"c","n":"Activité en équipe, guide et corrigé inclus","f":"b2-4_equipe_les_chiffres_perdus.pdf","g":"B2.4"}
 ],
 "pont-des-parties":[
  {"t":"Le rectangle magique","p":"c","n":"Fiche, recto verso","f":"b2-6_fiche1_le_rectangle_magique.pdf","g":"B2.6"},
  {"t":"Du rectangle à l’algorithme","p":"c","n":"Fiche, recto verso","f":"b2-6_fiche2_du_rectangle_a_l_algorithme.pdf","g":"B2.6"},
  {"t":"Multiplier dans la vraie vie","p":"c","n":"Fiche, recto verso","f":"b2-6_fiche3_multiplier_dans_la_vraie_vie.pdf","g":"B2.6"},
  {"t":"Corrigé des fiches","p":"c","n":"Pour l'enseignant","f":"b2-6_corrige.pdf","g":"B2.6"},
  {"t":"Les morceaux du rectangle","p":"c","n":"Activité en équipe, guide et corrigé inclus","f":"b2-6_equipe_les_morceaux_du_rectangle.pdf","g":"B2.6"},
  {"t":"La clinique des calculs","p":"c","n":"Activité en équipe, guide et corrigé inclus","f":"b2-6_equipe_la_clinique_des_calculs.pdf","g":"B2.6"}
 ],
 "chemins-multiplication":[
  {"t":"Les super-pouvoirs des opérations","p":"c","n":"Fiche, recto verso","f":"b2-1_fiche1_les_super_pouvoirs_des_operations.pdf","g":"B2.1"},
  {"t":"Décomposer pour multiplier","p":"c","n":"Fiche, recto verso","f":"b2-1_fiche2_decomposer_pour_multiplier.pdf","g":"B2.1"},
  {"t":"Opérations cousines","p":"c","n":"Fiche, recto verso","f":"b2-1_fiche3_operations_cousines.pdf","g":"B2.1"},
  {"t":"Corrigé des fiches","p":"c","n":"Pour l'enseignant","f":"b2-1_corrige.pdf","g":"B2.1"},
  {"t":"Toujours, parfois, jamais","p":"c","n":"Activité en équipe, guide et corrigé inclus","f":"b2-1_equipe_toujours_parfois_jamais.pdf","g":"B2.1"},
  {"t":"Le triangle des égaux","p":"c","n":"Activité en équipe, guide et corrigé inclus","f":"b2-1_equipe_le_triangle_des_egaux.pdf","g":"B2.1"},
  {"t":"Chacun son indice","p":"c","n":"Activité en équipe, guide et corrigé inclus","f":"b2-1_equipe_chacun_son_indice.pdf","g":"B2.1"},
  {"t":"La galerie du bon sens","p":"c","n":"Activité en équipe, guide et corrigé inclus","f":"b2-1_equipe_la_galerie_du_bon_sens.pdf","g":"B2.1"},
  {"t":"Le rectangle magique","p":"c","n":"Fiche, recto verso","f":"b2-6_fiche1_le_rectangle_magique.pdf","g":"B2.6"},
  {"t":"Du rectangle à l’algorithme","p":"c","n":"Fiche, recto verso","f":"b2-6_fiche2_du_rectangle_a_l_algorithme.pdf","g":"B2.6"},
  {"t":"Multiplier dans la vraie vie","p":"c","n":"Fiche, recto verso","f":"b2-6_fiche3_multiplier_dans_la_vraie_vie.pdf","g":"B2.6"},
  {"t":"Corrigé des fiches","p":"c","n":"Pour l'enseignant","f":"b2-6_corrige.pdf","g":"B2.6"},
  {"t":"Les morceaux du rectangle","p":"c","n":"Activité en équipe, guide et corrigé inclus","f":"b2-6_equipe_les_morceaux_du_rectangle.pdf","g":"B2.6"},
  {"t":"La clinique des calculs","p":"c","n":"Activité en équipe, guide et corrigé inclus","f":"b2-6_equipe_la_clinique_des_calculs.pdf","g":"B2.6"}
 ],
 "tuteur-multiplication":[
  {"t":"Le rectangle magique","p":"c","n":"Fiche, recto verso","f":"b2-6_fiche1_le_rectangle_magique.pdf","g":"B2.6"},
  {"t":"Du rectangle à l’algorithme","p":"c","n":"Fiche, recto verso","f":"b2-6_fiche2_du_rectangle_a_l_algorithme.pdf","g":"B2.6"},
  {"t":"Multiplier dans la vraie vie","p":"c","n":"Fiche, recto verso","f":"b2-6_fiche3_multiplier_dans_la_vraie_vie.pdf","g":"B2.6"},
  {"t":"Corrigé des fiches","p":"c","n":"Pour l'enseignant","f":"b2-6_corrige.pdf","g":"B2.6"},
  {"t":"Les morceaux du rectangle","p":"c","n":"Activité en équipe, guide et corrigé inclus","f":"b2-6_equipe_les_morceaux_du_rectangle.pdf","g":"B2.6"},
  {"t":"La clinique des calculs","p":"c","n":"Activité en équipe, guide et corrigé inclus","f":"b2-6_equipe_la_clinique_des_calculs.pdf","g":"B2.6"}
 ],
 "copies":[
  {"t":"Mes stratégies de faits","p":"c","n":"Fiche, recto verso","f":"b2-2_fiche1_mes_strategies_de_faits.pdf","g":"B2.2"},
  {"t":"Diviser grâce à la multiplication","p":"c","n":"Fiche, recto verso","f":"b2-2_fiche2_diviser_grace_a_la_multiplication.pdf","g":"B2.2"},
  {"t":"Corrigé des fiches","p":"c","n":"Pour l'enseignant","f":"b2-2_corrige.pdf","g":"B2.2"},
  {"t":"La souque à la corde","p":"c","n":"Activité en équipe, guide et corrigé inclus","f":"b2-2_equipe_la_souque_a_la_corde.pdf","g":"B2.2"},
  {"t":"Partager en groupes égaux","p":"c","n":"Fiche, recto verso","f":"b2-7_fiche1_partager_en_groupes_egaux.pdf","g":"B2.7"},
  {"t":"La méthode des groupes","p":"c","n":"Fiche, recto verso","f":"b2-7_fiche2_la_methode_des_groupes.pdf","g":"B2.7"},
  {"t":"Que faire avec le reste?","p":"c","n":"Fiche, recto verso","f":"b2-7_fiche3_que_faire_avec_le_reste.pdf","g":"B2.7"},
  {"t":"Défis de division","p":"c","n":"Fiche, recto verso","f":"b2-7_fiche4_defis_de_division.pdf","g":"B2.7"},
  {"t":"Corrigé des fiches","p":"c","n":"Pour l'enseignant","f":"b2-7_corrige.pdf","g":"B2.7"},
  {"t":"Le triangle des quotients","p":"c","n":"Activité en équipe, guide et corrigé inclus","f":"b2-7_equipe_le_triangle_des_quotients.pdf","g":"B2.7"},
  {"t":"Que faire du reste?","p":"c","n":"Activité en équipe, guide et corrigé inclus","f":"b2-7_equipe_que_faire_du_reste.pdf","g":"B2.7"}
 ],
 "grand-7":[
  {"t":"Partager en groupes égaux","p":"c","n":"Fiche, recto verso","f":"b2-7_fiche1_partager_en_groupes_egaux.pdf","g":"B2.7"},
  {"t":"La méthode des groupes","p":"c","n":"Fiche, recto verso","f":"b2-7_fiche2_la_methode_des_groupes.pdf","g":"B2.7"},
  {"t":"Que faire avec le reste?","p":"c","n":"Fiche, recto verso","f":"b2-7_fiche3_que_faire_avec_le_reste.pdf","g":"B2.7"},
  {"t":"Défis de division","p":"c","n":"Fiche, recto verso","f":"b2-7_fiche4_defis_de_division.pdf","g":"B2.7"},
  {"t":"Corrigé des fiches","p":"c","n":"Pour l'enseignant","f":"b2-7_corrige.pdf","g":"B2.7"},
  {"t":"Le triangle des quotients","p":"c","n":"Activité en équipe, guide et corrigé inclus","f":"b2-7_equipe_le_triangle_des_quotients.pdf","g":"B2.7"},
  {"t":"Que faire du reste?","p":"c","n":"Activité en équipe, guide et corrigé inclus","f":"b2-7_equipe_que_faire_du_reste.pdf","g":"B2.7"}
 ],
 "atelier-de-papier":[
  {"t":"Du rectangle au parallélogramme","p":"c","n":"Fiche, recto verso","f":"e2-5_fiche1_du_rectangle_au_parallelogramme.pdf","g":"E2.5"},
  {"t":"L’aire du triangle","p":"c","n":"Fiche, recto verso","f":"e2-5_fiche2_l_aire_du_triangle.pdf","g":"E2.5"},
  {"t":"Des problèmes d’aire","p":"c","n":"Fiche, recto verso","f":"e2-5_fiche3_des_problemes_d_aire.pdf","g":"E2.5"},
  {"t":"Corrigé des fiches","p":"c","n":"Pour l'enseignant","f":"e2-5_corrige.pdf","g":"E2.5"},
  {"t":"Couper, glisser, découvrir","p":"c","n":"Activité en équipe, guide et corrigé inclus","f":"e2-5_equipe_couper_glisser_decouvrir.pdf","g":"E2.5"}
 ],
 "studio":[
  {"t":"Mon robot se déplace","p":"c","n":"Fiche, recto verso","f":"c3-1_fiche1_mon_robot_se_deplace.pdf","g":"C3.1"},
  {"t":"Si… alors… sinon","p":"c","n":"Fiche, recto verso","f":"c3-1_fiche2_si_alors_sinon.pdf","g":"C3.1"},
  {"t":"Je code pour résoudre un problème","p":"c","n":"Fiche, recto verso","f":"c3-1_fiche3_je_code_pour_resoudre_un_probleme.pdf","g":"C3.1"},
  {"t":"Corrigé des fiches","p":"c","n":"Pour l'enseignant","f":"c3-1_corrige.pdf","g":"C3.1"},
  {"t":"Le robot orignal","p":"c","n":"Activité en équipe, guide et corrigé inclus","f":"c3-1_equipe_le_robot_orignal.pdf","g":"C3.1"},
  {"t":"Lis le code et prédis","p":"c","n":"Fiche, recto verso","f":"c3-2_fiche1_lis_le_code_et_predis.pdf","g":"C3.2"},
  {"t":"Modifie et observe","p":"c","n":"Fiche, recto verso","f":"c3-2_fiche2_modifie_et_observe.pdf","g":"C3.2"},
  {"t":"Corrigé des fiches","p":"c","n":"Pour l'enseignant","f":"c3-2_corrige.pdf","g":"C3.2"},
  {"t":"Le code modifié","p":"c","n":"Activité en équipe, guide et corrigé inclus","f":"c3-2_equipe_le_code_modifie.pdf","g":"C3.2"}
 ],
 "etabli":[
  {"t":"Le grand jeu des milliers","p":"c","n":"Fiche, recto verso","f":"b1-1_fiche1_le_grand_jeu_des_milliers.pdf","g":"B1.1"},
  {"t":"Mille façons de décomposer","p":"c","n":"Fiche, recto verso","f":"b1-1_fiche2_mille_facons_de_decomposer.pdf","g":"B1.1"},
  {"t":"Les nombres autour de nous","p":"c","n":"Fiche, recto verso","f":"b1-1_fiche3_les_nombres_autour_de_nous.pdf","g":"B1.1"},
  {"t":"Corrigé des fiches","p":"c","n":"Pour l'enseignant","f":"b1-1_corrige.pdf","g":"B1.1"},
  {"t":"Dos à dos","p":"c","n":"Activité en équipe, guide et corrigé inclus","f":"b1-1_equipe_dos_a_dos.pdf","g":"B1.1"},
  {"t":"Même part, autre nom","p":"c","n":"Fiche, recto verso","f":"b1-3_fiche1_meme_part_autre_nom.pdf","g":"B1.3"},
  {"t":"Plus d’un tout!","p":"c","n":"Fiche, recto verso","f":"b1-3_fiche2_plus_d_un_tout.pdf","g":"B1.3"},
  {"t":"Recettes et rubans","p":"c","n":"Fiche, recto verso","f":"b1-3_fiche3_recettes_et_rubans.pdf","g":"B1.3"},
  {"t":"Corrigé des fiches","p":"c","n":"Pour l'enseignant","f":"b1-3_corrige.pdf","g":"B1.3"},
  {"t":"Les jumelles","p":"c","n":"Activité en équipe, guide et corrigé inclus","f":"b1-3_equipe_les_jumelles.pdf","g":"B1.3"},
  {"t":"Le rectangle magique","p":"c","n":"Fiche, recto verso","f":"b2-6_fiche1_le_rectangle_magique.pdf","g":"B2.6"},
  {"t":"Du rectangle à l’algorithme","p":"c","n":"Fiche, recto verso","f":"b2-6_fiche2_du_rectangle_a_l_algorithme.pdf","g":"B2.6"},
  {"t":"Multiplier dans la vraie vie","p":"c","n":"Fiche, recto verso","f":"b2-6_fiche3_multiplier_dans_la_vraie_vie.pdf","g":"B2.6"},
  {"t":"Corrigé des fiches","p":"c","n":"Pour l'enseignant","f":"b2-6_corrige.pdf","g":"B2.6"},
  {"t":"Les morceaux du rectangle","p":"c","n":"Activité en équipe, guide et corrigé inclus","f":"b2-6_equipe_les_morceaux_du_rectangle.pdf","g":"B2.6"},
  {"t":"La clinique des calculs","p":"c","n":"Activité en équipe, guide et corrigé inclus","f":"b2-6_equipe_la_clinique_des_calculs.pdf","g":"B2.6"},
  {"t":"Partager en groupes égaux","p":"c","n":"Fiche, recto verso","f":"b2-7_fiche1_partager_en_groupes_egaux.pdf","g":"B2.7"},
  {"t":"La méthode des groupes","p":"c","n":"Fiche, recto verso","f":"b2-7_fiche2_la_methode_des_groupes.pdf","g":"B2.7"},
  {"t":"Que faire avec le reste?","p":"c","n":"Fiche, recto verso","f":"b2-7_fiche3_que_faire_avec_le_reste.pdf","g":"B2.7"},
  {"t":"Défis de division","p":"c","n":"Fiche, recto verso","f":"b2-7_fiche4_defis_de_division.pdf","g":"B2.7"},
  {"t":"Corrigé des fiches","p":"c","n":"Pour l'enseignant","f":"b2-7_corrige.pdf","g":"B2.7"},
  {"t":"Le triangle des quotients","p":"c","n":"Activité en équipe, guide et corrigé inclus","f":"b2-7_equipe_le_triangle_des_quotients.pdf","g":"B2.7"},
  {"t":"Que faire du reste?","p":"c","n":"Activité en équipe, guide et corrigé inclus","f":"b2-7_equipe_que_faire_du_reste.pdf","g":"B2.7"}
 ],
 "explorateur":[
  {"t":"Le grand jeu des milliers","p":"c","n":"Fiche, recto verso","f":"b1-1_fiche1_le_grand_jeu_des_milliers.pdf","g":"B1.1"},
  {"t":"Mille façons de décomposer","p":"c","n":"Fiche, recto verso","f":"b1-1_fiche2_mille_facons_de_decomposer.pdf","g":"B1.1"},
  {"t":"Les nombres autour de nous","p":"c","n":"Fiche, recto verso","f":"b1-1_fiche3_les_nombres_autour_de_nous.pdf","g":"B1.1"},
  {"t":"Corrigé des fiches","p":"c","n":"Pour l'enseignant","f":"b1-1_corrige.pdf","g":"B1.1"},
  {"t":"Dos à dos","p":"c","n":"Activité en équipe, guide et corrigé inclus","f":"b1-1_equipe_dos_a_dos.pdf","g":"B1.1"},
  {"t":"Les super-pouvoirs des opérations","p":"c","n":"Fiche, recto verso","f":"b2-1_fiche1_les_super_pouvoirs_des_operations.pdf","g":"B2.1"},
  {"t":"Décomposer pour multiplier","p":"c","n":"Fiche, recto verso","f":"b2-1_fiche2_decomposer_pour_multiplier.pdf","g":"B2.1"},
  {"t":"Opérations cousines","p":"c","n":"Fiche, recto verso","f":"b2-1_fiche3_operations_cousines.pdf","g":"B2.1"},
  {"t":"Corrigé des fiches","p":"c","n":"Pour l'enseignant","f":"b2-1_corrige.pdf","g":"B2.1"},
  {"t":"Toujours, parfois, jamais","p":"c","n":"Activité en équipe, guide et corrigé inclus","f":"b2-1_equipe_toujours_parfois_jamais.pdf","g":"B2.1"},
  {"t":"Le triangle des égaux","p":"c","n":"Activité en équipe, guide et corrigé inclus","f":"b2-1_equipe_le_triangle_des_egaux.pdf","g":"B2.1"},
  {"t":"Chacun son indice","p":"c","n":"Activité en équipe, guide et corrigé inclus","f":"b2-1_equipe_chacun_son_indice.pdf","g":"B2.1"},
  {"t":"La galerie du bon sens","p":"c","n":"Activité en équipe, guide et corrigé inclus","f":"b2-1_equipe_la_galerie_du_bon_sens.pdf","g":"B2.1"},
  {"t":"Le rectangle magique","p":"c","n":"Fiche, recto verso","f":"b2-6_fiche1_le_rectangle_magique.pdf","g":"B2.6"},
  {"t":"Du rectangle à l’algorithme","p":"c","n":"Fiche, recto verso","f":"b2-6_fiche2_du_rectangle_a_l_algorithme.pdf","g":"B2.6"},
  {"t":"Multiplier dans la vraie vie","p":"c","n":"Fiche, recto verso","f":"b2-6_fiche3_multiplier_dans_la_vraie_vie.pdf","g":"B2.6"},
  {"t":"Corrigé des fiches","p":"c","n":"Pour l'enseignant","f":"b2-6_corrige.pdf","g":"B2.6"},
  {"t":"Les morceaux du rectangle","p":"c","n":"Activité en équipe, guide et corrigé inclus","f":"b2-6_equipe_les_morceaux_du_rectangle.pdf","g":"B2.6"},
  {"t":"La clinique des calculs","p":"c","n":"Activité en équipe, guide et corrigé inclus","f":"b2-6_equipe_la_clinique_des_calculs.pdf","g":"B2.6"},
  {"t":"Partager en groupes égaux","p":"c","n":"Fiche, recto verso","f":"b2-7_fiche1_partager_en_groupes_egaux.pdf","g":"B2.7"},
  {"t":"La méthode des groupes","p":"c","n":"Fiche, recto verso","f":"b2-7_fiche2_la_methode_des_groupes.pdf","g":"B2.7"},
  {"t":"Que faire avec le reste?","p":"c","n":"Fiche, recto verso","f":"b2-7_fiche3_que_faire_avec_le_reste.pdf","g":"B2.7"},
  {"t":"Défis de division","p":"c","n":"Fiche, recto verso","f":"b2-7_fiche4_defis_de_division.pdf","g":"B2.7"},
  {"t":"Corrigé des fiches","p":"c","n":"Pour l'enseignant","f":"b2-7_corrige.pdf","g":"B2.7"},
  {"t":"Le triangle des quotients","p":"c","n":"Activité en équipe, guide et corrigé inclus","f":"b2-7_equipe_le_triangle_des_quotients.pdf","g":"B2.7"},
  {"t":"Que faire du reste?","p":"c","n":"Activité en équipe, guide et corrigé inclus","f":"b2-7_equipe_que_faire_du_reste.pdf","g":"B2.7"}
 ],
 "fusion":[
  {"t":"L’addition en grand","p":"c","n":"Fiche, recto verso","f":"b2-4_fiche1_l_addition_en_grand.pdf","g":"B2.4"},
  {"t":"La soustraction sans peur","p":"c","n":"Fiche, recto verso","f":"b2-4_fiche2_la_soustraction_sans_peur.pdf","g":"B2.4"},
  {"t":"Les décimaux s’additionnent","p":"c","n":"Fiche, recto verso","f":"b2-4_fiche3_les_decimaux_s_additionnent.pdf","g":"B2.4"},
  {"t":"Problèmes en plusieurs étapes","p":"c","n":"Fiche, recto verso","f":"b2-4_fiche4_problemes_en_plusieurs_etapes.pdf","g":"B2.4"},
  {"t":"Corrigé des fiches","p":"c","n":"Pour l'enseignant","f":"b2-4_corrige.pdf","g":"B2.4"},
  {"t":"Les chiffres perdus","p":"c","n":"Activité en équipe, guide et corrigé inclus","f":"b2-4_equipe_les_chiffres_perdus.pdf","g":"B2.4"}
 ]
};
var d = document, moi = d.currentScript, base = new URL(".", moi.src).href;
var bouts = location.pathname.replace(/index\.html$/, "").split("/").filter(Boolean);
var docs = DOCS[moi.getAttribute("data-outil") || bouts[bouts.length - 1] || ""];
if (!docs) { return; }
var PLEIN = ":is(#plein,#btnPleinEcran,#navPlein,#bFull,#fsBtn,#b-full,#btnPE,#b-plein,#pleinecran,#btn-pe,#bPlein,#btn-plein,#btn-plein-ecran,#btnFs,#btnPlein,#plein-ecran,.btn-ecran,.plein-ecran,.dc-plein,.bPlein,[data-a=plein]):not(#dc)";
var ICO = "<svg viewBox='0 0 24 24' width='22' height='22' fill='none' stroke='currentColor' stroke-width='2.2' stroke-linejoin='round' aria-hidden='true'><path d='M7 8V3h10v5M7 17H4V8h16v9h-3M7 14h10v7H7z'/></svg>";
var style = d.createElement("style");
style.textContent = ".dc-imprime{display:inline-flex;align-items:center;justify-content:center;gap:9px;box-sizing:border-box;flex:none;min-width:44px;min-height:44px;margin:0 0 0 8px;padding:8px 16px;background:#fff;color:#1D2B7D;border:2px solid #1D2B7D;border-radius:14px;font:800 17px/1.1 Nunito,'Trebuchet MS',sans-serif;white-space:nowrap;cursor:pointer;pointer-events:auto}.dc-imprime.court{padding:8px}.dc-imprime.court span{display:none}.dc-imprime svg{flex:none;width:22px;height:22px}.dc-imprime:active{background:#FFC51F}.dc-imprime:focus-visible{outline:4px solid #FFC51F;outline-offset:2px}.dc-imprime.coin{position:fixed;left:12px;bottom:12px;margin:0;z-index:2147482000}:fullscreen .dc-imprime{display:none}@media print{.dc-imprime,#dc-imprimer{display:none!important}}";
d.head.appendChild(style);

/* La fenêtre, isolée des styles et des touches de l'outil */
function el(n, c, t) { var e = d.createElement(n); if (c) { e.className = c; } if (t) { e.textContent = t; } return e; }
var hote = el("div"); hote.id = "dc-imprimer"; var o = hote.attachShadow({ mode: "open" }), css = el("style");
css.textContent = ":host{all:initial}*{box-sizing:border-box}dialog{width:min(600px,calc(100vw - 24px));max-height:86vh;overflow:auto;border:0;border-radius:18px;padding:20px 24px 24px;color:#1D2B7D;background:#fff;font:500 17px/1.4 Nunito,'Trebuchet MS',sans-serif}dialog::backdrop{background:rgba(20,26,70,.55)}.h{display:flex;justify-content:space-between;align-items:center;gap:12px}h2{font:800 25px/1.2 Nunito,'Trebuchet MS',sans-serif;margin:0}h3{font:800 18px/1.3 Nunito,'Trebuchet MS',sans-serif;margin:20px 0 6px}button{min-width:44px;min-height:44px;border:0;border-radius:12px;background:#E9EDFA;color:#1D2B7D;font:800 16px Nunito,'Trebuchet MS',sans-serif;padding:0 16px;cursor:pointer}ul{list-style:none;margin:0;padding:0}li{border-top:1px solid #CBD0E6}a{display:block;padding:10px 6px;color:#1D2B7D;text-decoration:none;font-weight:800}a:hover,summary:hover{background:#FFF3C9}small{display:block;font-weight:500;font-size:15px;color:#454F7C}details{border-top:1px solid #CBD0E6}details ul{padding-left:16px}summary{padding:12px 6px;font-weight:800;cursor:pointer}summary small{display:inline;margin-left:8px}:focus-visible{outline:3px solid #FFC51F;outline-offset:2px}p{margin:18px 0 0;font-size:15px;color:#454F7C}";
var f = el("dialog"), tete = el("div", "h"), fin = el("button", "", "Fermer"), titre = el("h2", "", "À imprimer");
fin.type = "button"; titre.id = "t"; f.setAttribute("aria-labelledby", "t"); tete.append(titre, fin); f.append(tete);
function liste(l) {
  var u = el("ul");
  l.forEach(function (x) { var li = el("li"), a = el("a", "", x.t); a.href = base + "pdf/" + x.f; a.target = "_blank"; a.rel = "noopener"; a.append(el("small", "", x.n)); li.append(a); u.append(li); });
  return u;
}
[["e", "Pour les élèves"], ["p", "Pour l'enseignant"]].forEach(function (g) {
  var l = docs.filter(function (x) { return x.p === g[0]; });
  if (l.length) { f.append(el("h3", "", g[1]), liste(l)); }
});
var par = docs.filter(function (x) { return x.p === "c"; }), codes = [];
par.forEach(function (x) { if (codes.indexOf(x.g) < 0) { codes.push(x.g); } });
if (codes.length) { f.append(el("h3", "", "Fiches de 5e année, par contenu")); }
codes.forEach(function (c) {
  var dt = el("details"), s = el("summary", "", CONTENUS[c]); s.append(el("small", "", c)); if (codes.length === 1) { dt.open = true; }
  dt.append(s, liste(par.filter(function (x) { return x.g === c; }))); f.append(dt);
});
f.append(el("p", "", "Chaque document s'ouvre dans un nouvel onglet. Imprimer à 100 %."));
fin.onclick = function () { f.close(); };
f.addEventListener("click", function (e) { if (e.target === f) { f.close(); } });
["keydown", "keyup", "keypress"].forEach(function (t) { hote.addEventListener(t, function (e) { e.stopPropagation(); }); });
o.append(css, f);

/* Le bouton : le même air que Plein écran, juste après lui. Sans Plein écran, il va en bas à gauche. */
function fabriquer(court) {
  var b = el("button", "dc-imprime" + (court ? " court" : "")); b.type = "button"; b.innerHTML = ICO + "<span>À imprimer</span>";
  b.title = "À imprimer"; b.setAttribute("aria-label", "À imprimer"); b.setAttribute("aria-haspopup", "dialog");
  b.addEventListener("click", function (e) { e.stopPropagation(); if (!f.open) { f.showModal(); } });
  return b;
}
function poser(dernier) {
  var l = [].filter.call(d.querySelectorAll(PLEIN), function (p) { return p.offsetParent !== null || getComputedStyle(p).position === "fixed"; });
  l.forEach(function (p) {
    var n = p.nextElementSibling; if (n && n.classList.contains("dc-imprime")) { return; }
    var st = getComputedStyle(p), b, parent = p.parentElement;
    if (st.position === "fixed") { return; }
    b = fabriquer(p.offsetWidth < 90); p.after(b);
    if (st.position === "absolute") { /* bouton placé à la main : on se met à gauche de sa rangée */
      var gauche = p.offsetLeft;
      [].forEach.call(parent.querySelectorAll("button"), function (v) { if (v !== b && v.offsetParent === p.offsetParent && Math.abs(v.offsetTop - p.offsetTop) < 12) { gauche = Math.min(gauche, v.offsetLeft); } });
      b.style.cssText = "position:absolute;margin:0;z-index:" + st.zIndex + ";top:" + p.offsetTop + "px;height:" + p.offsetHeight + "px;left:" + (gauche - b.offsetWidth - 12) + "px"; return;
    }
    if (/flex/.test(getComputedStyle(parent).display) && st.alignSelf !== "auto") { b.style.alignSelf = st.alignSelf; }
    if (parseFloat(st.marginTop)) { b.style.marginTop = st.marginTop; }
    if (st.position === "relative") { b.style.position = "relative"; b.style.zIndex = st.zIndex; b.style.top = st.top; }
    /* Pas de place dans la rangée : l'icône seule */
    if (b.getBoundingClientRect().top >= p.getBoundingClientRect().bottom - 4) { b.classList.add("court"); }
  });
  if (d.querySelector(".dc-imprime:not(.coin)")) { var c = d.querySelector(".dc-imprime.coin"); if (c) { c.remove(); } }
  else if (dernier && !d.querySelector(".dc-imprime")) { var k = fabriquer(false); k.classList.add("coin"); d.body.appendChild(k); }
}
function depart() {
  d.body.appendChild(hote); poser();
  var prevu = false;
  new MutationObserver(function () { if (!prevu) { prevu = true; setTimeout(function () { prevu = false; poser(); }, 120); } }).observe(d.body, { childList: true, subtree: true });
  setTimeout(function () { poser(true); }, 2500);
}
if (d.readyState === "complete") { depart(); } else { window.addEventListener("load", depart); }
})();
