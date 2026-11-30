import test from 'node:test';
import assert from 'node:assert/strict';
import {SAMPLE, REVISION, TAMIL_SAMPLE, TAMIL_REVISION, istDate, optionsFor, parseTrip, problem} from '../public/trip.mjs';

const day = '2026-11-30';
const baseline = parseTrip(SAMPLE, {}, '', day).patch;

test('parses a Chennai plan in Tamil and estimates both Chennai routes', () => {
  const {patch: trip, doubts} = parseTrip(TAMIL_SAMPLE, {}, '', day);
  assert.deepEqual(doubts, {});
  assert.deepEqual(trip, {
    origin: 'Chennai', people: 6, places: ['Puducherry', 'Mahabalipuram'], budget: 6000,
    departure: '2026-12-04', departureTime: 'morning', returnDate: '2026-12-06', returnTime: 'evening'
  });
  assert.equal(problem(trip), '');
  const options = optionsFor(trip);
  assert.match(options[0].transport, /Puducherry from Chennai/);
  assert.match(options[1].stay, /2 nights/);
  assert.match(options[1].itinerary[0].detail, /Shore Temple/);
  assert.equal(options[0].cost, 900 + 2 * 1100 + 3 * 850 + 300);
  assert.deepEqual(parseTrip(TAMIL_REVISION, trip, '', day).patch, {
    departure: '2026-12-05', departureTime: 'morning', budget: 5000
  });
  assert.deepEqual(parseTrip('பத்து நாட்கள்', trip, 'returnDate', day).patch, {returnDate: '2026-12-13'});
  assert.deepEqual(parseTrip('௬ பேர்', trip, 'people', day).patch, {people: 6});
  assert.deepEqual(parseTrip('ஒருவருக்கு ஐந்தாயிரம் அல்லது ஆறாயிரம் ரூபாய்', trip, 'budget', day).doubts,
    {budget: [5000, 6000]});
});

test('changes the route pair with the city and keeps older Delhi-area polls valid', () => {
  const {patch} = parseTrip('Chennai', baseline, '', day);
  assert.deepEqual(patch, {origin: 'Chennai', places: ['Puducherry', 'Mahabalipuram']});
  assert.equal(problem({...baseline, ...patch}), '');
  assert.equal(problem({...baseline, origin: 'Chennai'}), 'places');
  assert.equal(problem({...baseline, origin: 'Noida'}), '');
});

test('accepts ten-day plans, dates every day, and scales lodging and daily costs', () => {
  const trip = {...baseline, returnDate: '2026-12-13'};
  assert.equal(problem(trip), '');
  for (const option of optionsFor(trip)) {
    assert.equal(option.itinerary.length, 10);
    assert.equal(option.itinerary.at(-1).date, '2026-12-13');
    assert.match(option.stay, /8 nights/);
  }
  assert.deepEqual(parseTrip('for ten days', baseline, 'returnDate', day).patch, {returnDate: '2026-12-13'});
  assert.deepEqual(parseTrip('10 din', baseline, 'returnDate', day).patch, {returnDate: '2026-12-13'});
  assert.deepEqual(parseTrip('ten nights', baseline, 'returnDate', day).patch, {returnDate: '2026-12-14'});
  assert.equal(optionsFor(trip)[0].cost, 1700 + 8 * 850 + 9 * 650 + 350);
  assert.equal(problem({...trip, returnDate: '2026-12-03'}), 'returnDate');
});

test('groups flexible days on long trips while keeping the actual return date and cost', () => {
  const trip = {...baseline, returnDate: '2027-01-13'};
  assert.equal(problem(trip), '');
  const [option] = optionsFor(trip);
  assert.equal(option.itinerary.at(-2).endDate, '2027-01-12');
  assert.equal(option.itinerary.at(-1).date, '2027-01-13');
  assert.match(option.stay, /39 nights/);
  assert.equal(option.cost, 1700 + 39 * 850 + 40 * 650 + 350);
});

test('reads the demo transcript and keeps the weekend in IST', () => {
  assert.equal(istDate(new Date('2026-11-29T19:00:00Z')), day);
  assert.deepEqual(baseline, {
    origin: 'Delhi', people: 6, places: ['Rishikesh', 'Jaipur'], budget: 6000,
    departure: '2026-12-04', departureTime: 'night', returnDate: '2026-12-06'
  });
  assert.equal(problem(baseline), '');
  assert.deepEqual(optionsFor(baseline).map(option => option.cost), [4200, 4300]);
});

test('handles common Indian-English and Hindi variations', () => {
  const spoken = 'Dilli se chhe log, Friday raat nikalna hai, Sunday shaam wapas, six thousand per person, Hrishikesh ya Jaypur';
  const hindi = 'दिल्ली से छह लोग, शुक्रवार रात निकलना है, रविवार शाम वापस, छह हजार रुपये प्रति व्यक्ति, ऋषिकेश या जयपुर';
  for (const phrase of [spoken, hindi, spoken.replace('chhe log', 'six people')]) {
    assert.deepEqual(parseTrip(phrase, {}, '', day).patch, {...baseline, returnTime: 'evening'});
  }
});

test('merges a spoken revision and refreshes the estimated itineraries', () => {
  const {patch} = parseTrip(REVISION, baseline, '', day);
  assert.deepEqual(patch, {departure: '2026-12-05', departureTime: 'morning', budget: 5000});
  const revised = {...baseline, ...patch};
  assert.equal(problem(revised), '');
  assert.equal(optionsFor(revised)[0].itinerary.length, 2);
});

test('asks for missing dates and leaves disputed amounts for confirmation', () => {
  const partial = parseTrip('Delhi se six log Friday night, Rishikesh ya Jaipur, ₹5,000 ya ₹6,000', {}, '', day);
  assert.deepEqual(partial.doubts.budget, [5000, 6000]);
  assert.equal(partial.patch.budget, undefined);
  assert.equal(problem(partial.patch), 'returnDate');
  assert.deepEqual(parseTrip('Sunday evening', partial.patch, 'returnDate', day).patch, {
    returnDate: '2026-12-06', returnTime: 'evening'
  });
  assert.deepEqual(parseTrip('5,000 rupees', partial.patch, 'budget', day).patch, {budget: 5000});
});

test('assigns two weekdays even with English return cues between them', () => {
  const {patch} = parseTrip('Leave on Friday night and return Sunday evening', {}, '', day);
  assert.deepEqual(patch, {
    departure: '2026-12-04', departureTime: 'night', returnDate: '2026-12-06', returnTime: 'evening'
  });
});
