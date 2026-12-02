// BLENDSMITH — the word list: every blend is a real portmanteau with its two
// parent words and a one-line clue. `a` and `b` are the parents, `word` is the
// blend a player forges from them. All 36 are common English portmanteaus.
export const WORDS = [
  { a: 'SMOKE', b: 'FOG', word: 'SMOG', clue: 'hazy air hanging over a city' },
  { a: 'BREAKFAST', b: 'LUNCH', word: 'BRUNCH', clue: 'a late-morning meal' },
  { a: 'MOTOR', b: 'HOTEL', word: 'MOTEL', clue: 'a roadside inn for drivers' },
  { a: 'IPOD', b: 'BROADCAST', word: 'PODCAST', clue: 'a show you download and hear' },
  { a: 'WEB', b: 'SEMINAR', word: 'WEBINAR', clue: 'a class held on the internet' },
  { a: 'GLAMOROUS', b: 'CAMPING', word: 'GLAMPING', clue: 'luxury tents under the stars' },
  { a: 'FRIEND', b: 'ENEMY', word: 'FRENEMY', clue: 'a pal you cannot quite trust' },
  { a: 'BROTHER', b: 'ROMANCE', word: 'BROMANCE', clue: 'a very close male friendship' },
  { a: 'CHILL', b: 'RELAX', word: 'CHILLAX', clue: 'calm down and unwind' },
  { a: 'GIANT', b: 'ENORMOUS', word: 'GINORMOUS', clue: 'really, really huge' },
  { a: 'INFORMATION', b: 'COMMERCIAL', word: 'INFOMERCIAL', clue: 'an ad that teaches while it sells' },
  { a: 'NET', b: 'ETIQUETTE', word: 'NETIQUETTE', clue: 'good manners online' },
  { a: 'WORK', b: 'ALCOHOLIC', word: 'WORKAHOLIC', clue: 'someone hooked on the job' },
  { a: 'STAY', b: 'VACATION', word: 'STAYCATION', clue: 'a holiday spent at home' },
  { a: 'SPOON', b: 'FORK', word: 'SPORK', clue: 'one utensil, two jobs' },
  { a: 'MOCK', b: 'DOCUMENTARY', word: 'MOCKUMENTARY', clue: 'a fake film about real life' },
  { a: 'COSTUME', b: 'PLAY', word: 'COSPLAY', clue: 'dressing up as a character' },
  { a: 'EDUCATION', b: 'ENTERTAINMENT', word: 'EDUTAINMENT', clue: 'learning that feels like fun' },
  { a: 'ADVERTISEMENT', b: 'EDITORIAL', word: 'ADVERTORIAL', clue: 'an ad dressed as an article' },
  { a: 'GUESS', b: 'ESTIMATE', word: 'GUESSTIMATE', clue: 'a rough number, off the cuff' },
  { a: 'CHUCKLE', b: 'SNORT', word: 'CHORTLE', clue: 'a laugh that snorts' },
  { a: 'LABRADOR', b: 'POODLE', word: 'LABRADOODLE', clue: 'a friendly curly-coated dog' },
  { a: 'BRIDE', b: 'GODZILLA', word: 'BRIDEZILLA', clue: 'a wedding planner’s nightmare' },
  { a: 'SHOP', b: 'ALCOHOLIC', word: 'SHOPAHOLIC', clue: 'someone who cannot stop buying' },
  { a: 'TELEVISION', b: 'EVANGELIST', word: 'TELEVANGELIST', clue: 'a preacher on the small screen' },
  { a: 'DOCUMENTARY', b: 'DRAMA', word: 'DOCUDRAMA', clue: 'a true story, acted out' },
  { a: 'FANTASTIC', b: 'FABULOUS', word: 'FANTABULOUS', clue: 'wonderful beyond words' },
  { a: 'HAZARDOUS', b: 'MATERIALS', word: 'HAZMAT', clue: 'dangerous goods, handled with care' },
  { a: 'MALICIOUS', b: 'SOFTWARE', word: 'MALWARE', clue: 'code that is up to no good' },
  { a: 'HUNGRY', b: 'ANGRY', word: 'HANGRY', clue: 'mad because you skipped lunch' },
  { a: 'EMOTION', b: 'ICON', word: 'EMOTICON', clue: 'a smiley made of punctuation' },
  { a: 'BIOGRAPHICAL', b: 'PICTURE', word: 'BIOPIC', clue: 'a life story on film' },
  { a: 'SITUATION', b: 'COMEDY', word: 'SITCOM', clue: 'a funny show about everyday life' },
  { a: 'ROMANTIC', b: 'COMEDY', word: 'ROMCOM', clue: 'love, with laughs' },
  { a: 'VIDEO', b: 'BLOG', word: 'VLOG', clue: 'a diary you watch' },
  { a: 'CROISSANT', b: 'DONUT', word: 'CRONUT', clue: 'a flaky fried pastry' },
];

// A tiny deterministic RNG so ?shot= screenshots are stable for a given seed.
export function mulberry32(seed) {
  let t = seed >>> 0;
  return function () {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), t | 1);
    r ^= r + Math.imul(r ^ (r >>> 7), r | 61);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

// Pick `count` distinct blends in a shuffled order, using `rand`.
export function pickRounds(rand, count) {
  const pool = WORDS.slice();
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, count);
}

// The tile rack for one blend: its letters, shuffled, plus two decoy letters
// that are not in the blend. `rand` drives the shuffle.
export function makeRack(word, rand) {
  const letters = word.split('');
  const decoys = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').filter((c) => !letters.includes(c));
  for (let i = decoys.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [decoys[i], decoys[j]] = [decoys[j], decoys[i]];
  }
  const rack = letters.concat(decoys.slice(0, 2));
  for (let i = rack.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [rack[i], rack[j]] = [rack[j], rack[i]];
  }
  return rack;
}
