// assets/jeu/bank/mots.js
// Marais des Mots: grammar and vocabulary, from small hand-written banks (correct French only).
import { pick, int, shuffle, make, bank, worded } from './tools.js';

// ---- Grammaire ----

// [level, sentence with the asked word in capitals, word, nature]
const NATURE = [
    [1, 'Le chat DORT sur le lit.', 'verbe'], [1, 'Le CHAT dort sur le lit.', 'nom'], [1, 'Léa MANGE une pomme.', 'verbe'],
    [1, 'Léa mange une POMME.', 'nom'], [1, 'Les oiseaux CHANTENT.', 'verbe'], [1, 'Mon FRÈRE joue au ballon.', 'nom'],
    [1, 'Nous REGARDONS un film.', 'verbe'], [1, 'La MAÎTRESSE écrit au tableau.', 'nom'], [1, 'Le chien COURT dans le jardin.', 'verbe'],
    [1, 'Papa prépare le REPAS.', 'nom'],
    [2, 'Le PETIT chat dort.', 'adjectif'], [2, 'LE chat dort.', 'déterminant'], [2, 'Elle porte une robe ROUGE.', 'adjectif'],
    [2, 'MES amis arrivent.', 'déterminant'], [2, 'Tu as un GRAND vélo.', 'adjectif'], [2, 'UNE fille saute à la corde.', 'déterminant'],
    [2, 'La soupe est CHAUDE.', 'adjectif'], [2, 'Je range CES livres.', 'déterminant'], [2, 'Un vent FROID souffle.', 'adjectif'],
    [2, 'Il prend SON cartable.', 'déterminant'],
    [3, 'ELLE chante très bien.', 'pronom'], [3, 'NOUS partons en vacances.', 'pronom'], [3, 'Demain, ILS iront au parc.', 'pronom'],
    [3, 'Le vieux chêne PERD ses feuilles.', 'verbe'], [3, 'La PEUR le fait trembler.', 'nom'], [3, 'Cette histoire est DRÔLE.', 'adjectif'],
    [1, 'La voiture ROULE vite.', 'verbe'], [1, 'Les FLEURS sentent bon.', 'nom'], [1, 'Tu OUVRES la porte.', 'verbe'], [1, 'Le vent pousse les NUAGES.', 'nom'],
    [2, 'Une FINE pluie tombe.', 'adjectif'], [2, 'NOTRE maison est grande.', 'déterminant'], [2, 'Elle a les yeux VERTS.', 'adjectif'], [2, 'CETTE histoire fait peur.', 'déterminant'],
    [3, 'VOUS avez gagné.', 'pronom'], [3, 'Le RIRE de Zoé est joyeux.', 'nom'], [3, 'Papa RIT très fort.', 'verbe'], [3, 'Les PETITES souris se cachent.', 'adjectif'],
    [4, 'La tortue avance LENTEMENT.', 'adverbe'], [4, 'Zoé chante BIEN.', 'adverbe'], [4, 'Mon frère est TRÈS grand.', 'adverbe'], [4, 'Je mange BEAUCOUP.', 'adverbe'],
    [4, 'Tu parles DOUCEMENT.', 'adverbe'], [4, 'Nous partirons DEMAIN.', 'adverbe'], [4, 'Ils arrivent TOUJOURS en retard.', 'adverbe'], [4, 'Le cheval court VITE.', 'adverbe'],
    [4, 'Nous habitons à LYON.', 'nom propre'], [4, "Mon chien s'appelle REX.", 'nom propre'], [4, 'La SEINE traverse Paris.', 'nom propre'], [4, 'HUGO joue dehors.', 'nom propre'],
    [4, "L'ITALIE est un beau pays.", 'nom propre'], [4, 'La LENTE tortue avance.', 'adjectif'], [4, 'Le lion RUGIT.', 'verbe'], [4, 'Elle porte un manteau LONG.', 'adjectif'],
    [3, 'TU ranges ta chambre.', 'pronom'], [3, 'Il aime la DANSE.', 'nom'], [3, 'Elle DANSE avec moi.', 'verbe'],
];
function gramNature(level, rng) {
    const [, sentence, answer] = pick(rng, NATURE.filter(i => i[0] === level));
    const word = sentence.match(/[A-ZÀ-Ý]{2,}/)[0];
    const natures = level === 1 ? ['nom', 'verbe', 'adjectif'] : level === 2 ? ['nom', 'verbe', 'adjectif', 'déterminant'] : level === 3 ? ['nom', 'verbe', 'adjectif', 'pronom'] : ['nom propre', 'verbe', 'adjectif', 'adverbe'];
    return make(rng, `« ${sentence} » ${word} est un…`, answer, shuffle(rng, natures));
}

const SUJET = [
    [1, 'Le chat boit du lait.', 'Le chat', 'boit', 'du lait'], [1, 'Les enfants jouent dans la cour.', 'Les enfants', 'jouent', 'la cour'],
    [1, 'Maman lit un livre.', 'Maman', 'lit', 'un livre'], [1, 'Tu manges une glace.', 'Tu', 'manges', 'une glace'],
    [1, 'Le train arrive à la gare.', 'Le train', 'arrive', 'la gare'], [1, 'Nous chantons une chanson.', 'Nous', 'chantons', 'une chanson'],
    [2, 'Ce matin, Paul prend le bus.', 'Paul', 'Ce matin', 'le bus'], [2, 'Dans le jardin, les fleurs poussent.', 'les fleurs', 'le jardin', 'poussent'],
    [2, 'Le chien de Tom aboie fort.', 'Le chien de Tom', 'Tom', 'aboie'], [2, 'Chaque soir, mon père cuisine.', 'mon père', 'Chaque soir', 'cuisine'],
    [2, 'Demain, vous irez à la piscine.', 'vous', 'Demain', 'la piscine'],
    [1, 'La pluie tombe sur le toit.', 'La pluie', 'tombe', 'le toit'], [1, 'Les pompiers éteignent le feu.', 'Les pompiers', 'éteignent', 'le feu'], [1, 'Ma sœur dessine un arbre.', 'Ma sœur', 'dessine', 'un arbre'],
    [2, 'Le soir, les étoiles brillent.', 'les étoiles', 'Le soir', 'brillent'], [2, 'Le vélo de Zoé est cassé.', 'Le vélo de Zoé', 'Zoé', 'est cassé'], [2, 'Dans la forêt, un loup hurle.', 'un loup', 'la forêt', 'hurle'],
    [3, 'Dans la mare nagent des canards.', 'des canards', 'la mare', 'nagent'], [3, 'Quand partez-vous ?', 'vous', 'Quand', 'partez'], [3, 'Au loin brille une lumière.', 'une lumière', 'Au loin', 'brille'],
    [3, 'Dans le ciel volent des oiseaux.', 'des oiseaux', 'le ciel', 'volent'], [3, 'Où vas-tu ?', 'tu', 'Où', 'vas'],
    [3, 'Sur la branche chante un merle.', 'un merle', 'la branche', 'chante'], [3, 'Que mangent les lapins ?', 'les lapins', 'Que', 'mangent'],
];
// Level 4: which subject pronoun can replace a group (« Léa et Tom » → ils).
const PRONOMS = [
    ['Léa et Tom', 'ils'], ['Les filles', 'elles'], ['Mon frère et moi', 'nous'], ['Ta sœur et toi', 'vous'],
    ['Le vieux chien', 'il'], ['La maîtresse', 'elle'], ['Emma et Zoé', 'elles'], ['Mes parents', 'ils'],
    ['Toi et ton ami', 'vous'], ['Papa et moi', 'nous'], ['Ma grand-mère', 'elle'], ['Le train de nuit', 'il'],
    ['Les garçons de la classe', 'ils'], ['La voiture rouge', 'elle'], ['Tes cousines', 'elles'], ['Zoé et moi', 'nous'], ['Maman et toi', 'vous'], ['Le soleil', 'il'],
];
function gramSujet(level, rng) {
    if (level === 4) {
        const [group, answer] = pick(rng, PRONOMS);
        return make(rng, `Quel pronom peut remplacer « ${group} » ?`, answer, shuffle(rng, ['il', 'elle', 'ils', 'elles', 'nous', 'vous']));
    }
    const [, sentence, answer, ...wrong] = pick(rng, SUJET.filter(i => i[0] === level));
    return make(rng, `« ${sentence} » Quel est le sujet du verbe ?`, answer, wrong);
}

// ---- Lexique ----

const CONTRAIRES = [
    [1, 'grand', 'petit', 'gros', 'haut'], [1, 'chaud', 'froid', 'tiède', 'doux'], [1, 'jour', 'nuit', 'soir', 'matin'],
    [1, 'monter', 'descendre', 'grimper', 'sauter'], [1, 'ouvrir', 'fermer', 'pousser', 'entrer'], [1, 'rapide', 'lent', 'vite', 'pressé'],
    [1, 'plein', 'vide', 'lourd', 'rempli'],
    [1, 'noir', 'blanc', 'gris', 'sombre'], [1, 'devant', 'derrière', 'dessous', 'à côté'], [1, 'jeune', 'vieux', 'petit', 'neuf'], [1, 'gagner', 'perdre', 'jouer', 'trouver'], [1, 'léger', 'lourd', 'fin', 'petit'], [1, 'dehors', 'dedans', 'dessus', 'devant'],
    [2, 'court', 'long', 'petit', 'étroit'], [2, 'ami', 'ennemi', 'copain', 'voisin'], [2, 'mouillé', 'sec', 'humide', 'chaud'], [2, 'accepter', 'refuser', 'donner', 'vouloir'], [2, 'construire', 'détruire', 'fabriquer', 'ranger'], [2, 'bruyant', 'silencieux', 'sonore', 'gentil'],
    [3, 'prudent', 'imprudent', 'sage', 'attentif'], [3, 'honnête', 'malhonnête', 'gentil', 'sincère'], [3, 'habiller', 'déshabiller', 'rhabiller', 'couvrir'], [3, 'connu', 'inconnu', 'célèbre', 'reconnu'], [3, 'apparaître', 'disparaître', 'paraître', 'arriver'], [3, 'réel', 'irréel', 'vrai', 'exact'],
    [2, 'gentil', 'méchant', 'aimable', 'sage'], [2, 'propre', 'sale', 'net', 'neuf'], [2, 'rire', 'pleurer', 'sourire', 'crier'],
    [2, 'commencer', 'finir', 'débuter', 'continuer'], [2, 'facile', 'difficile', 'simple', 'rapide'], [2, 'allumer', 'éteindre', 'éclairer', 'brûler'],
    [2, 'riche', 'pauvre', 'fortuné', 'cher'],
    [3, 'possible', 'impossible', 'probable', 'faisable'], [3, 'heureux', 'malheureux', 'joyeux', 'content'], [3, 'visible', 'invisible', 'clair', 'voyant'],
    [3, 'faire', 'défaire', 'refaire', 'parfaire'], [3, 'patient', 'impatient', 'calme', 'pressant'], [3, 'coller', 'décoller', 'recoller', 'encoller'],
];
const SYNONYMES = [
    [1, 'content', 'joyeux', 'triste', 'fâché'], [1, 'beau', 'joli', 'laid', 'sale'], [1, 'gentil', 'aimable', 'méchant', 'timide'],
    [1, 'finir', 'terminer', 'commencer', 'attendre'], [1, 'regarder', 'observer', 'écouter', 'toucher'], [1, 'casser', 'briser', 'réparer', 'coller'],
    [2, 'calme', 'tranquille', 'agité', 'bruyant'], [2, 'drôle', 'amusant', 'ennuyeux', 'sérieux'], [2, 'erreur', 'faute', 'réponse', 'vérité'],
    [1, 'crier', 'hurler', 'chuchoter', 'chanter'], [1, 'maison', 'habitation', 'jardin', 'école'], [1, 'énorme', 'immense', 'minuscule', 'moyen'], [1, 'copain', 'ami', 'ennemi', 'frère'], [1, 'débuter', 'commencer', 'finir', 'arrêter'], [1, 'rapide', 'vif', 'lent', 'mou'],
    [2, 'peur', 'frayeur', 'joie', 'colère'], [2, 'habit', 'vêtement', 'tissu', 'placard'], [2, 'bâtir', 'construire', 'démolir', 'peindre'], [2, 'minuscule', 'tout petit', 'très grand', 'moyen'], [2, 'dissimuler', 'cacher', 'montrer', 'trouver'], [2, 'étrange', 'bizarre', 'normal', 'connu'],
    [2, 'chemin', 'sentier', 'rivière', 'forêt'], [2, 'fatigué', 'épuisé', 'reposé', 'réveillé'], [2, 'laver', 'nettoyer', 'salir', 'ranger'],
];
const FAMILLES = [
    [1, 'dent', 'dentiste', 'danse', 'dessin'], [1, 'lait', 'laitier', 'laine', 'laid'], [1, 'jardin', 'jardinier', 'janvier', 'jambon'],
    [1, 'chant', 'chanteur', 'champ', 'chance'], [1, 'fleur', 'fleuriste', 'fleuve', 'flèche'],
    [2, 'terre', 'enterrer', 'terrible', 'terminer'], [2, 'mer', 'marin', 'mère', 'merci'], [2, 'froid', 'refroidir', 'froisser', 'frotter'],
    [2, 'long', 'longueur', 'lundi', 'lourd'], [2, 'grand', 'grandir', 'grange', 'gronder'], [2, 'lent', 'ralentir', 'lentille', 'lancer'],
    [2, 'courir', 'coureur', 'courage', 'couronne'],
    [1, 'danse', 'danseur', 'dentiste', 'dimanche'], [1, 'chat', 'chaton', 'château', 'chapeau'], [1, 'poire', 'poirier', 'poireau', 'poisson'], [1, 'boulanger', 'boulangerie', 'bouger', 'bouton'], [1, 'neige', 'enneigé', 'nager', 'noix'],
    [2, 'main', 'manuel', 'maison', 'demain'], [2, 'vent', 'ventilateur', 'ventre', 'vendre'], [2, 'fort', 'renforcer', 'forêt', 'forme'], [2, 'chaud', 'réchauffer', 'chaussure', 'échouer'], [2, 'port', 'aéroport', 'porc', 'portrait'], [2, 'peuple', 'peupler', 'peur', 'peut-être'],
];

const ALPHA_GROUPS = [
    ['cabane', 'cerise', 'chat', 'chien', 'citron'], ['fleur', 'fromage', 'fusée', 'fourmi'], ['lapin', 'lion', 'lune', 'loup'],
    ['maison', 'mouton', 'miel', 'magie'], ['panda', 'pirate', 'poisson', 'pomme'], ['renard', 'robot', 'rivière', 'rue'],
    ['sapin', 'soleil', 'souris', 'serpent'], ['tigre', 'tortue', 'train', 'table'],
    ['bateau', 'biberon', 'bouton', 'brosse'], ['gant', 'genou', 'gomme', 'gris'], ['danse', 'dent', 'dimanche', 'dos'], ['valise', 'vent', 'ville', 'voiture'],
    ['chaise', 'chemise', 'chiffre', 'chouette'], ['balai', 'balcon', 'balle', 'ballon'], ['plage', 'plante', 'plume', 'pluie'], ['marché', 'marelle', 'marin', 'marmotte'],
];
const ALPHA_SINGLES = ['abeille', 'banane', 'dragon', 'girafe', 'hibou', 'jardin', 'nuage', 'orange', 'vache', 'zèbre'];
const plain = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '');
function lexAlpha(level, rng) {
    let words;
    if (level === 1) words = shuffle(rng, [...ALPHA_SINGLES, ...ALPHA_GROUPS.map(g => pick(rng, g))]).slice(0, 3);
    else words = shuffle(rng, pick(rng, ALPHA_GROUPS)).slice(0, level === 2 ? 3 : 4);
    const first = [...words].sort((a, b) => (plain(a) < plain(b) ? -1 : 1))[0];
    return make(rng, 'Quel mot vient en premier dans le dictionnaire ?', first, words);
}

// ---- La phrase: types (déclarative, interrogative, impérative), then forms (négative, exclamative) ----

const TYPES = [
    ['Où vas-tu ?', 'interrogative'], ['Quelle heure est-il ?', 'interrogative'], ['Aimes-tu le chocolat ?', 'interrogative'], ['Qui a gagné la course ?', 'interrogative'],
    ['Est-ce que tu viens ?', 'interrogative'], ['Le chat dort sur le lit.', 'déclarative'], ['Nous partons en vacances.', 'déclarative'], ['Il pleut depuis ce matin.', 'déclarative'],
    ['Mon vélo est rouge.', 'déclarative'], ['Les élèves lisent un livre.', 'déclarative'], ['Ferme la porte.', 'impérative'], ['Range tes jouets.', 'impérative'], ['Prenez vos cahiers.', 'impérative'],
    ['Lave-toi les mains.', 'impérative'], ['Écoutez bien la consigne.', 'impérative'],
];
const FORMS = [
    ['Je ne mange pas de viande.', 'négative'], ["Il n'a jamais vu la mer.", 'négative'], ['Nous ne jouons plus dehors.', 'négative'], ["Tu n'as rien oublié.", 'négative'], ["Personne n'est venu.", 'négative'],
    ['Comme il fait beau !', 'exclamative'], ["Quelle belle robe !", 'exclamative'], ["Que c'est drôle !", 'exclamative'], ["Qu'il est grand !", 'exclamative'],
    ['Je mange une pomme.', 'affirmative'], ['Elle a vu la mer.', 'affirmative'], ['Nous jouons dehors.', 'affirmative'], ['Tu as oublié ton sac.', 'affirmative'],
];
// [phrase, asked, right, wrong, wrong]
const TRANSFORMS = [
    ['Il dort.', 'négative', 'Il ne dort pas', 'Il dort pas', 'Il ne pas dort'], ['Tu cours.', 'négative', 'Tu ne cours pas', 'Tu cours pas', 'Tu ne pas cours'],
    ['Il a faim.', 'négative', "Il n'a pas faim", 'Il a pas faim', 'Il ne a pas faim'], ["J'ai peur.", 'négative', "Je n'ai pas peur", "J'ai pas peur", "J'ai ne pas peur"],
    ['Il est là.', 'négative', "Il n'est pas là", 'Il est pas là', 'Il ne est pas là'], ['On joue.', 'négative', 'On ne joue pas', 'On joue pas', 'On ne pas joue'],
    ['Cours !', 'négative', 'Ne cours pas !', 'Cours pas !', 'Ne pas cours !'],
    ['Tu ris.', 'négative', 'Tu ne ris pas', 'Tu ris pas', 'Tu ne pas ris'],
    ['Tu viens.', 'interrogative', 'Viens-tu ?', 'Viens tu ?', 'Tu-viens ?'], ['Il dort.', 'interrogative', 'Dort-il ?', 'Dort il ?', 'Il-dort ?'],
    ['Vous jouez.', 'interrogative', 'Jouez-vous ?', 'Jouez vous ?', 'Vous-jouez ?'], ['Elle mange.', 'interrogative', 'Mange-t-elle ?', 'Mange-elle ?', 'Elle-mange ?'],
    ['Nous partons.', 'interrogative', 'Partons-nous ?', 'Partons nous ?', 'Nous-partons ?'], ['Il a faim.', 'interrogative', 'A-t-il faim ?', 'A-il faim ?', 'Il-a faim ?'],
];
function gramPhrase(level, rng) {
    if (level === 1) { const [p, type] = pick(rng, TYPES); return make(rng, `« ${p} » C'est une phrase…`, type, ['déclarative', 'interrogative', 'impérative']); }
    if (level === 2) { const [p, form] = pick(rng, FORMS); return make(rng, `« ${p} » Cette phrase est à la forme…`, form, ['négative', form === 'exclamative' ? 'interrogative' : 'exclamative', form === 'exclamative' ? '' : 'affirmative'].filter(Boolean)); } // « Comme il fait beau ! » is affirmative too: never offered
    const [p, asked, right, ...wrong] = pick(rng, TRANSFORMS);
    return make(rng, asked === 'négative' ? `« ${p} » Mets cette phrase à la forme négative.` : `« ${p} » Transforme cette phrase en question.`, right, wrong);
}

// ---- Préfixes et suffixes ----

const PREFIXES = [
    [1, '« Lire encore une fois », c\'est…', 'relire', 'élire', 'délire'], [1, "« Faire encore une fois », c'est…", 'refaire', 'défaire', 'parfaire'], [1, "« Dire encore une fois », c'est…", 'redire', 'prédire', 'médire'],
    [1, 'Le préfixe du mot « impossible », c\'est…', 'im-', 'pos-', '-ible'], [1, "Le préfixe du mot « décoller », c'est…", 'dé-', 'col-', '-er'], [1, "Le préfixe du mot « invisible », c'est…", 'in-', 'vis-', '-ible'],
    [1, "Le préfixe du mot « malheureux », c'est…", 'mal-', 'heur-', '-eux'], [1, "Le préfixe du mot « relire », c'est…", 're-', 'li-', '-ire'], [1, "« Détacher ce qui est collé », c'est…", 'décoller', 'recoller', 'coller'],
    [1, "Quelqu'un qui n'est pas heureux est…", 'malheureux', 'heureusement', 'bienheureux'], [1, "Une chose qu'on ne peut pas voir est…", 'invisible', 'visible', 'prévisible'],
    [2, 'Celui qui vend des fleurs est un…', 'fleuriste', 'fleurier', 'fleureur'], [2, "L'arbre qui donne des poires est un…", 'poirier', 'poireau', 'poirette'], [2, "L'arbre qui donne des cerises est un…", 'cerisier', 'cerisette', 'cerisiste'],
    [2, 'Une petite maison est une…', 'maisonnette', 'maisonnier', 'maisonneuse'], [2, 'Une petite cloche est une…', 'clochette', 'clocher', 'clochière'], [2, 'Une petite fille est une…', 'fillette', 'filleule', 'fillière'],
    [2, 'Celui qui danse est un…', 'danseur', 'dansier', 'dansiste'], [2, 'Celui qui voyage est un…', 'voyageur', 'voyagier', 'voyagiste'], [2, 'Celui qui soigne les dents est un…', 'dentiste', 'dentier', 'denteur'],
    [2, 'Celui qui conduit un camion est un…', 'camionneur', 'camionnette', 'camionnier'], [2, "L'arbre qui donne des pommes est un…", 'pommier', 'pommeau', 'pommiste'], [2, 'Celui qui joue du piano est un…', 'pianiste', 'pianeur', 'pianier'],
    [3, "Qui n'est pas patient est…", 'impatient', 'inpatient', 'dépatient'], [3, "Qui n'est pas régulier est…", 'irrégulier', 'inrégulier', 'dérégulier'], [3, "Ce qu'on n'arrive pas à lire est…", 'illisible', 'inlisible', 'délisible'],
    [3, "Qui n'est pas adroit est…", 'maladroit', 'inadroit', 'déadroit'], [3, "Qui n'est pas content est…", 'mécontent', 'incontent', 'décontent'], [3, 'Qui ne bouge pas est…', 'immobile', 'inmobile', 'démobile'],
    [3, "« De façon rapide », c'est…", 'rapidement', 'rapidemment', 'rapidemant'], [3, "« Avec douceur », c'est…", 'doucement', 'douceument', 'douxment'], [3, "« De façon lente », c'est…", 'lentement', 'lentment', 'lentemant'],
    [3, 'Dans la famille de « propre », le nom, c\'est la…', 'propreté', 'propreter', 'proprerie'], [3, 'Dans la famille de « beau », le nom, c\'est la…', 'beauté', 'beautée', 'bellerie'], [3, "« Organiser à nouveau », c'est…", 'réorganiser', 'inorganiser', 'désorganiser'],
];

// ---- Le sens des mots ----

const GENERIC = [
    ['La rose, la tulipe et le lilas', 'fleurs', 'fruits', 'légumes'], ['Le chêne, le sapin et le pommier', 'arbres', 'fleurs', 'fruits'], ['La pomme, la poire et la cerise', 'fruits', 'légumes', 'fleurs'],
    ['La carotte, le poireau et le navet', 'légumes', 'fruits', 'outils'], ['Le marteau, la scie et le tournevis', 'outils', 'jouets', 'meubles'], ["L'aigle, le merle et la mésange", 'oiseaux', 'insectes', 'poissons'],
    ['La fourmi, la mouche et la guêpe', 'insectes', 'oiseaux', 'poissons'], ['La table, le lit et l\'armoire', 'meubles', 'outils', 'bâtiments'], ['La robe, le pull et le manteau', 'vêtements', 'bijoux', 'meubles'],
    ['La flûte, le piano et la guitare', 'instruments', 'outils', 'chansons'], ['La truite, le saumon et la sardine', 'poissons', 'oiseaux', 'insectes'], ['Pompier, maçon et dentiste', 'métiers', 'sports', 'outils'],
    ['Le foot, le judo et la natation', 'sports', 'métiers', 'chansons'], ['La joie, la colère et la peur', 'émotions', 'couleurs', 'métiers'],
];
// Figurative meaning: [expression, what it means, literal or wrong readings]
const FIGURES = [
    ['Être dans la lune', 'être distrait', 'voyager loin', 'être astronaute'], ['Avoir une faim de loup', 'avoir très faim', 'avoir peur', 'manger un loup'], ['Donner un coup de main', 'aider', 'taper', 'applaudir'],
    ['Il pleut des cordes', 'il pleut fort', 'il fait beau', 'il neige'], ['Poser un lapin', 'ne pas venir', 'offrir un lapin', 'faire un gâteau'], ['Tomber dans les pommes', "s'évanouir", 'cueillir', 'glisser'],
    ['Avoir le cœur sur la main', 'être généreux', 'être malade', 'être fort'], ['Être une poule mouillée', 'être peureux', 'être trempé', 'être bavard'], ['Avoir un poil dans la main', 'être paresseux', 'être poilu', 'être sale'],
    ['Avoir un chat dans la gorge', 'être enroué', 'aimer les chats', 'avoir soif'], ['Couper la parole', 'interrompre', 'découper', 'se taire'], ['Dévorer un livre', 'lire très vite', 'le manger', 'le déchirer'],
    ['Avoir la tête dure', 'être têtu', 'être costaud', 'être blessé'], ['Mettre les pieds dans le plat', 'faire une gaffe', 'se laver', 'danser'],
];
// [familier, courant, soutenu]
const REGISTERS = [['bouquin', 'livre', 'ouvrage'], ['baraque', 'maison', 'demeure'], ['bosser', 'travailler', 'œuvrer'], ['chiper', 'voler', 'dérober'], ['moche', 'laid', 'disgracieux'],
    ['trouille', 'peur', 'effroi'], ['bouffer', 'manger', 'se restaurer'], ['se grouiller', 'se dépêcher', 'se hâter'], ['rigoler', 'rire', "s'esclaffer"], ['crevé', 'fatigué', 'harassé']];
function lexSens(level, rng) {
    if (level === 1) { const [list, answer, ...wrong] = pick(rng, GENERIC); return make(rng, `${list} sont des…`, answer, wrong); }
    if (level === 2) { const [phrase, answer, ...wrong] = pick(rng, FIGURES); return make(rng, `« ${phrase} », ça veut dire…`, answer, wrong); }
    const row = pick(rng, REGISTERS), other = pick(rng, REGISTERS.filter(r => r !== row));
    const form = int(rng, 0, 2);
    if (form === 0) return make(rng, `« ${row[0]} » est un mot familier. En langage courant, on dit…`, row[1], [row[2], other[1], other[0]]);
    if (form === 1) return make(rng, `Quel est le mot familier pour « ${row[1]} » ?`, row[0], [row[2], other[0], other[2]]);
    return make(rng, `Quel est le mot soutenu pour « ${row[1]} » ?`, row[2], [row[0], other[2], other[0]]);
}

export const skills = [
    { id: 'gram.nature', name: 'La nature des mots', levels: 4, gen: gramNature },
    { id: 'gram.sujet', name: 'Le sujet du verbe', levels: 4, gen: gramSujet },
    { id: 'gram.phrase', name: 'Types et formes de phrases', levels: 3, gen: gramPhrase },
    { id: 'lex.contraire', name: 'Les contraires', levels: 3, gen: worded(CONTRAIRES, w => `Quel est le contraire de « ${w} » ?`) },
    { id: 'lex.synonyme', name: 'Les synonymes', levels: 2, gen: worded(SYNONYMES, w => `Quel mot veut dire la même chose que « ${w} » ?`) },
    { id: 'lex.famille', name: 'Les familles de mots', levels: 2, gen: worded(FAMILLES, w => `Quel mot est de la famille de « ${w} » ?`) },
    { id: 'lex.alpha', name: "L'ordre alphabétique", levels: 3, gen: lexAlpha },
    { id: 'lex.prefixes', name: 'Préfixes et suffixes', levels: 3, gen: bank(PREFIXES) },
    { id: 'lex.sens', name: 'Le sens des mots', levels: 3, gen: lexSens },
];
