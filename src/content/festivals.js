import { saved } from '../lib/store.js';
import { india } from '../lib/hours.js';

/* Festival looks. None of them shows until it is switched on from the admin board; the words, dates and treats can
   all be changed there. from and to are only filled in where the date is the same every year ("12-15" is 15 December).
   tone: [top, bottom, glow]   falls: what drifts down */
export const looks = [
  { id: 'diwali', name: 'Diwali', title: 'Happy Diwali', text: 'Boxes to share with family, friends and everyone at work. Message us early for large orders.', tone: ['#5a1338', '#a8431f', '#ffb648'], falls: 'petals', cats: ['gifting', 'cookies', 'brownies'] },
  { id: 'rakhi', name: 'Raksha Bandhan', title: 'For your favourite sibling', text: 'Something sweet to go with the rakhi, boxed and ready to give.', tone: ['#7c1747', '#d0603f', '#ffd27a'], falls: 'petals', cats: ['bombolinis', 'gifting', 'cookies'] },
  { id: 'holi', name: 'Holi', title: 'Happy Holi', text: 'Bright treats for a bright day.', tone: ['#5b1b63', '#c8447a', '#5fd0c4'], falls: 'colour', cats: ['cup-cakes', 'petite', 'bombolinis'] },
  { id: 'eid', name: 'Eid', title: 'Eid Mubarak', text: 'Desserts for the table and boxes to take along.', tone: ['#123f3c', '#3f7a5c', '#ffe3a1'], falls: 'stars', cats: ['cheesecakes', 'petite', 'gifting'] },
  { id: 'christmas', name: 'Christmas', title: 'Merry Christmas', text: 'Cakes, cookies and gift boxes for the season.', tone: ['#4d0f1d', '#a3283a', '#ffe9d6'], falls: 'snow', cats: ['cakes', 'cookies', 'gifting'], from: '12-10', to: '12-25' },
  { id: 'newyear', name: 'New Year', title: 'Happy New Year', text: 'Start the year with cake.', tone: ['#2f1a3c', '#8a4a52', '#ffdf9a'], falls: 'stars', cats: ['cakes', 'petite', 'jar-cakes'], from: '12-26', to: '01-02' },
  { id: 'valentine', name: 'Valentine’s Day', title: 'Say it with cake', text: 'A cake for two, or a box for someone who deserves one.', tone: ['#7b0f2f', '#d85f78', '#ffc4cf'], falls: 'hearts', cats: ['cakes', 'cheesecakes', 'gifting'], from: '02-05', to: '02-14' },
  { id: 'mother', name: 'Mother’s Day', title: 'For Mum', text: 'Her favourite, with a note from you on top.', tone: ['#7d2f52', '#dc8f97', '#ffe1da'], falls: 'petals', cats: ['cheesecakes', 'tea-cakes', 'cup-cakes'] },
];

const all = (s) => looks.map((l) => ({ ...l, ...s.fest?.[l.id] }));
export const festivals = (s = saved()) => all(s);

// Is today inside its dates? A range may run over New Year.
export function inDates({ from, to }, today = india().date.slice(5)) {
  if (!from || !to) return true;
  return from <= to ? today >= from && today <= to : today >= from || today <= to;
}
export const festivalNow = (s = saved()) => all(s).find((f) => f.on && inDates(f));
