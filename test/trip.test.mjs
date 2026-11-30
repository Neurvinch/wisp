import test from 'node:test';
import assert from 'node:assert/strict';
import {SAMPLE, REVISION, istDate, optionsFor, parseTrip, problem} from '../public/trip.mjs';

const day = '2026-11-30';
const baseline = parseTrip(SAMPLE, {}, '', day).patch;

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
