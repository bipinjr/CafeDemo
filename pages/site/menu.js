// The menu. Change names, words and prices here; every page reads this one list.
// m: which 3D dish, a/b: the page colours behind it, ink: letters that stay readable on them
export const MENU = [
  { k: 'latte', m: 'latte', name: 'Iced jaggery latte', p: 220, say: 'Double shot, cold milk, jaggery syrup. Stir it or don’t.', in: ['Jaggery milk', 'Double espresso', 'Clear ice', 'Chikmagalur beans'], a: '#ff5c98', b: '#ff7dad' },
  { k: 'matcha', m: 'matcha', name: 'Strawberry matcha', p: 290, say: 'Crushed strawberry at the bottom, cream, then matcha poured last.', in: ['Strawberry', 'Whisked matcha', 'Clear ice', 'Oat cream'], a: '#8fb63f', b: '#a3c659' },
  { k: 'tonic', m: 'tonic', name: 'Orange espresso tonic', p: 260, say: 'Tonic, orange and a shot floated on top. Sharp and cold.', in: ['Orange tonic', 'Floated espresso', 'Clear ice', 'Fresh orange'], a: '#ff9226', b: '#ffa748' },
  { k: 'burger', m: 'burger', name: 'Double smash burger', p: 390, say: 'Two crisp patties, two slices of cheese, tomato, butter bun.', in: [], a: '#ff6a4d', b: '#ff8066' },
  { k: 'flatwhite', m: 'flatwhite', name: 'Flat white', p: 190, say: 'Short, strong, with silky milk.', in: [], a: '#e9b27a', b: '#f0c090' },
  { k: 'pour', m: 'pour', name: 'Pour over', p: 240, say: 'One farm at a time. Ask what’s on today.', in: [], a: '#7fc4c9', b: '#95d1d5' },
  { k: 'croissant', m: 'croissant', name: 'Butter croissant', p: 180, say: 'Three days of folding, gone in a minute.', in: [], a: '#f6bd45', b: '#f9ca66' },
  { k: 'cheesecake', m: 'cheesecake', name: 'Burnt cheesecake', p: 290, say: 'Dark on top, barely set in the middle.', in: [], a: '#c9a2f2', b: '#d6b6f6' },
];
export const SECRET = { k: 'two', m: 'flatwhite', name: 'One pour, two tumblers', p: 120, say: 'A strong coffee split between two people and one saucer.', in: [], a: '#ff5c98', b: '#ff7dad' };
export const dish = k => k === 'two' ? SECRET : MENU.find(d => d.k === k);
