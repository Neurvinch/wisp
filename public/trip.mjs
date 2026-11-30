export const SAMPLE = 'Delhi se six log hain, is Friday raat nikalna hai, Sunday tak wapas. Six thousand per person. Rishikesh ya Jaipur?';
export const REVISION = 'Saturday morning niklenge, budget ₹5,000 kar do.';
export const destinations = ['Rishikesh', 'Jaipur'];
export const money = amount => '₹' + Number(amount).toLocaleString('en-IN');
export const fields = {
  origin: 'Starting city', people: 'Travellers', departure: 'Departure date',
  departureTime: 'Departure time', returnDate: 'Return date',
  returnTime: 'Return by', budget: 'Budget per person', places: 'Destinations'
};
export const times = ['', 'early morning', 'morning', 'afternoon', 'evening', 'night', 'any time'];
const day = 86400000;
const weekdays = [
  /sunday|ravivaar|ravivar|रविवार/u, /monday|somvaar|somvar|सोमवार/u,
  /tuesday|mangalvaar|mangalvar|मंगलवार/u, /wednesday|budhvaar|budhvar|बुधवार/u,
  /thursday|guruvaar|guruvar|गुरुवार/u, /friday|shukravaar|shukravar|शुक्रवार/u,
  /saturday|shanivaar|shanivar|शनिवार/u
];
const datePattern = /\d{4}-\d{2}-\d{2}|sunday|ravivaar|ravivar|रविवार|monday|somvaar|somvar|सोमवार|tuesday|mangalvaar|mangalvar|मंगलवार|wednesday|budhvaar|budhvar|बुधवार|thursday|guruvaar|guruvar|गुरुवार|friday|shukravaar|shukravar|शुक्रवार|saturday|shanivaar|shanivar|शनिवार|\btomorrow\b|\btoday\b|\bkal\b|कल|आज/gu;
const matchTime = value => {
  if (/early morning|subah jaldi|सुबह जल्दी/u.test(value)) return 'early morning';
  if (/morning|subah|savere|सुबह|सवेरे/u.test(value)) return 'morning';
  if (/afternoon|dopahar|दोपहर/u.test(value)) return 'afternoon';
  if (/evening|shaam|शाम/u.test(value)) return 'evening';
  if (/night|raat|रात/u.test(value)) return 'night';
  if (/\bany time\b|kabhi bhi|कभी भी/u.test(value)) return 'any time';
  return '';
};
const numberWords = [
  'zero|shunya|शून्य', 'one|ek|एक', 'two|do|दो', 'three|teen|तीन',
  'four|chaar|char|चार', 'five|paanch|panch|पांच|पाँच', 'six|chhe|chhah|cheh|chah|che|छह|छः',
  'seven|saat|सात', 'eight|aath|आठ', 'nine|nau|नौ', 'ten|das|दस',
  'eleven|gyarah|ग्यारह', 'twelve|barah|बारह'
];
const number = '(?:[0-9][0-9,]*|' + numberWords.join('|') + ')';
const amount = '(' + number + ')(?:\\s*(thousand|hazaar|hazar|हजार|हज़ार|k))?';
const parseNumber = value => /^[0-9]/u.test(value) ? Number(value.replaceAll(',', ''))
  : numberWords.findIndex(group => group.split('|').includes(value));
const normalize = value => value.normalize('NFC').toLowerCase()
  .replace(/[०-९]/gu, digit => String(digit.charCodeAt(0) - 0x966));
const start = '(?<![\\p{L}\\p{N}])';
const end = '(?![\\p{L}\\p{N}])';
const moneyPattern = new RegExp(start + amount + '\\s*(?:rupees?|rupaye|रुपये|रुपए)?\\s*(?:per (?:person|head)|each|prati vyakti|प्रति व्यक्ति|हर (?:व्यक्ति|इंसान))' + end, 'giu');
const currencyPattern = new RegExp(start + amount + '\\s*(?:rupees?|rupaye|रुपये|रुपए)' + end, 'giu');
const budgetPattern = new RegExp('(?:₹\\s*|(?:budget|बजट)\\s*(?:of|is|hai|है|:)?\\s*(?:₹\\s*)?)' + amount + end, 'giu');
const scalePattern = new RegExp(start + '(' + number + ')\\s*(thousand|hazaar|hazar|हजार|हज़ार|k)' + end, 'giu');
const countPattern = new RegExp(start + '(' + number + ')\\s*(?:log(?:on)?|people|persons?|travell?ers?|friends|members|लोग(?:ों)?|दोस्त|जने)' + end, 'iu');
const durationPattern = new RegExp(start + '(' + number + ')\\s*[- ]?\\s*(days?|din|दिन|nights?|raatein|raat|रातें|रात)' + end, 'iu');
const originNames = [
  ['Delhi', /\b(?:new delhi|delhi|dilli)\b|दिल्ली/u],
  ['Gurugram', /\b(?:gurgaon|gurugram)\b|गुरुग्राम|गुड़गांव/u],
  ['Noida', /\bnoida\b|नोएडा/u]
];
export function istDate(now = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
}
function isoDate(value) {
  return new Date(value).toISOString().slice(0, 10);
}
function validDate(value) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && Number.isFinite(Date.parse(value)) && isoDate(value) === value;
}
function resolveDate(word, base, next) {
  if (validDate(word)) return word;
  const timestamp = Date.parse(base);
  if (/tomorrow|kal|कल/u.test(word)) return isoDate(timestamp + day);
  if (/today|आज/u.test(word)) return base;
  const weekday = weekdays.findIndex(pattern => pattern.test(word));
  if (weekday === -1) return '';
  const offset = (weekday - new Date(timestamp).getUTCDay() + 7) % 7;
  return isoDate(timestamp + (next ? offset || 7 : offset) * day);
}
export function dateLabel(value) {
  return validDate(value) ? new Intl.DateTimeFormat('en-IN', {
    weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC'
  }).format(new Date(value)) : '';
}
export function parseTrip(raw, previous = {}, focus = '', today = istDate()) {
  const input = normalize(raw);
  const patch = {};
  const doubts = {};
  const origin = originNames.find(([, pattern]) => pattern.test(input));
  if (origin) patch.origin = origin[0];
  const group = input.match(countPattern);
  if (group) patch.people = parseNumber(group[1]);
  else if (focus === 'people' && parseNumber(input.trim()) > 0) patch.people = parseNumber(input.trim());

  const options = [];
  if (/rishi\s?kesh|hrishi\s?kesh|ऋषिकेश|रिषिकेश|रिशिकेश/u.test(input)) options.push('Rishikesh');
  if (/jai\s?pur|jey\s?pur|jay\s?pur|जयपुर/u.test(input)) options.push('Jaipur');
  if (options.length) patch.places = options.length === 2 ? options
    : [...new Set([...(previous.places ?? []), ...options])];

  const amounts = [moneyPattern, budgetPattern, currencyPattern, scalePattern].flatMap(pattern =>
    [...input.matchAll(pattern)].map(match => parseNumber(match[1]) * (match[2] ? 1000 : 1))
  );
  if (amounts.length && /\bya\b|\bor\b|या/u.test(input)) {
    const alternative = input.match(new RegExp('(?:\\bya\\b|\\bor\\b|या)\\s*(?:₹\\s*)?' + amount + end, 'iu'));
    if (alternative) amounts.push(parseNumber(alternative[1]) * (alternative[2] ? 1000 : 1));
    const first = input.match(new RegExp(start + amount + '\\s*(?:\\bya\\b|\\bor\\b|या)', 'iu'));
    if (first) amounts.push(parseNumber(first[1]) * (first[2] ? 1000 : 1));
  }
  if (!amounts.length && focus === 'budget' && parseNumber(input.trim()) > 0) amounts.push(parseNumber(input.trim()));
  const uniqueAmounts = [...new Set(amounts)];
  if (uniqueAmounts.length > 1) doubts.budget = uniqueAmounts;
  if (uniqueAmounts.length === 1) patch.budget = uniqueAmounts[0];

  const duration = input.match(durationPattern);
  const dateInput = duration
    ? input.slice(0, duration.index) + ' '.repeat(duration[0].length) + input.slice(duration.index + duration[0].length)
    : input;
  const dates = [...dateInput.matchAll(datePattern)];
  dates.forEach((match, index) => {
    const prefix = dateInput.slice(Math.max(0, match.index - 18), match.index);
    const suffix = dateInput.slice(match.index + match[0].length, dates[index + 1]?.index);
    const returning = index > 0 || (dates.length === 1 && (
      focus === 'returnDate' || focus === 'returnTime'
      || /wapas|vaapas|वापस|return|back|\btak\b|तक/u.test(suffix + ' ' + prefix)
    ));
    const key = returning ? 'returnDate' : 'departure';
    const base = returning ? (patch.departure || previous.departure || today) : today;
    const resolved = resolveDate(match[0], base, /next\s+$|agle\s+$|अगले\s+$/u.test(prefix));
    if (resolved) patch[key] = resolved;
    const period = matchTime(suffix);
    if (period) patch[returning ? 'returnTime' : 'departureTime'] = period;
  });
  if (!dates.length) {
    const period = matchTime(dateInput);
    if (period) patch[focus === 'returnTime' || /wapas|वापस|return|back/u.test(input) ? 'returnTime' : 'departureTime'] = period;
  }
  const departure = patch.departure || previous.departure;
  if (duration && !patch.returnDate && validDate(departure)) {
    const count = parseNumber(duration[1]);
    const nights = count - Number(/^(?:days?|din|दिन)$/u.test(duration[2]));
    const endDate = new Date(Date.parse(departure) + nights * day);
    if (nights >= 0 && Number.isFinite(endDate.getTime()) && endDate.getUTCFullYear() <= 9999) {
      patch.returnDate = isoDate(endDate);
    }
  }
  return {patch, doubts};
}
export function tripDays(trip) {
  return (Date.parse(trip.returnDate) - Date.parse(trip.departure)) / day + 1;
}
export function problem(trip) {
  if (!originNames.some(([name]) => name === trip.origin)) return 'origin';
  if (!Number.isInteger(trip.people) || trip.people < 1 || trip.people > 50) return 'people';
  if (!validDate(trip.departure)) return 'departure';
  if (!times.slice(1).includes(trip.departureTime)) return 'departureTime';
  if (!validDate(trip.returnDate) || trip.returnDate < trip.departure) return 'returnDate';
  if (!Number.isInteger(trip.budget) || trip.budget < 500 || trip.budget > 100000) return 'budget';
  if (!Array.isArray(trip.places) || trip.places.length !== 2 || !destinations.every(place => trip.places.includes(place))) return 'places';
  return '';
}
const samples = {
  Rishikesh: { region: 'Uttarakhand', mood: 'Ganga-side cafés and Himalayan foothills', travel: 'AC bus to Rishikesh', stay: 'Shared hostel rooms in Tapovan', fare: 1700, room: 850, daily: 650, entry: 350,
    activities: ['Walk the Ram Jhula riverfront and catch Ganga Aarti at Triveni Ghat.', 'Visit Beatles Ashram and take a café break in Tapovan.', 'Explore the riverfront near Janki Setu.', 'Browse the local markets or plan a yoga session.'] },
  Jaipur: { region: 'Rajasthan', mood: 'Pink sandstone and old-city bazaars', travel: 'Intercity train to Jaipur', stay: 'Shared guesthouse rooms near MI Road', fare: 1450, room: 950, daily: 700, entry: 500,
    activities: ['See Hawa Mahal and explore Johari Bazaar.', 'Visit Amber Fort and stop for a Rajasthani lunch.', 'Explore City Palace and Jantar Mantar.', 'Visit Albert Hall Museum and spend time in the old city.'] }
};
export function optionsFor(trip) {
  const nights = tripDays(trip) - 1;
  const overnight = nights > 0 && trip.departureTime === 'night';
  const roomNights = Math.max(0, nights - Number(overnight));
  const activityDays = nights + 1 - Number(overnight);
  return trip.places.map(name => {
    const sample = samples[name];
    const daysToShow = nights < 30 ? nights + 1 : 15;
    const itinerary = Array.from({length: daysToShow}, (_, row) => {
      if (nights >= 30 && row === 13) {
        return {date: isoDate(Date.parse(trip.departure) + row * day),
          endDate: isoDate(Date.parse(trip.returnDate) - day),
          detail: 'Suggested free days for local outings, rest, or activities you choose.'};
      }
      const index = nights >= 30 && row === 14 ? nights : row;
      const date = isoDate(Date.parse(trip.departure) + index * day);
      if (index === 0 && overnight) return {date, detail: 'Leave ' + trip.origin + ' at night and travel overnight.'};
      const first = index === Number(overnight);
      const last = index === nights;
      let detail = '';
      if (first && !overnight) detail += 'Leave ' + trip.origin + ' in the ' + (trip.departureTime === 'any time' ? 'morning' : trip.departureTime) + '. ';
      if (last && ['early morning', 'morning'].includes(trip.returnTime)) detail += 'Travel back to ' + trip.origin + ' in time for the morning return.';
      else {
        const activityIndex = index - Number(overnight);
        detail += sample.activities[activityIndex] ?? 'Keep this day free for a local outing or rest.';
        if (last) detail += ' Return to ' + trip.origin + (trip.returnTime && trip.returnTime !== 'any time' ? ' by ' + trip.returnTime : '') + '.';
      }
      return {date, detail};
    });
    return {name, region: sample.region, mood: sample.mood, transport: sample.travel + ' from ' + trip.origin,
      stay: roomNights ? sample.stay + ' · ' + roomNights + (roomNights === 1 ? ' night' : ' nights') : 'Day trip · no room needed',
      cost: sample.fare + roomNights * sample.room + activityDays * sample.daily + sample.entry, itinerary};
  });
}
