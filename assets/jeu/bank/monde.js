// assets/jeu/bank/monde.js
// Observatoire du Monde: living things, the body, matter, space and time (cycle 2, « Questionner le monde »).
// Rows [level, prompt, answer, ...wrong answers]. Every fact is checked; no wrong answer may also be defensible.
import { bank } from './tools.js';

const VIVANT = [
    [1, 'Le petit de la vache est…', 'le veau', "l'agneau", 'le poulain', 'le porcelet'], [1, 'Le petit du cheval est…', 'le poulain', 'le veau', "l'agneau", 'le poussin'],
    [1, 'Le petit de la brebis est…', "l'agneau", 'le veau', 'le chevreau', 'le chaton'], [1, 'Le petit de la poule est…', 'le poussin', 'le caneton', 'le chaton', 'le lapereau'],
    [1, "Qu'est-ce qui est vivant ?", 'un arbre', 'une pierre', 'un nuage', 'une voiture'], [1, "Qu'est-ce qui n'est pas vivant ?", 'un caillou', 'un champignon', 'une fleur', 'une fourmi'],
    [1, "Pour pousser, une plante a besoin d'eau et de…", 'lumière', 'chocolat', 'musique', 'plastique'], [1, "La vache mange de l'herbe. Elle est…", 'herbivore', 'carnivore', 'omnivore'],
    [1, 'Le lion mange de la viande. Il est…', 'carnivore', 'herbivore', 'omnivore'], [1, 'Quel animal pond des œufs ?', 'la poule', 'la vache', 'le chien', 'le cheval'],
    [1, "La partie d'une plante qui est sous la terre, c'est…", 'la racine', 'la fleur', 'la feuille', 'le fruit'], [1, 'La chenille devient…', 'un papillon', 'un escargot', 'une araignée', 'un ver de terre'],
    [2, "L'ours mange des fruits, des poissons et du miel. Il est…", 'omnivore', 'herbivore', 'carnivore'], [2, 'Le lapin est…', 'herbivore', 'carnivore', 'omnivore'], [2, 'Le loup est…', 'carnivore', 'herbivore', 'insecte'],
    [2, 'Le dauphin est un…', 'mammifère', 'poisson', 'reptile', 'oiseau'], [2, 'La baleine allaite son petit : c\'est un…', 'mammifère', 'poisson', 'reptile', 'oiseau'], [2, 'La chauve-souris allaite son petit : c\'est un…', 'mammifère', 'oiseau', 'insecte', 'reptile'],
    [2, 'Le serpent est un…', 'reptile', 'insecte', 'poisson', 'mammifère'], [3, 'La grenouille est un…', 'amphibien', 'poisson', 'mammifère', 'insecte'], [2, 'Le manchot a des plumes : c\'est un…', 'oiseau', 'poisson', 'mammifère', 'reptile'],
    [2, 'Combien de pattes a un insecte ?', '6', '4', '8', '10'], [2, 'Combien de pattes a une araignée ?', '8', '6', '4', '10'], [2, 'Le têtard devient…', 'une grenouille', 'un poisson', 'un serpent', 'une tortue'],
    [2, 'La fourmi a 6 pattes : c\'est un…', 'insecte', 'reptile', 'mammifère', 'oiseau'],
    [3, 'Herbe → lapin → … Qui mange le lapin ?', 'le renard', 'la vache', "l'escargot", 'la chèvre'], [3, 'Blé → souris → … Qui mange la souris ?', 'la chouette', 'le mouton', 'le papillon', 'le cheval'],
    [3, 'Une chaîne alimentaire commence souvent par…', 'une plante', 'un lion', 'un aigle', 'un requin'], [3, 'Quand une graine germe, on voit sortir en premier…', 'la racine', 'le fruit', 'la fleur', 'le tronc'],
    [3, 'Le fruit se forme à partir de…', 'la fleur', 'la racine', "l'écorce", 'la feuille'], [3, "Qui transporte le pollen d'une fleur à l'autre ?", "l'abeille", 'le ver de terre', 'le poisson', 'la taupe'],
    [3, "La marmotte dort tout l'hiver : elle…", 'hiberne', 'migre', 'mue', 'pond'], [3, "L'hirondelle part vers le sud en automne : elle…", 'migre', 'hiberne', 'mue', 'germe'],
    [3, 'La poule couve ses œufs pour les garder…', 'au chaud', 'au frais', 'au sec', 'propres'], [3, 'Pour germer, une graine a surtout besoin…', "d'eau", 'de sel', 'de sucre', 'de lait'],
    [3, 'Un animal qui pond des œufs est…', 'ovipare', 'vivipare', 'omnivore', 'herbivore'], [3, 'Dans une pomme, les pépins sont…', 'des graines', 'des racines', 'des feuilles', 'des œufs'],
];

const CORPS = [
    [1, 'On voit avec…', 'les yeux', 'le nez', 'les oreilles', 'la langue'], [1, 'On entend avec…', 'les oreilles', 'les yeux', 'le nez', 'la langue'], [1, 'On sent les odeurs avec…', 'le nez', 'les yeux', 'les oreilles', 'les cheveux'],
    [1, 'On goûte avec…', 'la langue', 'les yeux', 'les oreilles', 'les mains'], [1, 'Combien de sens avons-nous ?', '5', '3', '4', '10'], [1, 'Avant de manger, on se lave…', 'les mains', 'les pieds', 'les cheveux', 'le dos'],
    [1, "La boisson qu'il faut boire chaque jour, c'est…", "l'eau", 'le soda', 'le sirop', 'le café'], [1, "Pour être en forme, un enfant dort chaque nuit environ…", '10 heures', '2 heures', '5 heures', '20 heures'],
    [1, 'La main est au bout…', 'du bras', 'de la jambe', 'du cou', 'du dos'], [1, 'Le pied est au bout…', 'de la jambe', 'du bras', 'du cou', 'du ventre'], [1, 'Quel aliment est un fruit ?', 'la fraise', 'le pain', 'le fromage', 'le poisson'],
    [2, 'Le bras se plie au niveau du…', 'coude', 'genou', 'cou', 'talon'], [2, 'La jambe se plie au niveau du…', 'genou', 'coude', 'poignet', 'cou'], [2, 'La main se plie au niveau du…', 'poignet', 'genou', 'coude', 'talon'],
    [2, 'Les dents de devant, qui coupent, sont les…', 'incisives', 'canines', 'molaires'], [2, 'Les dents pointues, qui déchirent, sont les…', 'canines', 'incisives', 'molaires'], [2, 'Les grosses dents du fond, qui écrasent, sont les…', 'molaires', 'canines', 'incisives'],
    [2, 'Les dents qui tombent vers 6 ans sont les dents…', 'de lait', 'de sagesse', 'de loup', 'de requin'], [2, 'Les os du crâne protègent…', 'le cerveau', 'le cœur', "l'estomac", 'le genou'], [2, 'Les côtes protègent le cœur et…', 'les poumons', 'le cerveau', 'les genoux', 'les pieds'],
    [2, 'Pour appeler les pompiers, on fait le…', '18', '15', '17', '12'], [2, 'Pour appeler le SAMU, on fait le…', '15', '18', '17', '12'], [2, "Tous les os du corps forment…", 'le squelette', 'le muscle', 'le sang', 'la peau'],
    [3, 'Le cœur sert à…', 'pomper le sang', 'digérer', 'respirer', 'réfléchir'], [3, 'Les poumons servent à…', 'respirer', 'digérer', 'réfléchir', 'entendre'], [3, "L'estomac sert à…", 'digérer', 'respirer', 'réfléchir', 'courir'],
    [3, 'Le cerveau sert à…', 'réfléchir', 'digérer', 'pomper le sang', 'mâcher'], [3, 'Ce qui fait bouger les os, ce sont…', 'les muscles', 'les cheveux', 'les dents', 'les ongles'], [3, 'Quand on court, le cœur bat…', 'plus vite', 'moins vite', 'pareil'],
    [3, "L'endroit où deux os se rejoignent est une…", 'articulation', 'veine', 'dent', 'cicatrice'], [3, 'Combien de dents de lait a un enfant ?', '20', '32', '10', '50'], [3, 'Le squelette compte environ…', '200 os', '20 os', '2 000 os'],
    [3, 'Quand on plie le bras, le biceps…', 'se contracte', "s'allonge", 'disparaît', 'se casse'], [3, 'Le numéro des urgences dans toute l\'Europe est le…', '112', '100', '120', '200'], [3, 'La viande, le poisson et les œufs apportent des…', 'protéines', 'vapeurs', 'cailloux', 'microbes'],
    [3, "Quand on inspire, l'air entre dans…", 'les poumons', "l'estomac", 'le cerveau', 'les os'],
];

const MATIERE = [
    [1, "La glace, c'est de l'eau…", 'solide', 'liquide', 'gazeuse'], [1, "La pluie, c'est de l'eau…", 'liquide', 'solide', 'gazeuse'], [1, "La neige, c'est de l'eau…", 'solide', 'liquide', 'gazeuse'], [1, 'Le lait est…', 'liquide', 'solide', 'gazeux'],
    [1, 'Au congélateur, l\'eau devient…', 'de la glace', 'du sable', 'de la vapeur', 'du sel'], [1, 'Quel objet un aimant attire-t-il ?', 'un clou en fer', 'une gomme', 'une feuille', 'un bouchon'], [1, "Quel objet flotte sur l'eau ?", 'un bouchon', 'une pierre', 'une clé', 'une pièce'],
    [1, "Quel objet coule dans l'eau ?", 'une pierre', 'un bouchon', 'une plume', 'une branche'], [1, 'Le thermomètre mesure…', 'la température', 'la longueur', 'la masse', "l'heure"], [1, 'Un glaçon au soleil…', 'fond', 'gèle', 'grandit', 'durcit'],
    [1, 'Il ne faut jamais mettre les doigts dans…', 'une prise', 'un gant', 'une poche', 'une trousse'],
    [2, "L'eau gèle à…", '0 °C', '10 °C', '50 °C', '100 °C'], [2, "L'eau bout à…", '100 °C', '0 °C', '20 °C', '50 °C'], [2, "La glace qui devient liquide, c'est la…", 'fusion', 'évaporation', 'solidification'],
    [2, "L'eau qui gèle, c'est la…", 'solidification', 'fusion', 'évaporation'], [2, "La flaque disparaît au soleil : c'est l'…", 'évaporation', 'aimantation', 'inondation', 'éruption'],
    [2, 'La balance mesure…', 'la masse', 'la longueur', 'la température', 'la durée'], [2, "L'ampoule s'allume quand le circuit est…", 'fermé', 'ouvert', 'coupé'], [2, "Pour allumer une petite ampoule, il faut des fils et une…", 'pile', 'pierre', 'gomme', 'ficelle'],
    [2, 'Les nuages sont faits de…', "gouttes d'eau", 'coton', 'fumée', 'poussière'], [2, 'La buée sur la vitre, c\'est…', "de l'eau", 'du sable', 'du sel', "de l'huile"], [2, 'Le thermomètre passe de 12 °C à 5 °C : il fait…', 'plus froid', 'plus chaud', 'pareil'],
    [2, 'Pour couper le courant, on appuie sur un…', 'interrupteur', 'aimant', 'thermomètre', 'tournevis'],
    [3, "La vapeur d'eau, c'est de l'eau à l'état…", 'gazeux', 'liquide', 'solide'], [3, "La vapeur d'eau qui redevient liquide, c'est la…", 'condensation', 'fusion', 'évaporation', 'solidification'], [3, 'Quel objet laisse passer le courant ?', 'une clé en métal', 'une gomme', 'un bouchon', 'un bâton'],
    [3, 'Quel matériau ne laisse pas passer le courant ?', 'le plastique', 'le cuivre', 'le fer', "l'aluminium"], [3, "On mélange du sucre et de l'eau. Le sucre…", 'se dissout', 'flotte', "s'évapore", 'gèle'], [3, "On verse de l'huile dans l'eau. L'huile…", 'flotte', 'coule', 'se dissout', 'gèle'],
    [3, "L'eau de la mer s'évapore, monte et forme…", 'des nuages', 'des volcans', 'des vagues', 'du sable'], [3, "L'énergie du vent est l'énergie…", 'éolienne', 'solaire', 'musculaire'], [3, "L'énergie du soleil est l'énergie…", 'solaire', 'éolienne', 'musculaire'],
    [3, 'Un matériau qui laisse passer le courant est un…', 'conducteur', 'isolant', 'gaz', 'thermomètre'], [3, 'Un matériau qui bloque le courant est un…', 'isolant', 'conducteur', 'métal', 'gaz'], [3, "L'air est…", 'un gaz', 'un liquide', 'un solide'],
];

const ESPACE = [
    [1, 'La capitale de la France est…', 'Paris', 'Lyon', 'Marseille', 'Lille'], [1, 'La planète où nous vivons est…', 'la Terre', 'Mars', 'la Lune', 'Jupiter'], [1, 'La Terre a la forme d\'une…', 'boule', 'assiette', 'boîte', 'étoile'],
    [1, 'Un plan montre un lieu vu…', 'de dessus', 'de dos', 'de côté', 'de dessous'], [1, 'Sur une carte, le bleu montre souvent…', "l'eau", 'les forêts', 'les villes', 'les routes'], [1, "Les points cardinaux sont le nord, le sud, l'est et…", "l'ouest", 'le centre', 'la gauche', 'le haut'],
    [1, 'Le jour, la Terre est éclairée par…', 'le Soleil', 'la Lune', 'Mars', 'les nuages'], [1, 'Au bord de la mer, on trouve souvent…', 'une plage', 'un glacier', 'un sommet', 'un désert'], [1, "Une grande étendue d'eau salée est…", 'une mer', 'une rivière', 'une mare', 'un ruisseau'],
    [1, "Une terre entourée d'eau de tous les côtés est…", 'une île', 'une montagne', 'une vallée', 'un lac'], [1, 'Pour représenter la Terre en boule, on utilise un…', 'globe', 'plan', 'cahier', 'compas'],
    [2, 'Le Soleil se lève…', "à l'est", "à l'ouest", 'au nord', 'au sud'], [2, 'Le Soleil se couche…', "à l'ouest", "à l'est", 'au nord', 'au sud'], [2, 'Sur une carte, le nord est le plus souvent…', 'en haut', 'en bas', 'à gauche', 'à droite'],
    [2, 'La France est en…', 'Europe', 'Asie', 'Afrique', 'Amérique'], [2, "L'Égypte est en…", 'Afrique', 'Europe', 'Océanie', 'Amérique'], [2, 'La Chine est en…', 'Asie', 'Afrique', 'Europe', 'Amérique'], [2, 'Le Brésil est en…', 'Amérique', 'Afrique', 'Asie', 'Europe'],
    [2, "Le plus grand océan est l'océan…", 'Pacifique', 'Atlantique', 'Indien', 'Arctique'], [2, "L'océan à l'ouest de la France est l'océan…", 'Atlantique', 'Pacifique', 'Indien', 'Arctique'], [2, 'La mer au sud de la France est la mer…', 'Méditerranée', 'du Nord', 'Rouge', 'Noire'],
    [2, 'Le fleuve qui traverse Paris est…', 'la Seine', 'la Loire', 'le Rhône', 'la Garonne'], [2, 'Où fait-il le plus froid ?', 'au pôle Sud', "à l'équateur", 'au Sahara', 'à Paris'], [2, 'La Lune tourne autour…', 'de la Terre', 'de Mars', 'de Jupiter', 'de Vénus'], [2, 'La Terre tourne autour…', 'du Soleil', 'de la Lune', 'de Mars', 'de Jupiter'],
    [3, 'Quel pays touche la France ?', "l'Espagne", 'le Portugal', 'la Grèce', 'le Japon'], [3, 'Lequel de ces pays est voisin de la France ?', "l'Italie", 'la Suède', 'la Pologne', "l'Égypte"], [3, 'Lequel de ces pays a une frontière avec la France ?', "l'Allemagne", "l'Irlande", 'la Norvège', 'la Chine'],
    [3, 'Quel fleuve passe à Lyon ?', 'le Rhône', 'la Seine', 'la Loire', 'la Garonne'], [3, 'Quel fleuve passe à Bordeaux ?', 'la Garonne', 'le Rhône', 'la Seine', 'le Rhin'], [3, 'Quelles montagnes séparent la France et l\'Espagne ?', 'les Pyrénées', 'les Alpes', 'le Jura', 'les Vosges'],
    [3, 'Le plus haut sommet des Alpes est…', 'le mont Blanc', "l'Everest", 'le Vésuve', 'le mont Ventoux'], [3, "La capitale de l'Espagne est…", 'Madrid', 'Barcelone', 'Rome', 'Lisbonne'], [3, "La capitale de l'Italie est…", 'Rome', 'Madrid', 'Venise', 'Athènes'], [3, "La capitale de l'Allemagne est…", 'Berlin', 'Munich', 'Vienne', 'Londres'],
    [3, 'La Terre fait un tour sur elle-même en…', '1 jour', '1 an', '1 mois', '1 heure'], [3, 'La Terre fait le tour du Soleil en…', '1 an', '1 jour', '1 mois', '1 semaine'], [3, 'Combien de planètes tournent autour du Soleil ?', '8', '3', '5', '20'],
    [3, 'La plus grosse planète est…', 'Jupiter', 'la Terre', 'Mars', 'Vénus'], [3, 'La planète la plus proche du Soleil est…', 'Mercure', 'Jupiter', 'Mars', 'Neptune'], [3, "La ligne qui partage la Terre en deux moitiés, nord et sud, est…", "l'équateur", 'le pôle', "l'horizon", 'la frontière'],
];

const TEMPS = [
    [1, 'Combien y a-t-il de jours dans une semaine ?', '7', '5', '10', '12'], [1, 'Combien y a-t-il de mois dans une année ?', '12', '10', '7', '24'], [1, "Combien y a-t-il d'heures dans une journée entière ?", '24', '12', '60', '10'],
    [1, "Quelle saison vient après l'hiver ?", 'le printemps', "l'été", "l'automne"], [1, "Quelle saison vient après l'été ?", "l'automne", "l'hiver", 'le printemps'], [1, "Quelle saison vient avant l'été ?", 'le printemps', "l'automne", "l'hiver"],
    [1, "Le premier mois de l'année est…", 'janvier', 'septembre', 'décembre', 'mars'], [1, "Le dernier mois de l'année est…", 'décembre', 'janvier', 'juin', 'novembre'], [1, 'Quel mois vient après mars ?', 'avril', 'mai', 'février', 'juin'], [1, 'Quel mois vient avant août ?', 'juillet', 'septembre', 'juin', 'mai'],
    [1, 'Quel jour vient après mercredi ?', 'jeudi', 'mardi', 'vendredi', 'lundi'], [1, "En France, les feuilles tombent surtout en…", 'automne', 'été', 'juin', 'mai'],
    [2, "Un siècle, c'est…", '100 ans', '10 ans', '50 ans', '1 000 ans'], [2, "Un millénaire, c'est…", '1 000 ans', '100 ans', '10 ans', '500 ans'], [2, "Une année compte le plus souvent…", '365 jours', '300 jours', '100 jours', '500 jours'],
    [2, 'Le père de ma mère est mon…', 'grand-père', 'oncle', 'cousin', 'frère'], [2, 'La sœur de mon père est ma…', 'tante', 'cousine', 'nièce', 'grand-mère'], [2, "Avant l'électricité, on s'éclairait avec…", 'des bougies', 'des ampoules', 'des néons', 'des écrans'],
    [2, 'Il y a 300 ans, on voyageait…', 'à cheval', 'en avion', 'en métro', 'en train'], [2, "Il y a 100 ans, il n'y avait pas…", "d'Internet", 'de livres', "d'écoles", 'de trains'], [2, "Pour écrire, quel objet est le plus ancien ?", "la plume d'oie", 'le stylo bille', 'le clavier', 'la tablette'],
    [2, 'La fête nationale en France est le…', '14 juillet', '1er janvier', '25 décembre', '1er mai'], [2, 'Le mois le plus court est…', 'février', 'janvier', 'juin', 'novembre'], [2, "Pour montrer l'ordre des événements, on trace une…", 'frise', 'carte', 'recette', 'addition'],
    [3, 'À la Préhistoire, des hommes peignaient sur les murs des…', 'grottes', 'châteaux', 'écoles', 'gares'], [3, 'Les hommes de la Préhistoire taillaient des outils en…', 'pierre', 'plastique', 'papier', 'carton'], [3, 'Les chevaliers et les châteaux forts, c\'est…', 'le Moyen Âge', 'la Préhistoire', "l'Antiquité", "aujourd'hui"],
    [3, "Les pyramides d'Égypte datent de…", "l'Antiquité", 'la Préhistoire', 'la Révolution', 'le Moyen Âge'], [3, 'Vercingétorix était un chef…', 'gaulois', 'romain', 'viking', 'égyptien'], [3, 'Jules César était un chef…', 'romain', 'gaulois', 'viking', 'égyptien'],
    [3, 'Le grand château de Louis XIV, près de Paris, est à…', 'Versailles', 'Chambord', 'Carcassonne', 'Chenonceau'], [3, 'La Révolution française commence en…', '1789', '1492', '1914', '1515'], [3, "Christophe Colomb arrive en Amérique en…", '1492', '1789', '1914', '1969'],
    [3, 'La Première Guerre mondiale commence en…', '1914', '1789', '1939', '1492'], [3, 'En 1969, des hommes marchent pour la première fois sur…', 'la Lune', 'Mars', "l'Everest", 'le pôle Nord'], [3, 'Louis Pasteur est célèbre pour son vaccin contre…', 'la rage', 'la peur', 'le rhume', 'la faim'],
    [3, 'Marie Curie était une grande…', 'scientifique', 'reine', 'chanteuse', 'navigatrice'], [3, 'Napoléon Ier était un…', 'empereur', 'pharaon', 'pirate', 'peintre'],
];

export const skills = [
    { id: 'mon.vivant', name: 'Le vivant', levels: 3, gen: bank(VIVANT) },
    { id: 'mon.corps', name: 'Le corps et la santé', levels: 3, gen: bank(CORPS) },
    { id: 'mon.matiere', name: 'La matière et l’électricité', levels: 3, gen: bank(MATIERE) },
    { id: 'mon.espace', name: 'La Terre et la France', levels: 3, gen: bank(ESPACE) },
    { id: 'mon.temps', name: 'Le temps et l’histoire', levels: 3, gen: bank(TEMPS) },
];
