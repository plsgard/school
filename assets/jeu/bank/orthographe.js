// assets/jeu/bank/orthographe.js
// Grotte de l'Orthographe: spelling, from small hand-written banks (correct French only).
import { pick, shuffle, make, bank, worded } from './tools.js';

const HOMOPHONES = [
    [1, 'Il ___ un vélo rouge.', 'a', 'à'], [1, "Je vais ___ l'école.", 'à', 'a'], [1, 'Léa ___ faim.', 'a', 'à'],
    [1, 'Nous jouons ___ la balle.', 'à', 'a'], [1, 'Le chat ___ soif.', 'a', 'à'], [1, 'Il habite ___ Paris.', 'à', 'a'],
    [1, 'Le ciel ___ bleu.', 'est', 'et'], [1, "J'ai un chat ___ un chien.", 'et', 'est'], [1, 'Elle ___ en retard.', 'est', 'et'],
    [1, "J'ai un stylo ___ une gomme.", 'et', 'est'], [1, 'Mon frère ___ grand.', 'est', 'et'], [1, 'Je mange du pain ___ du beurre.', 'et', 'est'],
    [2, '___ joue dans la cour.', 'On', 'Ont'], [2, 'Ils ___ un chien.', 'ont', 'on'], [2, 'Les filles ___ gagné.', 'ont', 'on'],
    [2, 'Ce soir, ___ mange des crêpes.', 'on', 'ont'], [2, 'Mes amis ___ froid.', 'ont', 'on'], [2, '___ va à la plage.', 'On', 'Ont'],
    [2, 'Il range ___ cartable.', 'son', 'sont'], [2, 'Les enfants ___ contents.', 'sont', 'son'], [2, 'Elle aime ___ chat.', 'son', 'sont'],
    [2, 'Mes chaussures ___ mouillées.', 'sont', 'son'], [2, 'Où ___ mes clés ?', 'sont', 'son'], [2, 'Tom prête ___ vélo.', 'son', 'sont'],
    [3, '___ habites-tu ?', 'Où', 'Ou'], [3, 'Tu veux une pomme ___ une poire ?', 'ou', 'où'], [3, 'Je sais ___ il se cache.', 'où', 'ou'],
    [3, 'Fromage ___ dessert ?', 'ou', 'où'], [3, 'Voici la ville ___ je suis né.', 'où', 'ou'], [3, 'Lundi ___ mardi ?', 'ou', 'où'],
    [4, 'Il ___ lavé les mains.', "s'est", "c'est"], [4, '___ mon meilleur ami.', "C'est", "S'est"], [4, 'Elle ___ cachée sous le lit.', "s'est", "c'est"],
    [4, "___ l'heure de manger.", "C'est", "S'est"], [4, 'Je range ___ crayons.', 'mes', 'mais'], [4, 'Il pleut, ___ je sors quand même.', 'mais', 'mes'],
    [4, "J'aime ___ cousins.", 'mes', 'mais'], [4, 'Il est petit ___ fort.', 'mais', 'mes'], [4, "Il ___ cache derrière l'arbre.", 'se', 'ce'],
    [4, '___ chien est très gentil.', 'Ce', 'Se'], [4, 'Elle ___ brosse les dents.', 'se', 'ce'], [4, "J'adore ___ dessin.", 'ce', 'se'],
];

// [level, singular with its article, plural, wrong spellings]
const PLURIEL = [
    [1, 'un chat', 'chats', 'chatx', 'chates'], [1, 'une fleur', 'fleurs', 'fleurx', 'fleures'], [1, 'un livre', 'livres', 'livrex', 'livre'],
    [1, 'un bateau', 'bateaux', 'bateaus', 'bateauxs'], [1, 'un gâteau', 'gâteaux', 'gâteaus', 'gâteaues'], [1, 'un oiseau', 'oiseaux', 'oiseaus', 'oiseaues'],
    [2, 'un cheval', 'chevaux', 'chevals', 'chevaus'], [2, 'un journal', 'journaux', 'journals', 'journaus'], [2, 'un animal', 'animaux', 'animals', 'animaus'],
    [2, 'un jeu', 'jeux', 'jeus', 'jeues'], [2, 'un cheveu', 'cheveux', 'cheveus', 'cheveuxs'], [2, 'une souris', 'souris', 'sourises', 'sourix'],
    [2, 'un nez', 'nez', 'nezs', 'nezes'], [2, 'un feu', 'feux', 'feus', 'feues'],
    [3, 'un bijou', 'bijoux', 'bijous', 'bijoues'], [3, 'un caillou', 'cailloux', 'caillous', 'cailloues'], [3, 'un genou', 'genoux', 'genous', 'genoues'],
    [3, 'un clou', 'clous', 'cloux', 'cloues'], [3, 'un trou', 'trous', 'troux', 'troues'], [3, 'un bal', 'bals', 'baux', 'bales'],
    [3, 'un pneu', 'pneus', 'pneux', 'pneues'], [3, 'un prix', 'prix', 'prixs', 'prixes'], [3, 'un hibou', 'hiboux', 'hibous', 'hiboues'],
    [3, 'un chou', 'choux', 'chous', 'choues'],
    [4, 'un travail', 'travaux', 'travaus', 'travailx'], [4, 'un œil', 'yeux', 'œilx', 'yeus'], [4, 'un vitrail', 'vitraux', 'vitrails', 'vitraus'],
    [4, 'un rail', 'rails', 'raux', 'railx'], [4, 'un détail', 'détails', 'détaux', 'détailx'], [4, 'un éventail', 'éventails', 'éventaux', 'éventailx'],
    [4, 'un corail', 'coraux', 'corails', 'coraus'], [4, 'un bocal', 'bocaux', 'bocals', 'bocaus'], [4, 'un festival', 'festivals', 'festivaux', 'festivales'],
    [4, 'un carnaval', 'carnavals', 'carnavaux', 'carnavales'], [4, 'un chacal', 'chacals', 'chacaux', 'chacales'],
];
function orthPluriel(level, rng) {
    const [, singular, answer, ...wrong] = pick(rng, PLURIEL.filter(i => i[0] === level));
    return make(rng, `${singular} → des …`, answer, wrong);
}

const ACCORD = [
    [1, 'une ___ fille', 'petite', 'petit', 'petits'], [1, 'un ___ garçon', 'petit', 'petite', 'petites'], [1, 'des chats ___', 'noirs', 'noir', 'noire'],
    [1, 'une robe ___', 'verte', 'vert', 'verts'], [1, 'un ballon ___', 'rond', 'ronde', 'ronds'],
    [2, 'des fleurs ___', 'bleues', 'bleus', 'bleue'], [2, 'les ___ maisons', 'grandes', 'grands', 'grande'], [2, 'des pommes ___', 'mûres', 'mûrs', 'mûre'],
    [2, 'mes ___ amis', 'meilleurs', 'meilleur', 'meilleures'], [2, 'une histoire ___', 'amusante', 'amusant', 'amusants'],
    [3, 'Les enfants ___ dans la cour.', 'jouent', 'joue', 'joues'], [3, 'Le chien ___ très fort.', 'aboie', 'aboient', 'aboies'],
    [3, 'Mes sœurs ___ une chanson.', 'chantent', 'chante', 'chantes'], [3, 'Tu ___ ton goûter.', 'manges', 'mange', 'mangent'],
    [3, 'Les oiseaux ___ haut.', 'volent', 'vole', 'voles'], [3, 'Papa et maman ___ au marché.', 'vont', 'va', 'vas'],
    [4, 'Les chiens de ma voisine ___.', 'aboient', 'aboie', 'aboies'], [4, 'Le chat des voisins ___ sur le mur.', 'dort', 'dorment', 'dors'],
    [4, 'Mes cousines sont ___.', 'gentilles', 'gentils', 'gentille'], [4, 'Les fleurs du jardin sont ___.', 'belles', 'beaux', 'belle'],
    [4, 'Le frère de mes amies ___ grand.', 'est', 'sont', 'es'], [4, 'Elles sont ___ de partir.', 'contentes', 'contents', 'contente'],
    [4, 'Ma sœur et moi ___ au parc.', 'jouons', 'jouent', 'joue'], [4, 'Les élèves de la classe ___.', 'chantent', 'chante', 'chantes'],
    [1, 'une ___ souris', 'grise', 'gris', 'grises'], [1, 'des ballons ___', 'ronds', 'rond', 'ronde'], [1, 'une porte ___', 'ouverte', 'ouvert', 'ouverts'], [1, 'un ___ chien', 'grand', 'grande', 'grands'],
    [2, 'des chaussures ___', 'neuves', 'neufs', 'neuve'], [2, 'de ___ histoires', 'longues', 'longs', 'longue'], [2, 'des garçons ___', 'polis', 'polies', 'poli'], [2, 'une soupe ___', 'chaude', 'chaud', 'chaudes'],
    [3, 'Nous ___ au ballon.', 'jouons', 'jouont', 'jouent'], [3, 'Les fleurs ___ au printemps.', 'poussent', 'pousse', 'pousses'], [3, 'Zoé ___ la fenêtre.', 'ferme', 'fermes', 'ferment'],
    [4, 'Le bruit des voitures ___ le bébé.', 'réveille', 'réveillent', 'réveilles'], [4, 'Zoé et sa sœur sont ___.', 'prêtes', 'prêts', 'prête'], [4, 'Dans le ciel ___ des oiseaux.', 'volent', 'vole', 'voles'],
];

// [level, masculine → the start of the feminine, answer, wrong spellings]
const FEMININ = [
    [1, 'un ami → une …', 'amie', 'ami', 'amis'], [1, 'un voisin → une …', 'voisine', 'voisinne', 'voisin'], [1, 'un cousin → une …', 'cousine', 'cousinne', 'cousin'], [1, 'un marchand → une …', 'marchande', 'marchandde', 'marchand'],
    [1, 'un client → une …', 'cliente', 'clientte', 'client'], [1, 'un étudiant → une …', 'étudiante', 'étudiantte', 'étudiant'], [1, 'un grand sac → une … valise', 'grande', 'grandde', 'grand'], [1, 'un pull vert → une robe …', 'verte', 'vertte', 'vert'],
    [1, 'un joli dessin → une … image', 'jolie', 'jolit', 'joli'], [1, 'un lit étroit → une rue …', 'étroite', 'étroitte', 'étroit'],
    [2, 'un boulanger → une …', 'boulangère', 'boulangeuse', 'boulangerre'], [2, 'un infirmier → une …', 'infirmière', 'infirmierre', 'infirmieuse'], [2, 'un fermier → une …', 'fermière', 'fermierre', 'fermieuse'], [2, 'un écolier → une …', 'écolière', 'écolierre', 'écolieuse'],
    [2, 'un musicien → une …', 'musicienne', 'musiciène', 'musiciene'], [2, 'un gardien → une …', 'gardienne', 'gardiène', 'gardiene'], [2, 'un chien → une …', 'chienne', 'chiène', 'chiene'], [2, 'un lion → une …', 'lionne', 'lione', 'lioneuse'],
    [2, 'un champion → une …', 'championne', 'championeuse', 'champione'], [2, 'un chat → une …', 'chatte', 'chate', 'chateuse'], [2, 'un vendeur → une …', 'vendeuse', 'vendeure', 'vendrice'], [2, 'un danseur → une …', 'danseuse', 'danseure', 'dansrice'],
    [3, 'un acteur → une …', 'actrice', 'acteuse', 'acteure'], [3, 'un directeur → une …', 'directrice', 'directeuse', 'directeure'], [3, 'un roi → une …', 'reine', 'roie', 'roite'], [3, 'un héros → une …', 'héroïne', 'hérosse', 'hérone'],
    [3, 'un loup → une …', 'louve', 'loupe', 'louppe'], [3, 'un sportif → une …', 'sportive', 'sportife', 'sportiffe'], [3, 'un vieux chat → une … chatte', 'vieille', 'vieuse', 'vieuxe'], [3, 'un beau jardin → une … maison', 'belle', 'beaue', 'bele'],
    [3, 'un pull blanc → une robe …', 'blanche', 'blance', 'blanque'], [3, 'un tissu doux → une peau …', 'douce', 'douse', 'douxe'], [3, 'un vélo neuf → une voiture …', 'neuve', 'neufe', 'neuffe'], [3, 'un garçon heureux → une fille …', 'heureuse', 'heureuxe', 'heureusse'],
    [3, 'un chat roux → une chatte …', 'rousse', 'rouse', 'rouxe'], [3, 'un long couloir → une … route', 'longue', 'longe', 'longgue'],
];

// Level 1: m before m, b, p. Level 2: s/ss, c/ç, g/ge/gu. Level 3: words that never change.
const MOTS = [
    [1, 'Je dors dans ma ___.', 'chambre', 'chanbre', 'chenbre'], [1, 'La ___ éclaire la table.', 'lampe', 'lanpe', 'lenpe'], [1, 'Il tape sur son ___.', 'tambour', 'tanbour', 'tenbour'], [1, 'Il a gagné : c\'est le ___ !', 'champion', 'chanpion', 'chenpion'],
    [1, "J'ai mal à la ___.", 'jambe', 'janbe', 'jenbe'], [1, 'Nous jouons ___.', 'ensemble', 'ensenble', 'emsemble'], [1, 'Attention, tu vas ___ !', 'tomber', 'tonber', 'tommber'], [1, 'Le ___ éteint le feu.', 'pompier', 'ponpier', 'pompié'],
    [1, 'Je mange de la ___ de pommes.', 'compote', 'conpote', 'comppote'], [1, 'Je suce un ___ à la fraise.', 'bonbon', 'bombon', 'bombom'], [1, 'Il faut ___ la bouteille.', 'remplir', 'renplir', 'ramplir'], [1, 'Il y a de la neige en ___.', 'décembre', 'décenbre', 'décambre'],
    [2, 'Le ___ nage dans la rivière.', 'poisson', 'poison', 'poiçon'], [2, 'Après le fromage, on mange le ___.', 'dessert', 'désert', 'déssert'], [2, 'Le chameau vit dans le ___.', 'désert', 'dessert', 'déssert'], [2, 'Papa prépare le repas dans la ___.', 'cuisine', 'cuissine', 'cuicine'],
    [2, 'Ce ___ joue au ballon.', 'garçon', 'garcon', 'garsson'], [2, "J'apprends ma ___.", 'leçon', 'lecon', 'lesson'], [2, 'La ___ de la maison est blanche.', 'façade', 'facade', 'fassade'], [2, 'Nous ___ la partie.', 'commençons', 'commencons', 'commenssons'],
    [2, 'Nous ___ une pomme.', 'mangeons', 'mangons', 'manguons'], [2, 'Il joue de la ___.', 'guitare', 'gitare', 'geitare'], [2, 'Un ___ se pose sur le toit.', 'pigeon', 'pigon', 'piguon'], [2, 'La ___ peut piquer.', 'guêpe', 'gêpe', 'geêpe'],
    [2, 'Elle porte une ___ au doigt.', 'bague', 'bage', 'bagge'], [2, 'Je bois un jus d\'___.', 'orange', 'orangue', 'orenge'],
    [3, 'Il est ___ en retard.', 'toujours', 'toujour', 'tout jours'], [3, "J'ai ___ d'amis.", 'beaucoup', 'beaucoups', 'baucoup'], [3, '___, il fait froid.', "Aujourd'hui", 'Aujourdhui', "Aujourd'huit"], [3, "J'attends depuis ___.", 'longtemps', 'longtemp', 'lontemps'],
    [3, 'Va jouer ___.', 'dehors', 'dehor', 'deors'], [3, 'Viens ici ___.', 'maintenant', 'maintenent', 'mintenant'], [3, "Je n'ai ___ vu la mer.", 'jamais', 'jamai', 'jamait'], [3, 'Il pleut ___ en été.', 'parfois', 'parfoi', 'par fois'],
    [3, '___, lave-toi les mains.', "D'abord", 'Dabord', "D'abort"], [3, 'Nous jouerons ___ le repas.', 'après', 'aprés', 'aprè'], [3, 'Ce gâteau est ___ bon.', 'très', 'trés', 'trè'], [3, 'Tu as ___ mangé.', 'assez', 'assé', 'asser'],
    [3, 'Il lit ___ la récréation.', 'pendant', 'pandant', 'pendent'], [3, "J'ai lu ___ livres.", 'plusieurs', 'plusieur', 'plusieures'], [3, 'Nous allons ___ au parc.', 'souvent', 'souvant', 'souvents'], [3, 'Je reste au lit ___ je suis malade.', 'parce que', 'parceque', 'parsque'],
];

export const skills = [
    { id: 'orth.homophones', name: 'a/à, et/est, on/ont, son/sont, ou/où, c’est/s’est…', levels: 4, gen: bank(HOMOPHONES) },
    { id: 'orth.pluriel', name: 'Le pluriel des noms', levels: 4, gen: orthPluriel },
    { id: 'orth.accord', name: 'Les accords', levels: 4, gen: worded(ACCORD, w => `Complète : ${w}`) },
    { id: 'orth.feminin', name: 'Le féminin', levels: 3, gen: bank(FEMININ) },
    { id: 'orth.mots', name: 'Écrire les mots', levels: 3, gen: worded(MOTS, w => `Complète : ${w}`) },
];
