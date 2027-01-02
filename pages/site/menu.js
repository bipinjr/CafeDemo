// The menu. Change names, words and prices here; every page reads this one list.
// Its clip or photo is pages/site/dish/<k>, made by tools/dishes.py. still: a photo only. once: plays through and stops. alt: what the picture shows
// m, in, a, b: for the older 3D pages, they go when those pages do
export const MENU = [
  { k: 'latte', m: 'latte', alt: 'A tall glass of iced latte with a glass straw', name: 'Iced jaggery latte', p: 220, say: 'Double shot, cold milk, jaggery syrup. Stir it or don’t.', in: ['Jaggery milk', 'Double espresso', 'Clear ice', 'Chikmagalur beans'], a: '#ff5c98', b: '#ff7dad' },
  { k: 'matcha', m: 'matcha', alt: 'Strawberry, milk and matcha in layers, a strawberry on top', name: 'Strawberry matcha', p: 290, say: 'Crushed strawberry at the bottom, cream, then matcha poured last.', in: ['Strawberry', 'Whisked matcha', 'Clear ice', 'Oat cream'], a: '#8fb63f', b: '#a3c659' },
  { k: 'tonic', m: 'tonic', still: true, alt: 'Dark espresso floating on clear tonic with a slice of lemon', name: 'Espresso tonic', p: 260, say: 'A double shot floated on cold tonic, with lemon. Sharp.', in: ['Orange tonic', 'Floated espresso', 'Clear ice', 'Fresh orange'], a: '#ff9226', b: '#ffa748' },
  { k: 'burger', m: 'burger', alt: 'A cheeseburger in a shiny sesame bun', name: 'Cheeseburger', p: 340, say: 'One thick patty, melted cheese, a toasted sesame bun.', in: [], a: '#ff6a4d', b: '#ff8066' },
  { k: 'flatwhite', m: 'flatwhite', once: true, alt: 'Milk poured into a clay cup of espresso', name: 'Flat white', p: 190, say: 'Short, strong, with silky milk.', in: [], a: '#e9b27a', b: '#f0c090' },
  { k: 'pour', m: 'pour', alt: 'Coffee dripping through a paper filter onto ice', name: 'Iced pour over', p: 240, say: 'Brewed straight onto ice, one farm at a time. Ask what’s on today.', in: [], a: '#7fc4c9', b: '#95d1d5' },
  { k: 'croissant', m: 'croissant', once: true, alt: 'Warm chocolate poured over a croissant', name: 'Chocolate croissant', p: 210, say: 'Three days of folding, then warm chocolate poured at your table.', in: [], a: '#f6bd45', b: '#f9ca66' },
  { k: 'cheesecake', m: 'cheesecake', still: true, alt: 'A slice of burnt cheesecake with berry sauce', name: 'Burnt cheesecake', p: 290, say: 'Dark on top, barely set in the middle, berry sauce on the side.', in: [], a: '#c9a2f2', b: '#d6b6f6' },
];
export const SECRET = { k: 'two', m: 'flatwhite', name: 'One pour, two tumblers', p: 120, say: 'A strong coffee split between two people and one saucer.', in: [], a: '#ff5c98', b: '#ff7dad' };
export const dish = k => k === 'two' ? SECRET : MENU.find(d => d.k === k);
