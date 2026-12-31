// assets/jeu/bank/anglais.js
// Port de l'Anglais (first year, pre-A1): colours, numbers, animals, words, days, short sentences.
import { pick, int, shuffle, make, others } from './tools.js';

// Instructions are in French at levels 1 and 2 (he is a beginner); at level 3 colours, numbers and days ask in
// English, the others ask what an English word or sentence means. British English (« grey »,
// « mum »). Each list is one word per meaning, so a distractor taken from the same list is never also right.
// Voice: `hear` is English written in the prompt (🔈 at any time), `say` is English that gives the answer away
// (spoken once he has answered). Every question has at least one of them.
const say = (rng, prompt, answer, wrong, more = {}) => make(rng, prompt, answer, wrong, { say: answer, ...more });

const EN_COLOURS = [['rouge', 'red'], ['bleu', 'blue'], ['vert', 'green'], ['jaune', 'yellow'], ['noir', 'black'], ['blanc', 'white'],
    ['orange', 'orange'], ['rose', 'pink'], ['violet', 'purple'], ['marron', 'brown'], ['gris', 'grey']];
// [emoji, colour, wrong colours]: the wrong ones are never a colour the picture also has (no green for a carrot).
const EN_COLOUR_OF = [
    ['🍌', 'yellow', 'blue', 'purple', 'pink'], ['🐸', 'green', 'blue', 'purple', 'orange'], ['🍓', 'red', 'blue', 'grey', 'purple'],
    ['🥕', 'orange', 'blue', 'pink', 'white'], ['🐷', 'pink', 'green', 'blue', 'yellow'], ['🍆', 'purple', 'yellow', 'orange', 'white'],
    ['🥛', 'white', 'red', 'green', 'orange'], ['🐘', 'grey', 'red', 'yellow', 'green'], ['🐻', 'brown', 'green', 'blue', 'purple'],
    ['❤️', 'red', 'blue', 'green', 'yellow'], ['💙', 'blue', 'red', 'yellow', 'brown'], ['💚', 'green', 'red', 'pink', 'black'],
    ['💛', 'yellow', 'blue', 'black', 'purple'], ['💜', 'purple', 'green', 'yellow', 'orange'], ['🖤', 'black', 'white', 'yellow', 'pink'],
    ['🌳', 'green', 'blue', 'pink', 'purple'],
];
const EN_MIXES = [
    ['Red and white make…', 'pink', 'green', 'blue', 'black'], ['Blue and yellow make…', 'green', 'red', 'pink', 'white'],
    ['Red and yellow make…', 'orange', 'blue', 'green', 'grey'], ['Black and white make…', 'grey', 'red', 'yellow', 'green'],
    ['Red and blue make…', 'purple', 'yellow', 'green', 'white'],
];
function enCouleurs(level, rng) {
    if (level === 1) {
        const c = pick(rng, EN_COLOURS);
        return say(rng, `Comment dit-on « ${c[0]} » en anglais ?`, c[1], others(rng, EN_COLOURS, c).map(x => x[1]));
    }
    if (level === 3 && rng() < 0.3) { const [prompt, answer, ...wrong] = pick(rng, EN_MIXES); return say(rng, prompt, answer, wrong, { hear: prompt.replace('…', '') }); }
    const [emoji, answer, ...wrong] = pick(rng, EN_COLOUR_OF);
    return level === 2 ? say(rng, `En anglais, de quelle couleur est ${emoji} ?`, answer, wrong) : say(rng, `${emoji} What colour is it?`, answer, wrong, { hear: 'What colour is it?' });
}

const EN_NUMBERS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve',
    'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'];
const EN_TENS = { 2: 'twenty', 3: 'thirty', 4: 'forty', 5: 'fifty', 6: 'sixty', 7: 'seventy', 8: 'eighty', 9: 'ninety' };
const EN_COUNT = [['🍎', 'apples'], ['⭐', 'stars'], ['🐟', 'fish'], ['🎈', 'balloons'], ['🐱', 'cats']];
function enNombres(level, rng) {
    if (level === 1) {
        const n = int(rng, 1, 10);
        const near = shuffle(rng, [n - 2, n - 1, n + 1, n + 2].filter(x => x >= 1 && x <= 10)).slice(0, 3);
        return say(rng, `Comment dit-on ${n} en anglais ?`, EN_NUMBERS[n], near.map(x => EN_NUMBERS[x]));
    }
    if (level === 2) {
        const n = int(rng, 11, 20);
        const next = EN_NUMBERS[n === 20 ? 19 : n + 1];
        // thirteen / thirty: the confusion to learn
        const tens = n >= 13 && n <= 19 ? EN_TENS[n - 10] : EN_NUMBERS[n === 20 ? 12 : n - 10];
        if (rng() < 0.5) return say(rng, `Comment dit-on ${n} en anglais ?`, EN_NUMBERS[n], [tens, next, EN_NUMBERS[n - 10]]);
        return make(rng, `Quel nombre est « ${EN_NUMBERS[n]} » ?`, String(n), [n >= 13 ? (n - 10) * 10 : n + 1, n - 10, n === 20 ? 12 : n + 1, n - 1].map(String), { hear: EN_NUMBERS[n] });
    }
    if (rng() < 0.5) {
        const n = int(rng, 3, 12);
        const [emoji, name] = pick(rng, EN_COUNT);
        return say(rng, `How many ${name}? ${emoji.repeat(n)}`, EN_NUMBERS[n], shuffle(rng, [n - 1, n + 1, n + 2, n - 2]).map(x => EN_NUMBERS[x]), { hear: `How many ${name}?` });
    }
    const a = int(rng, 2, 9), b = int(rng, 2, 9);
    return say(rng, `What is ${EN_NUMBERS[a]} plus ${EN_NUMBERS[b]}?`, EN_NUMBERS[a + b], shuffle(rng, [a + b - 1, a + b + 1, a + b - 2, Math.abs(a - b)].filter(x => x !== a + b)).map(x => EN_NUMBERS[x]), { hear: `What is ${EN_NUMBERS[a]} plus ${EN_NUMBERS[b]}?` });
}

const EN_PETS = [['🐶', 'dog'], ['🐱', 'cat'], ['🐦', 'bird'], ['🐟', 'fish'], ['🐰', 'rabbit'], ['🐭', 'mouse']];
const EN_ANIMALS = [['🐴', 'horse'], ['🐮', 'cow'], ['🐷', 'pig'], ['🦆', 'duck'], ['🐑', 'sheep'], ['🦁', 'lion'], ['🐯', 'tiger'],
    ['🐻', 'bear'], ['🐵', 'monkey'], ['🐸', 'frog'], ['🐍', 'snake'], ['🐘', 'elephant']];
const EN_ANIMALS_FR = [['horse', 'le cheval'], ['cow', 'la vache'], ['pig', 'le cochon'], ['duck', 'le canard'], ['sheep', 'le mouton'],
    ['tiger', 'le tigre'], ['bear', "l'ours"], ['monkey', 'le singe'], ['frog', 'la grenouille'], ['snake', 'le serpent'],
    ['mouse', 'la souris'], ['rabbit', 'le lapin'], ['bird', "l'oiseau"]];
// Emoji → English word (French instruction), or English word → French.
const enPicture = (list) => (rng) => { const it = pick(rng, list); return say(rng, `En anglais, ${it[0]} se dit…`, it[1], others(rng, list, it).map(x => x[1])); };
const enToFrench = (list) => (rng) => { const it = pick(rng, list); return make(rng, `Que veut dire « ${it[0]} » ?`, it[1], others(rng, list, it).map(x => x[1]), { hear: it[0] }); };
const frToEnglish = (list) => (rng) => { const it = pick(rng, list); return say(rng, `Comment dit-on « ${it[0]} » en anglais ?`, it[1], others(rng, list, it).map(x => x[1])); };
const byLevel = (gens) => (level, rng) => gens[level - 1](rng);

const EN_THINGS = [['📖', 'book'], ['✏️', 'pencil'], ['📏', 'ruler'], ['✂️', 'scissors'], ['🍎', 'apple'], ['🍌', 'banana'],
    ['🥛', 'milk'], ['🍞', 'bread'], ['🧀', 'cheese'], ['🥚', 'egg'], ['🍰', 'cake']];
const EN_FAMILY = [['maman', 'mum'], ['papa', 'dad'], ['le frère', 'brother'], ['la sœur', 'sister'], ['la grand-mère', 'grandma'],
    ['le grand-père', 'grandpa'], ['le bébé', 'baby']];
const EN_SCHOOL = [['le stylo', 'pen'], ['la trousse', 'pencil case'], ['la maîtresse', 'teacher'], ["l'école", 'school'],
    ['le livre', 'book'], ['la règle', 'ruler'], ['le crayon', 'pencil']];
const EN_WORDS_FR = [['bread', 'le pain'], ['milk', 'le lait'], ['cheese', 'le fromage'], ['apple', 'la pomme'], ['egg', "l'œuf"],
    ['brother', 'le frère'], ['sister', 'la sœur'], ['pencil', 'le crayon'], ['ruler', 'la règle'], ['teacher', 'la maîtresse'],
    ['school', "l'école"], ['book', 'le livre']];

const EN_DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const FR_DAYS = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'];
const day = (i) => EN_DAYS[(i + 7) % 7];
function enJours(level, rng) {
    const i = int(rng, 0, 6);
    if (level === 1) return say(rng, `Comment dit-on « ${FR_DAYS[i]} » en anglais ?`, EN_DAYS[i], shuffle(rng, EN_DAYS.filter((_, j) => j !== i)).slice(0, 3));
    if (level === 2) return say(rng, `Quel jour vient après ${EN_DAYS[i]} ?`, day(i + 1), [day(i), day(i - 1), day(i + 2)], { hear: EN_DAYS[i] });
    if (rng() < 0.5) return say(rng, `What day comes before ${EN_DAYS[i]}?`, day(i - 1), [day(i), day(i + 1), day(i - 2)], { hear: `What day comes before ${EN_DAYS[i]}?` });
    return say(rng, `What day comes after ${EN_DAYS[i]}?`, day(i + 1), [day(i), day(i - 1), day(i + 2)], { hear: `What day comes after ${EN_DAYS[i]}?` });
}

const EN_GREETINGS = [['bonjour', 'Hello'], ['au revoir', 'Goodbye'], ['merci', 'Thank you'], ["s'il te plaît", 'Please'],
    ['oui', 'Yes'], ['non', 'No'], ['bonne nuit', 'Good night']];
// [level, sentence or English sentence, answer, wrong answers]
const EN_PHRASES = [
    [2, 'My ___ is Tom.', 'name', 'old', 'am', 'are'], [2, 'I ___ eight years old.', 'am', 'is', 'are', 'have'],
    [2, 'It ___ a cat.', 'is', 'am', 'are', 'have'], [2, 'How ___ are you?', 'old', 'name', 'is', 'my'],
    [2, 'What is your ___?', 'name', 'old', 'am', 'are'], [2, 'I ___ fine, thank you.', 'am', 'is', 'are', 'has'],
    [2, 'You ___ my friend.', 'are', 'am', 'is', 'has'], [2, '___ name is Léa.', 'My', 'I', 'Am', 'Is'],
    [3, 'I am eight.', "J'ai huit ans", 'Il a huit ans', "J'ai neuf ans", "J'ai huit chats"],
    [3, 'My name is Tom.', "Je m'appelle Tom", "Il s'appelle Tom", 'Tom est mon ami'],
    [3, 'It is a dog.', "C'est un chien", "C'est un chat", "J'ai un chien"],
    [3, 'I have a sister.', "J'ai une sœur", "J'ai un frère", 'Il a une sœur'],
    [3, 'How are you?', 'Comment ça va ?', 'Quel âge as-tu ?', 'Où es-tu ?'],
    [3, 'How old are you?', 'Quel âge as-tu ?', 'Comment ça va ?', 'Qui es-tu ?'],
    [3, 'I like milk.', "J'aime le lait", "J'ai du lait", 'Je bois du lait'],
    [3, 'It is red.', "C'est rouge", "C'est vert", "C'est bleu"],
    [3, 'Good morning!', 'Bonjour', 'Bonne nuit', 'Au revoir'],
];
function enPhrases(level, rng) {
    if (level === 1) return frToEnglish(EN_GREETINGS)(rng);
    const [, text, answer, ...wrong] = pick(rng, EN_PHRASES.filter(i => i[0] === level));
    return level === 2 ? make(rng, `Complète : ${text}`, answer, shuffle(rng, wrong), { say: text.replace('___', answer) })
        : make(rng, `« ${text} » veut dire…`, answer, shuffle(rng, wrong), { hear: text });
}

// ---- Le corps et les habits, la météo et les émotions, les mois et les saisons ----

const EN_BODY = [['👁️', 'eye'], ['👂', 'ear'], ['👃', 'nose'], ['👄', 'mouth'], ['✋', 'hand'], ['🦶', 'foot'], ['🦵', 'leg'], ['💪', 'arm'], ['🦷', 'tooth']];
const EN_CLOTHES = [['👖', 'trousers'], ['👗', 'dress'], ['🧦', 'socks'], ['👟👟', 'shoes'], ['🧥', 'coat'], ['🧤', 'gloves'], ['🎩', 'hat'], ['🧣', 'scarf']];
const EN_BODY_FR = [['la tête', 'head'], ['les cheveux', 'hair'], ['le nez', 'nose'], ['la bouche', 'mouth'], ["l'oreille", 'ear'], ["l'œil", 'eye'],
    ['le bras', 'arm'], ['la main', 'hand'], ['la jambe', 'leg'], ['le pied', 'foot'], ['le doigt', 'finger'], ['le genou', 'knee']];
const EN_CLOTHES_FR = [['le pantalon', 'trousers'], ['la robe', 'dress'], ['les chaussettes', 'socks'], ['les chaussures', 'shoes'], ['le manteau', 'coat'],
    ['les gants', 'gloves'], ['le chapeau', 'hat'], ["l'écharpe", 'scarf'], ['la jupe', 'skirt']];
const flip = (list) => list.map(([a, b]) => [b, a]);
// [English sentence with a blank, answer, wrong answers] or [English, French, wrong answers]
const EN_BODY_USE = [
    ['You see with your ___.', 'eyes', 'ears', 'feet', 'knees'], ['You hear with your ___.', 'ears', 'eyes', 'hands', 'legs'], ['You smell with your ___.', 'nose', 'ears', 'arms', 'knees'],
    ['You eat with your ___.', 'mouth', 'nose', 'ears', 'hair'], ['You write with your ___.', 'hand', 'nose', 'ear', 'knee'], ['You walk with your ___.', 'feet', 'eyes', 'ears', 'hair'],
    ['You wear shoes on your ___.', 'feet', 'hands', 'ears', 'arms'], ['You wear a hat on your ___.', 'head', 'foot', 'hand', 'knee'], ['You wear gloves on your ___.', 'hands', 'feet', 'ears', 'knees'],
];
function enCorps(level, rng) {
    const body = rng() < 0.5;
    if (level === 1) return enPicture(body ? EN_BODY : EN_CLOTHES)(rng);
    if (level === 2) return frToEnglish(body ? EN_BODY_FR : EN_CLOTHES_FR)(rng);
    if (rng() < 0.5) return enToFrench(flip(body ? EN_BODY_FR : EN_CLOTHES_FR))(rng);
    const [text, answer, ...wrong] = pick(rng, EN_BODY_USE);
    return make(rng, `Complète : ${text}`, answer, wrong, { say: text.replace('___', answer) });
}

const EN_SKY = [['☀️', "It's sunny"], ['🌧️', "It's raining"], ['☁️', "It's cloudy"], ['❄️', "It's snowing"], ['🌬️', "It's windy"], ['⛈️', "It's stormy"]];
const EN_SKY_FR = [['il y a du soleil', "It's sunny"], ['il pleut', "It's raining"], ['il neige', "It's snowing"], ['il y a du vent', "It's windy"], ['il fait chaud', "It's hot"], ['il fait froid', "It's cold"], ["c'est nuageux", "It's cloudy"]];
// Weather that goes together is never offered as a wrong answer: rain clouds are cloudy too, a sunny day can be hot.
const EN_SKY_NEAR = [["It's raining", "It's cloudy", "It's stormy"], ["It's snowing", "It's cold"], ["It's sunny", "It's hot"], ["It's windy", "It's stormy"], ["It's snowing", "It's cloudy"]];
const skyApart = (list, item) => list.filter(x => x === item || !EN_SKY_NEAR.some(g => g.includes(x[1]) && g.includes(item[1])));
const EN_MOODS = [['😀', 'happy'], ['😢', 'sad'], ['😡', 'angry'], ['😱', 'scared'], ['😴', 'tired']];
const EN_MOODS_FR = [['content', 'happy'], ['triste', 'sad'], ['en colère', 'angry'], ['effrayé', 'scared'], ['fatigué', 'tired']];
const EN_FEEL = [["I'm happy.", 'je suis content'], ["I'm sad.", 'je suis triste'], ["I'm tired.", 'je suis fatigué'], ["I'm hungry.", "j'ai faim"], ["I'm thirsty.", "j'ai soif"], ["I'm angry.", "je suis fâché"]];
function enMeteo(level, rng) {
    if (rng() < 0.4) {
        if (level === 1) return enPicture(EN_MOODS)(rng);
        if (level === 2) return frToEnglish(EN_MOODS_FR)(rng);
        const it = pick(rng, EN_FEEL);
        return make(rng, `« ${it[0]} » veut dire…`, it[1], others(rng, EN_FEEL, it).map(x => x[1]), { hear: it[0] });
    }
    if (level < 3) {
        const list = level === 1 ? EN_SKY : EN_SKY_FR, it = pick(rng, list);
        return say(rng, level === 1 ? `En anglais, ${it[0]} se dit…` : `Comment dit-on « ${it[0]} » en anglais ?`, it[1], others(rng, skyApart(list, it), it).map(x => x[1]));
    }
    const it = pick(rng, EN_SKY_FR);
    return make(rng, `« ${it[1]}. » veut dire…`, it[0], others(rng, skyApart(EN_SKY_FR, it), it).map(x => x[0]), { hear: it[1] });
}

const EN_MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const FR_MONTHS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
const month = (i) => EN_MONTHS[(i + 12) % 12];
const EN_DATES = [['Christmas is in ___.', 'December', 'July', 'March', 'May'], ['Halloween is in ___.', 'October', 'January', 'April', 'June'],
    ['The first month of the year is ___.', 'January', 'December', 'March', 'July'], ['The last month of the year is ___.', 'December', 'January', 'June', 'October']];
const EN_SEASONS = ['spring', 'summer', 'autumn', 'winter'];
const FR_SEASONS = ['le printemps', "l'été", "l'automne", "l'hiver"];
function enSaisons(level, rng) {
    const i = int(rng, 0, 3);
    const wrong = (list, right) => shuffle(rng, list.filter(x => x !== right));
    if (level === 1) return say(rng, `Comment dit-on « ${FR_SEASONS[i]} » en anglais ?`, EN_SEASONS[i], wrong(EN_SEASONS, EN_SEASONS[i]));
    if (level === 2) return make(rng, `Que veut dire « ${EN_SEASONS[i]} » ?`, FR_SEASONS[i], wrong(FR_SEASONS, FR_SEASONS[i]), { hear: EN_SEASONS[i] });
    const next = EN_SEASONS[(i + 1) % 4], ask = `What season comes after ${EN_SEASONS[i]}?`;
    return say(rng, ask, next, wrong(EN_SEASONS, next), { hear: ask });
}
function enMois(level, rng) {
    if (rng() < 0.25) return enSaisons(level, rng);
    const i = int(rng, 0, 11);
    if (level === 1) return say(rng, `Comment dit-on « ${FR_MONTHS[i]} » en anglais ?`, month(i), shuffle(rng, EN_MONTHS.filter((_, j) => j !== i)).slice(0, 3));
    if (level === 2) return say(rng, `Quel mois vient après ${month(i)} ?`, month(i + 1), [month(i), month(i - 1), month(i + 2)], { hear: month(i) });
    if (rng() < 0.3) { const [text, answer, ...wrong] = pick(rng, EN_DATES); return make(rng, `Complète : ${text}`, answer, wrong, { say: text.replace('___', answer) }); }
    const before = rng() < 0.5, ask = `What month comes ${before ? 'before' : 'after'} ${month(i)}?`;
    return say(rng, ask, month(i + (before ? -1 : 1)), [month(i), month(i + (before ? 1 : -1)), month(i + (before ? -2 : 2))], { hear: ask });
}

export const skills = [
    { id: 'en.couleurs', name: 'Les couleurs', levels: 3, gen: enCouleurs },
    { id: 'en.nombres', name: 'Les nombres', levels: 3, gen: enNombres },
    { id: 'en.animaux', name: 'Les animaux', levels: 3, gen: byLevel([enPicture(EN_PETS), enPicture(EN_ANIMALS), enToFrench(EN_ANIMALS_FR)]) },
    { id: 'en.mots', name: 'Famille, école, repas', levels: 3, gen: byLevel([enPicture(EN_THINGS), (rng) => frToEnglish(rng() < 0.5 ? EN_FAMILY : EN_SCHOOL)(rng), enToFrench(EN_WORDS_FR)]) },
    { id: 'en.jours', name: 'Les jours', levels: 3, gen: enJours },
    { id: 'en.phrases', name: 'Petites phrases', levels: 3, gen: enPhrases },
    { id: 'en.corps', name: 'Le corps et les habits', levels: 3, gen: enCorps },
    { id: 'en.meteo', name: 'La météo et les émotions', levels: 3, gen: enMeteo },
    { id: 'en.mois', name: 'Les mois et les saisons', levels: 3, gen: enMois },
];
