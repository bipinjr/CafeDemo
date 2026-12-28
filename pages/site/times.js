// Opening hours and booking times, always in Bangalore time. No page code here, so tools/test.mjs can check it.
export const OPEN = 8, CLOSE = 23, LANTERNS = 18;
const DAY = 864e5, IST = 5.5 * 36e5; // India has one time zone and never changes its clocks
const D = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], M = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const N = ['none', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'];

export const word = n => N[n];
export const clock = m => { const h = Math.floor(m / 60), r = m % 60; return `${h % 12 || 12}${r ? ':' + String(r).padStart(2, '0') : ''} ${h < 12 ? 'am' : 'pm'}`; };
export const minutes = now => Math.floor((now + IST) % DAY / 6e4);
export const isOpen = now => { const m = minutes(now); return m >= OPEN * 60 && m < CLOSE * 60; };
export const isNight = now => { const h = minutes(now) / 60; return h >= LANTERNS || h < 6; };
export const status = now => isOpen(now) ? `Open now until ${clock(CLOSE * 60)}` : `Closed now, opens at ${clock(OPEN * 60)}`;

// half hours from opening to 90 minutes before closing; today only from half an hour ahead
export function times(day, now) {
  const from = day === 0 ? minutes(now) + 30 : 0, out = [];
  for (let m = OPEN * 60; m <= CLOSE * 60 - 90; m += 30) if (m >= from) out.push(m);
  return out;
}
// the next 14 days that still have a free time
export function days(now) {
  return Array.from({ length: 14 }, (_, i) => {
    const d = new Date(now + IST + i * DAY), full = D[d.getUTCDay()];
    return { i, label: i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : `${full.slice(0, 3)} ${d.getUTCDate()} ${M[d.getUTCMonth()]}`, said: i === 0 ? 'today' : i === 1 ? 'tomorrow' : i < 7 ? full : `${full} ${d.getUTCDate()} ${M[d.getUTCMonth()]}` };
  }).filter(d => times(d.i, now).length);
}
export const sentence = (table, people, day, time) => `${table} for ${word(people)}, ${day} at ${clock(time)}.`;
