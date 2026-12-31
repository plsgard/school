// assets/jeu/cards.js
// « Parchemins »: the short lesson that opens a new notion, in the child's words. Four lines at most, with an example.
//   { level?, lines, picture? }   level: the first level that needs the card (1 by default); picture: see pictures.js
import { typo } from './bank/tools.js';

const RAW = {
    'num.droite': { picture: { kind: 'line', ticks: 10, labels: [[0, '0'], [5, '50'], [10, '100']], at: 7 }, lines: [
        "D'abord, cherche combien vaut un petit pas.", 'Ici, de 0 à 50, il y a 5 pas : chaque pas vaut 10.', "La flèche est 2 pas après 50 : c'est 70."] },
    'num.fractions': { picture: { kind: 'fraction', n: 3, d: 4, shape: 'bar' }, lines: [
        "On partage la barre en 4 parts égales et on en colorie 3 : c'est 3/4.", 'En bas : le nombre de parts en tout. En haut : le nombre de parts coloriées.', "Plus il y a de parts, plus elles sont petites : 1/8 est plus petit que 1/4."] },
    'calc.malin': { lines: ['+ 9 : ajoute 10, puis enlève 1. 47 + 9 = 56', '− 19 : enlève 20, puis ajoute 1. 65 − 19 = 46', '× 40 : fais × 4, puis × 10. 6 × 40 = 240', '× 4 : prends le double du double. 15, 30, 60'] },
    'calc.partage': { lines: ["12 billes pour 3 enfants : c'est 12 ÷ 3.", 'Cherche dans la table de 3 : 3 × 4 = 12.', 'Donc 12 ÷ 3 = 4. Chacun a 4 billes.'] },
    'calc.problemes': { lines: ['Lis tout, puis relis la question.', 'Tom a 5 billes. Zoé en a 3 de plus : 5 + 3 = 8.', 'Tom a 5 billes. Zoé en a 3 fois plus : 5 × 3 = 15.', "Parfois, il faut deux calculs : fais-les l'un après l'autre."] },
    'mes.virgule': { lines: ['Avant la virgule : les euros. Après la virgule : les centimes.', "2,50 €, c'est 2 euros et 50 centimes.", "2,05 €, c'est 2 euros et 5 centimes."] },
    'mes.unites': { level: 2, lines: ['1 m = 10 dm = 100 cm', '1 L = 10 dL = 100 cL', '1 kg = 1 000 g', '1 tonne = 1 000 kg : le poids d\'une petite voiture.'] },
    'geo.figures': { picture: { kind: 'figure', name: 'angle', deg: 90, turn: 0 }, lines: [
        "Un angle droit est comme le coin d'une feuille.", 'Plus fermé, il est aigu. Plus ouvert, il est obtus.', 'Le losange a 4 côtés égaux. Le rectangle a 4 angles droits.', 'Le carré a les deux !'] },
    'mes.donnees': { picture: { kind: 'bars', title: 'Nos animaux', labels: ['chat', 'chien', 'lapin'], values: [6, 4, 2], step: 1 }, lines: [
        "Lis d'abord le titre.", 'Regarde le haut de la barre, puis va tout droit vers la gauche.', 'Ici, il y a 6 chats.'] },
    'conj.infinitif': { lines: ["L'infinitif, c'est le verbe comme dans le dictionnaire : chanter, finir, dire.", 'Pour le trouver, dis « il faut… ».', 'Nous jouons → il faut jouer.'] },
    'conj.passe': { lines: ["Le passé composé raconte ce qui est fini : hier, j'ai joué.", 'Deux mots : « avoir » ou « être » au présent, puis le participe passé.', "J'ai joué, tu as mangé, il a fait.", 'Avec « être », on accorde : elle est partie, ils sont partis.'] },
    'gram.nature': { level: 4, lines: ["Un adverbe ne change jamais : vite, bien, très, demain.", 'Il dit comment, quand ou combien : elle court vite.', 'Un nom propre a une majuscule : Paris, la Seine, Zoé.'] },
    'gram.phrase': { lines: ['Déclarative, elle raconte : Le chat dort.', 'Interrogative, elle pose une question : Dort-il ?', 'Impérative, elle donne un ordre : Va dormir.', 'Forme négative : Il ne dort pas. Forme exclamative : Comme il dort !'] },
    'lex.prefixes': { lines: ['Le préfixe se met devant : re + lire → relire.', 'Il peut dire le contraire : possible → impossible.', 'Le suffixe se met derrière : fleur + iste → fleuriste.', "Avec -ette, c'est petit : une fillette."] },
    'lex.sens': { lines: ["Certaines expressions sont des images : « il pleut des cordes », c'est qu'il pleut fort.", 'Avec les copains (familier) : un bouquin.', 'Tous les jours (courant) : un livre.', 'Dans les beaux textes (soutenu) : un ouvrage.'] },
    'orth.feminin': { lines: ['Souvent, on ajoute un e : un ami → une amie.', 'Boulanger → boulangère. Gardien → gardienne.', 'Danseur → danseuse. Acteur → actrice.', 'Parfois, le mot change : un roi → une reine.'] },
    'orth.mots': { lines: ['Devant m, b ou p, on écrit m : chambre, lampe. Mais : bonbon !', 'Entre deux voyelles, ss pour le son « s » : un poisson, et s pour le son « z » : une rose.', 'ç devant a, o, u : garçon. gu devant e, i : guitare.', 'ge devant a, o : pigeon.'] },
    'en.corps': { lines: ['head : la tête, eye : l\'œil, ear : l\'oreille', 'hand : la main, foot : le pied, leg : la jambe', 'trousers : le pantalon, shoes : les chaussures'] },
    'en.meteo': { lines: ["It's sunny ☀️ It's raining 🌧️ It's snowing ❄️", "It's hot : il fait chaud. It's cold : il fait froid.", 'happy 😀 sad 😢 angry 😡'] },
    'en.mois': { lines: ['January, February, March, April, May, June', 'July, August, September, October, November, December', 'En anglais, les mois ont une majuscule.', 'spring 🌷 summer ☀️ autumn 🍂 winter ❄️'] },
    'mon.vivant': { lines: ['Herbivore : il mange des plantes. Carnivore : des animaux. Omnivore : les deux.', 'Le mammifère allaite ses petits. L\'oiseau a des plumes.', "L'insecte a 6 pattes. L'araignée en a 8.", 'Chaîne alimentaire : herbe → lapin → renard.'] },
    'mon.corps': { lines: ['Le cœur pompe le sang. Les poumons servent à respirer.', "L'estomac digère. Le cerveau commande.", 'Les incisives coupent, les canines déchirent, les molaires écrasent.', 'Urgences : 15 pour le SAMU, 18 pour les pompiers, 112 partout en Europe.'] },
    'mon.matiere': { lines: ["L'eau peut être solide (la glace), liquide ou gazeuse (la vapeur).", 'Elle gèle à 0 °C et elle bout à 100 °C.', "Fusion : la glace fond. Évaporation : l'eau part dans l'air.", 'Le courant passe si le circuit est fermé. Le métal conduit le courant, pas le plastique.'] },
    'mon.espace': { lines: ["Le Soleil se lève à l'est et se couche à l'ouest.", 'La Terre fait un tour sur elle-même en 1 jour, et le tour du Soleil en 1 an.', "À l'ouest de la France : l'océan Atlantique. Au sud : la mer Méditerranée.", 'La Seine passe à Paris, le Rhône à Lyon, la Garonne à Bordeaux.'] },
    'mon.temps': { lines: ['1 siècle = 100 ans. 1 millénaire = 1 000 ans.', "Dans l'ordre : la Préhistoire, l'Antiquité, le Moyen Âge, les Temps modernes, notre époque.", "1492 : Colomb arrive en Amérique. 1789 : la Révolution française.", '1914 : la Première Guerre mondiale commence. 1969 : des hommes sur la Lune.'] },
};
export const CARDS = Object.fromEntries(Object.entries(RAW).map(([id, c]) => [id, { ...c, lines: c.lines.map(typo) }]));
