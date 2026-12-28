// npm test: opening hours and booking times
import assert from 'assert'; import { clock, isOpen, isNight, status, times, days, sentence } from '../pages/site/times.js';
const at = s => Date.parse(s + '+05:30');
assert.equal(clock(480), '8 am'); assert.equal(clock(750), '12:30 pm'); assert.equal(clock(0), '12 am');
assert(!isOpen(at('2026-12-29T07:59'))); assert(isOpen(at('2026-12-29T08:00'))); assert(isOpen(at('2026-12-29T22:59'))); assert(!isOpen(at('2026-12-29T23:00')));
assert(isNight(at('2026-12-29T18:00'))); assert(isNight(at('2026-12-29T02:00'))); assert(!isNight(at('2026-12-29T17:59')));
assert.equal(status(at('2026-12-29T09:00')), 'Open now until 11 pm'); assert.equal(status(at('2026-12-29T01:00')), 'Closed now, opens at 8 am');
assert.equal(times(0, at('2026-12-29T01:00'))[0], 480); assert.equal(times(0, at('2026-12-29T12:10'))[0], 780); assert.equal(times(1, at('2026-12-29T22:00')).at(-1), 1290);
assert.equal(times(0, at('2026-12-29T21:30')).length, 0); assert.equal(days(at('2026-12-29T21:30'))[0].label, 'Tomorrow'); assert.equal(days(at('2026-12-29T21:00'))[0].label, 'Today');
// 11:30 at night in India is still the evening before in London: the date must be India's
assert.equal(days(at('2026-12-30T23:30'))[1].label, 'Fri 1 Jan');
assert.equal(sentence('Window seat', 2, 'Friday', 1080), 'Window seat for two, Friday at 6 pm.');
console.log('all good');
