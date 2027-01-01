/** Functions, their names, and which ones people usually hold. */
export const FN = {
  roka: ['Roka', 'रोका'],
  engagement: ['Engagement', 'सगाई'],
  mehendi: ['Mehendi', 'मेहंदी'],
  haldi: ['Haldi', 'हल्दी'],
  sangeet: ['Sangeet', 'संगीत'],
  cocktail: ['Cocktail', 'कॉकटेल'],
  wedding: ['Wedding', 'विवाह'],
  pheras: ['Pheras', 'फेरे'],
  muhurtham: ['Muhurtham', 'मुहूर्तम'],
  nikah: ['Nikah', 'निकाह'],
  walima: ['Walima', 'वलीमा'],
  anandkaraj: ['Anand Karaj', 'आनंद कारज'],
  ceremony: ['Wedding ceremony', 'विवाह समारोह'],
  reception: ['Reception', 'रिसेप्शन'],
  party: ['Party', 'पार्टी'],
  cake: ['Cake cutting', 'केक'],
  dinner: ['Dinner', 'डिनर'],
  lunch: ['Lunch', 'भोज'],
  puja: ['Puja', 'पूजा'],
  godhbharai: ['Godh Bharai', 'गोद भराई'],
  naming: ['Naming ceremony', 'नामकरण'],
  grihapravesh: ['Griha Pravesh', 'गृह प्रवेश'],
}
export const fnName = (f, l) => f.name || FN[f.kind]?.[l === 'hi' ? 1 : 0] || (l === 'hi' ? 'कार्यक्रम' : 'Function')
export const KINDS = ['wedding', 'engagement', 'birthday', 'anniversary', 'baby', 'housewarming', 'puja', 'party']
export const KIND = {
  wedding: ['Wedding', 'शादी'],
  engagement: ['Engagement', 'सगाई'],
  birthday: ['Birthday', 'जन्मदिन'],
  anniversary: ['Anniversary', 'सालगिरह'],
  baby: ['Baby', 'नन्हा मेहमान'],
  housewarming: ['Housewarming', 'गृह प्रवेश'],
  puja: ['Puja', 'पूजा'],
  party: ['Party', 'पार्टी'],
}
/** Which kinds need a second name, and which may have one. */
export const TWO = {
  wedding: 'must',
  engagement: 'must',
  anniversary: 'must',
  baby: 'may',
  housewarming: 'may',
  puja: 'no',
  birthday: 'no',
  party: 'may',
}
/** Sets of functions to start from: [function, days from the main one]. The first set is the default, the function at day 0 without a third entry is the main one. */
export const SETS = {
  wedding: {
    north: [
      ['mehendi', -2],
      ['haldi', -1],
      ['sangeet', -1],
      ['wedding', 0, 1],
      ['reception', 1],
    ],
    south: [
      ['engagement', -1],
      ['muhurtham', 0, 1],
      ['reception', 0],
    ],
    nikah: [
      ['mehendi', -1],
      ['nikah', 0, 1],
      ['walima', 1],
    ],
    sikh: [
      ['sangeet', -1],
      ['anandkaraj', 0, 1],
      ['lunch', 0],
    ],
    church: [
      ['ceremony', 0, 1],
      ['reception', 0],
    ],
    one: [['wedding', 0, 1]],
  },
  engagement: { one: [['engagement', 0, 1]] },
  birthday: { one: [['party', 0, 1]] },
  anniversary: { one: [['dinner', 0, 1]] },
  baby: {
    shower: [['godhbharai', 0, 1]],
    naming: [
      ['naming', 0, 1],
      ['lunch', 0],
    ],
  },
  housewarming: {
    one: [
      ['grihapravesh', 0, 1],
      ['lunch', 0],
    ],
  },
  puja: {
    one: [
      ['puja', 0, 1],
      ['lunch', 0],
    ],
  },
  party: { one: [['party', 0, 1]] },
}
/** What the "add" row offers for each kind. */
export const OFFER = {
  wedding: [
    'roka',
    'engagement',
    'mehendi',
    'haldi',
    'sangeet',
    'cocktail',
    'wedding',
    'pheras',
    'muhurtham',
    'nikah',
    'walima',
    'anandkaraj',
    'ceremony',
    'reception',
    'puja',
    'lunch',
    'dinner',
  ],
  engagement: ['engagement', 'roka', 'puja', 'cocktail', 'lunch', 'dinner'],
  birthday: ['party', 'cake', 'puja', 'lunch', 'dinner'],
  anniversary: ['dinner', 'party', 'puja', 'cake', 'lunch'],
  baby: ['godhbharai', 'naming', 'puja', 'lunch', 'dinner'],
  housewarming: ['grihapravesh', 'puja', 'lunch', 'dinner', 'party'],
  puja: ['puja', 'lunch', 'dinner'],
  party: ['party', 'cocktail', 'dinner', 'lunch', 'cake'],
}
/** "Kabir and Riya's wedding" */
export function title(d, l = 'en') {
  const two = d.b ? (l === 'hi' ? `${d.a} और ${d.b}` : `${d.a} & ${d.b}`) : d.a
  if (l === 'hi')
    return {
      wedding: `${two} की शादी`,
      engagement: `${two} की सगाई`,
      birthday: `${two} का जन्मदिन`,
      anniversary: `${two} की सालगिरह`,
      baby: `${two} के नन्हे मेहमान का जश्न`,
      housewarming: `${two} का गृह प्रवेश`,
      puja: `${two} के यहाँ पूजा`,
      party: `${two} की पार्टी`,
    }[d.kind]
  return {
    wedding: `${two}’s wedding`,
    engagement: `${two}’s engagement`,
    birthday: `${two}’s birthday`,
    anniversary: `${two}’s anniversary`,
    baby: `${two}’s baby celebration`,
    housewarming: `${two}’s housewarming`,
    puja: `Puja with ${two}`,
    party: `${two}’s party`,
  }[d.kind]
}
