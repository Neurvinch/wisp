export const SAMPLE = 'Delhi se six log hain, is Friday raat nikalna hai, Sunday tak wapas. Six thousand per person. Rishikesh ya Jaipur?';
export const REVISION = 'Saturday morning niklenge, budget ₹5,000 kar do.';
export const CHENNAI_SAMPLE = 'Six travellers from Chennai. Leave Friday morning and return Sunday evening. ₹6,000 per person. Puducherry or Mahabalipuram?';
export const TAMIL_SAMPLE = 'சென்னையிலிருந்து ஆறு பேர். வெள்ளிக்கிழமை காலை கிளம்பி ஞாயிற்றுக்கிழமை மாலை திரும்ப வேண்டும். ஒருவருக்கு ஆறாயிரம் ரூபாய். புதுச்சேரி அல்லது மகாபலிபுரம்?';
export const TAMIL_DELHI_SAMPLE = 'டெல்லியிலிருந்து ஆறு பேர். வெள்ளிக்கிழமை இரவு கிளம்பி ஞாயிற்றுக்கிழமை மாலை திரும்ப வேண்டும். ஒருவருக்கு ஆறாயிரம் ரூபாய். ரிஷிகேஷ் அல்லது ஜெய்ப்பூர்?';
export const TAMIL_REVISION = 'சனிக்கிழமை காலை கிளம்பலாம். ஒருவருக்கு ஐந்தாயிரம் ரூபாய்.';
export const startingCities = ['Delhi', 'Chennai'];
const delhiRoutes = ['Rishikesh', 'Jaipur'];
const chennaiRoutes = ['Puducherry', 'Mahabalipuram'];
export function destinationsFor(origin) {
  if (['Delhi', 'Noida', 'Gurugram'].includes(origin)) return delhiRoutes;
  if (origin === 'Chennai') return chennaiRoutes;
  return [];
}
export const photos = {
  Rishikesh: 'Ram Jhula over the Ganga in Rishikesh',
  Jaipur: 'Hawa Mahal in Jaipur',
  Puducherry: 'A street in White Town, Puducherry',
  Mahabalipuram: 'The Shore Temple in Mahabalipuram'
};
export const money = amount => '₹' + Number(amount).toLocaleString('en-IN');
export const fields = {
  origin: 'Starting city', people: 'Travellers', departure: 'Departure date',
  departureTime: 'Departure time', returnDate: 'Return date',
  returnTime: 'Return by', budget: 'Budget per person', places: 'Destinations'
};
export const times = ['', 'early morning', 'morning', 'afternoon', 'evening', 'night', 'any time'];
const day = 86400000;
const weekdays = [
  /sunday|ravivaar|ravivar|रविवार|ஞாயிற்றுக்கிழமை|ஞாயிறு/u, /monday|somvaar|somvar|सोमवार|திங்கட்கிழமை|திங்கள்/u,
  /tuesday|mangalvaar|mangalvar|मंगलवार|செவ்வாய்க்கிழமை|செவ்வாய்/u, /wednesday|budhvaar|budhvar|बुधवार|புதன்கிழமை|புதன்/u,
  /thursday|guruvaar|guruvar|गुरुवार|வியாழக்கிழமை|வியாழன்/u, /friday|shukravaar|shukravar|शुक्रवार|வெள்ளிக்கிழமை|வெள்ளி/u,
  /saturday|shanivaar|shanivar|शनिवार|சனிக்கிழமை|சனி/u
];
const tomorrow = /\btomorrow\b|\bkal\b|कल|நாளைக்கு|நாளை/u;
const todayWord = /\btoday\b|आज|இன்றைக்கு|இன்று/u;
const datePattern = new RegExp([/\d{4}-\d{2}-\d{2}/u, ...weekdays, tomorrow, todayWord].map(pattern => pattern.source).join('|'), 'gu');
const returnCue = /wapas|vaapas|वापस|return|back|\btak\b|तक|திரும்ப|வரை/u;
const departureCue = /கிளம்ப|புறப்பட|nikal|niklenge|leave|depart/u;
const matchTime = value => {
  if (/early morning|subah jaldi|सुबह जल्दी|அதிகாலை/u.test(value)) return 'early morning';
  if (/morning|subah|savere|सुबह|सवेरे|காலை/u.test(value)) return 'morning';
  if (/afternoon|dopahar|दोपहर|மதியம்/u.test(value)) return 'afternoon';
  if (/evening|shaam|शाम|மாலை/u.test(value)) return 'evening';
  if (/night|raat|रात|இரவு/u.test(value)) return 'night';
  if (/\bany time\b|kabhi bhi|कभी भी|எப்போது வேண்டுமானாலும்/u.test(value)) return 'any time';
  return '';
};
const numberWords = [
  'zero|shunya|शून्य|பூஜ்ஜியம்', 'one|ek|एक|ஒன்று|ஒரு', 'two|do|दो|இரண்டு|ரெண்டு|இரு', 'three|teen|तीन|மூன்று|மூணு',
  'four|chaar|char|चार|நான்கு|நாலு', 'five|paanch|panch|पांच|पाँच|ஐந்து|அஞ்சு', 'six|chhe|chhah|cheh|chah|che|छह|छः|ஆறு',
  'seven|saat|सात|ஏழு', 'eight|aath|आठ|எட்டு', 'nine|nau|नौ|ஒன்பது', 'ten|das|दस|பத்து',
  'eleven|gyarah|ग्यारह|பதினொன்று', 'twelve|barah|बारह|பன்னிரண்டு'
];
const number = '(?:[0-9][0-9,]*|' + numberWords.join('|') + ')';
const thousand = 'thousand|hazaar|hazar|हजार|हज़ार|ஆயிரம்|k';
const amount = '(' + number + ')(?:\\s*(' + thousand + '))?';
const parseNumber = value => /^[0-9]/u.test(value) ? Number(value.replaceAll(',', ''))
  : numberWords.findIndex(group => group.split('|').includes(value));
const tamilThousands = ['ஓராயிரம்|ஒராயிரம்', 'இரண்டாயிரம்', 'மூன்றாயிரம்', 'நான்காயிரம்', 'ஐந்தாயிரம்', 'ஆறாயிரம்', 'ஏழாயிரம்', 'எட்டாயிரம்', 'ஒன்பதாயிரம்', 'பத்தாயிரம்'];
const tamilThousandsPattern = new RegExp(tamilThousands.join('|'), 'gu');
const normalize = value => value.normalize('NFC').toLowerCase()
  .replace(/[०-९]/gu, digit => String(digit.charCodeAt(0) - 0x966))
  .replace(/[௦-௯]/gu, digit => String(digit.charCodeAt(0) - 0xBE6))
  .replace(tamilThousandsPattern, word =>
    (tamilThousands.findIndex(group => group.split('|').includes(word)) + 1) + ' ஆயிரம்');
const start = '(?<![\\p{L}\\p{N}])';
const end = '(?![\\p{L}\\p{N}])';
const moneyPattern = new RegExp(start + amount + '\\s*(?:rupees?|rupaye|रुपये|रुपए)?\\s*(?:per (?:person|head)|each|prati vyakti|प्रति व्यक्ति|हर (?:व्यक्ति|इंसान))' + end, 'giu');
const currencyPattern = new RegExp(start + amount + '\\s*(?:rupees?|rupaye|रुपये|रुपए|ரூபாய்|ரூபா)' + end, 'giu');
const budgetPattern = new RegExp('(?:₹\\s*|(?:budget|बजट|பட்ஜெட்|ஒருவருக்கு|ஆளுக்கு)\\s*(?:of|is|hai|है|:)?\\s*(?:₹\\s*)?)' + amount + end, 'giu');
const scalePattern = new RegExp(start + '(' + number + ')\\s*(' + thousand + ')' + end, 'giu');
const countPattern = new RegExp(start + '(' + number + ')\\s*(?:log(?:on)?|people|persons?|travell?ers?|friends|members|लोग(?:ों)?|दोस्त|जने|பேரு|பேர்|நபர்கள்)' + end, 'iu');
const durationPattern = new RegExp(start + '(' + number + ')\\s*[- ]?\\s*(days?|din|दिन|நாட்கள்|நாள்|nights?|raatein|raat|रातें|रात|இரவுகள்|இரவு)' + end, 'iu');
const originNames = [
  ['Delhi', /\b(?:new delhi|delhi|dilli)\b|दिल्ली|டெல்லி|தில்லி/u],
  ['Chennai', /\b(?:chennai|madras)\b|சென்னை|மெட்ராஸ்/u]
];
const placeNames = {
  Rishikesh: /rishi\s?kesh|hrishi\s?kesh|ऋषिकेश|रिषिकेश|रिशिकेश|ரிஷிகேஷ்/u,
  Jaipur: /jai\s?pur|jey\s?pur|jay\s?pur|जयपुर|ஜெய்ப்பூர்|ஜெய்பூர்/u,
  Puducherry: /pudu\s?cherry|pondicherry|\bpondy\b|புதுச்சேரி|பாண்டிச்சேரி|பாண்டி/u,
  Mahabalipuram: /maha\s?bali\s?puram|mamalla\s?puram|மகாபலிபுரம்|மாமல்லபுரம்/u
};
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
  if (tomorrow.test(word)) return isoDate(timestamp + day);
  if (todayWord.test(word)) return base;
  const weekday = weekdays.findIndex(pattern => pattern.test(word));
  if (weekday === -1) return '';
  const offset = (weekday - new Date(timestamp).getUTCDay() + 7) % 7;
  return isoDate(timestamp + (next ? offset || 7 : offset) * day);
}
export function dateLabel(value, locale = 'en-IN') {
  return validDate(value) ? new Intl.DateTimeFormat(locale, {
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

  const available = destinationsFor(patch.origin || previous.origin);
  if (available.length && ((patch.origin && patch.origin !== previous.origin)
      || available.some(place => placeNames[place].test(input)))) {
    patch.places = [...available];
  }

  const amounts = [moneyPattern, budgetPattern, currencyPattern, scalePattern].flatMap(pattern =>
    [...input.matchAll(pattern)].map(match => parseNumber(match[1]) * (match[2] ? 1000 : 1))
  );
  if (amounts.length && /\bya\b|\bor\b|या|அல்லது/u.test(input)) {
    const alternative = input.match(new RegExp('(?:\\bya\\b|\\bor\\b|या|அல்லது)\\s*(?:₹\\s*)?' + amount + end, 'iu'));
    if (alternative) amounts.push(parseNumber(alternative[1]) * (alternative[2] ? 1000 : 1));
    const first = input.match(new RegExp(start + amount + '\\s*(?:\\bya\\b|\\bor\\b|या|அல்லது)', 'iu'));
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
    const returning = index > 0 || (dates.length === 1 && !departureCue.test(prefix + ' ' + suffix) && (
      focus === 'returnDate' || focus === 'returnTime'
      || returnCue.test(suffix + ' ' + prefix)
    ));
    const key = returning ? 'returnDate' : 'departure';
    const base = returning ? (patch.departure || previous.departure || today) : today;
    const resolved = resolveDate(match[0], base, /(?:next|agle|अगले|அடுத்த)\s+$/u.test(prefix));
    if (resolved) patch[key] = resolved;
    const period = matchTime(suffix);
    if (period) patch[returning ? 'returnTime' : 'departureTime'] = period;
  });
  if (!dates.length) {
    const period = matchTime(dateInput);
    if (period) patch[focus === 'returnTime' || returnCue.test(input) ? 'returnTime' : 'departureTime'] = period;
  }
  const departure = patch.departure || previous.departure;
  if (duration && !patch.returnDate && validDate(departure)) {
    const count = parseNumber(duration[1]);
    const nights = count - Number(/^(?:days?|din|दिन|நாட்கள்|நாள்)$/u.test(duration[2]));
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
  const available = destinationsFor(trip.origin);
  if (!available.length) return 'origin';
  if (!Number.isInteger(trip.people) || trip.people < 1 || trip.people > 50) return 'people';
  if (!validDate(trip.departure)) return 'departure';
  if (!times.slice(1).includes(trip.departureTime)) return 'departureTime';
  if (!validDate(trip.returnDate) || trip.returnDate < trip.departure) return 'returnDate';
  if (!Number.isInteger(trip.budget) || trip.budget < 500 || trip.budget > 100000) return 'budget';
  if (!Array.isArray(trip.places) || trip.places.length !== available.length || !available.every(place => trip.places.includes(place))) return 'places';
  return '';
}
const samples = {
  Rishikesh: { region: 'Uttarakhand', mood: 'Ganga-side cafés and Himalayan foothills', travel: 'AC bus to Rishikesh', stay: 'Shared hostel rooms in Tapovan', fare: 1700, room: 850, daily: 650, entry: 350,
    activities: ['Walk the Ram Jhula riverfront and catch Ganga Aarti at Triveni Ghat.', 'Visit Beatles Ashram and take a café break in Tapovan.', 'Explore the riverfront near Janki Setu.', 'Browse the local markets or plan a yoga session.'] },
  Jaipur: { region: 'Rajasthan', mood: 'Pink sandstone and old-city bazaars', travel: 'Intercity train to Jaipur', stay: 'Shared guesthouse rooms near MI Road', fare: 1450, room: 950, daily: 700, entry: 500,
    activities: ['See Hawa Mahal and explore Johari Bazaar.', 'Visit Amber Fort and stop for a Rajasthani lunch.', 'Explore City Palace and Jantar Mantar.', 'Visit Albert Hall Museum and spend time in the old city.'] },
  Puducherry: {region: 'Puducherry', mood: 'Coastal walks and White Town cafés', travel: 'Intercity bus to Puducherry', stay: 'Shared guesthouse rooms near White Town', fare: 900, room: 1100, daily: 850, entry: 300,
    activities: ['Explore White Town and walk along the Promenade.', 'Visit Bharathi Park and leave time for a café stop.', 'Explore the Botanical Garden.']},
  Mahabalipuram: {region: 'Tamil Nadu', mood: 'Stone-cut monuments and seaside walks', travel: 'Bus or shared cab to Mahabalipuram', stay: 'Shared guesthouse rooms near the beach', fare: 650, room: 1000, daily: 800, entry: 450,
    activities: ['Visit the Shore Temple and explore the waterfront.', 'See the Five Rathas and Arjuna’s Penance.', 'Take a relaxed walk around the town.']}
};
export function optionsFor(trip) {
  const nights = tripDays(trip) - 1;
  const lateDeparture = nights > 0 && trip.departureTime === 'night';
  const overnight = lateDeparture && trip.origin !== 'Chennai';
  const roomNights = Math.max(0, nights - Number(overnight));
  const activityDays = nights + 1 - Number(lateDeparture);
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
      if (index === 0 && lateDeparture) {
        return {date, detail: 'Leave ' + trip.origin + ' at night.' + (overnight ? ' Travel overnight.' : ' Check in and rest.')};
      }
      const first = index === Number(lateDeparture);
      const last = index === nights;
      let detail = '';
      if (first && !overnight) detail += 'Leave ' + trip.origin + ' in the ' + (trip.departureTime === 'any time' ? 'morning' : trip.departureTime) + '. ';
      if (last && ['early morning', 'morning'].includes(trip.returnTime)) detail += 'Travel back to ' + trip.origin + ' in time for the morning return.';
      else {
        const activityIndex = index - Number(lateDeparture);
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
