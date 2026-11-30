import {SAMPLE, REVISION, CHENNAI_SAMPLE, TAMIL_SAMPLE, TAMIL_DELHI_SAMPLE, TAMIL_REVISION,
  startingCities, destinationsFor, photos, fields, times, money, dateLabel, parseTrip, problem, optionsFor, tripDays} from './trip.mjs';

const tamilNames = {Delhi: 'டெல்லி', Chennai: 'சென்னை', Rishikesh: 'ரிஷிகேஷ்', Jaipur: 'ஜெய்ப்பூர்',
  Puducherry: 'புதுச்சேரி', Mahabalipuram: 'மாமல்லபுரம்'};
const tamilTimes = {'early morning': 'அதிகாலை', morning: 'காலை', afternoon: 'மதியம்',
  evening: 'மாலை', night: 'இரவு', 'any time': 'எப்போது வேண்டுமானாலும்'};
const tamilPrompts = {
  origin: 'டெல்லி அல்லது சென்னையிலிருந்து புறப்படுகிறீர்களா?',
  people: 'எத்தனை பேர் பயணம் செய்கிறீர்கள்?',
  departure: 'எந்த நாளில் புறப்பட வேண்டும்?',
  departureTime: 'காலையிலா அல்லது இரவிலா புறப்பட வேண்டும்?',
  returnDate: 'எப்போது திரும்ப வேண்டும்? தேதியையோ எத்தனை நாட்கள் என்பதையோ சொல்லுங்கள்.',
  budget: 'ஒருவருக்கு எவ்வளவு செலவு செய்யலாம்?',
  places: 'ஒப்பிட இரண்டு இடங்களையும் தேர்வு செய்யுங்கள்.'
};

const $ = id => document.getElementById(id);
const guestId = location.pathname.match(/^\/poll\/([a-f0-9-]{36})$/)?.[1];
const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[char]);
function read(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
  catch { return fallback; }
}
function save(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* Continue for this session. */ }
}
async function api(path, method = 'GET', body, owner) {
  const headers = body ? {'Content-Type': 'application/json'} : {};
  if (owner) headers.Authorization = 'Bearer ' + owner;
  const response = await fetch('/api/polls' + path, {method, headers, body: body && JSON.stringify(body)});
  const result = await response.json();
  if (!response.ok) {
    const error = new Error(result.error);
    error.status = response.status;
    throw error;
  }
  return result;
}
function status(id, message = '') {
  $(id).textContent = message;
  $(id).hidden = !message;
}
const context = trip => [
  trip.origin, trip.people + (trip.people === 1 ? ' traveller' : ' travellers'),
  new Intl.NumberFormat('en-IN', {style: 'unit', unit: 'day', unitDisplay: 'long'}).format(tripDays(trip)),
  dateLabel(trip.departure) + ' ' + (trip.departureTime === 'any time' ? '' : trip.departureTime + ' ') + 'to ' + dateLabel(trip.returnDate)
    + (trip.returnTime && trip.returnTime !== 'any time' ? ' ' + trip.returnTime : ''),
  money(trip.budget) + ' budget per person'
].join(' · ');

function renderCards(options, trip, totals, guest, selected) {
  $('options-context').textContent = context(trip);
  $('options').innerHTML = options.map(option => {
    const name = escape(option.name);
    const photo = option.name.toLowerCase();
    const voteCount = totals?.[option.name] ?? 0;
    const vote = guest
      ? '<button class="' + (selected === option.name ? 'secondary' : 'primary') + '" data-vote="' + name + '" aria-pressed="' + (selected === option.name) + '">'
          + (selected === option.name ? 'Voted for ' : 'Vote for ') + name + '</button>'
      : totals ? '<p class="vote-total">' + voteCount + (voteCount === 1 ? ' vote' : ' votes') + '</p>' : '';
    return `<article class="trip-card">
      <img class="card-image" src="/${photo}.jpg" alt="${escape(photos[option.name])}">
      <div class="card-content">
        <div class="card-region">${escape(option.region)}</div>
        <div class="card-title"><h3>${name}</h3><div class="price">${money(option.cost)}<small>estimate per person</small></div></div>
        <p>${escape(option.mood)}${option.cost > trip.budget ? ' · Over your budget' : ''}</p>
        <dl class="transport"><div><dt>Transport</dt><dd>${escape(option.transport)}</dd></div><div><dt>Stay</dt><dd>${escape(option.stay)}</dd></div></dl>
        <ol class="trip-log">${option.itinerary.map(stop => '<li><b>' + dateLabel(stop.date)
          + (stop.endDate ? ' to ' + dateLabel(stop.endDate) : '') + '</b>' + escape(stop.detail) + '</li>').join('')}</ol>
        ${vote}
      </div>
    </article>`;
  }).join('');
  $('options-section').hidden = false;
}

async function guestView() {
  $('app').className = 'guest';
  for (const selector of ['.hero', '.workspace']) document.querySelector(selector).hidden = true;
  $('share').hidden = true;
  $('options-title').textContent = 'Vote on your trip';
  $('options-section').hidden = false;
  $('options-context').textContent = 'Loading poll…';
  document.title = 'Vote on your trip · PlanKaro';
  const key = 'plankaro-vote-' + guestId;
  let poll;
  let vote = read(key, {});
  const voter = read('plankaro-voter', null) ?? (
    typeof crypto.randomUUID === 'function' ? crypto.randomUUID()
      : Array.from(crypto.getRandomValues(new Uint8Array(18)), n => n.toString(16).padStart(2, '0')).join('')
  );
  save('plankaro-voter', voter);
  const show = () => renderCards(poll.options, poll.trip, null, true, vote.version === poll.version ? vote.choice : undefined);
  try {
    poll = await api('/' + guestId);
    show();
  } catch (error) {
    $('options-context').textContent = '';
    status('options-status', error.message);
    return;
  }
  $('options').addEventListener('click', async event => {
    const button = event.target.closest('[data-vote]');
    if (!button || button.getAttribute('aria-pressed') === 'true') return;
    $('options').querySelectorAll('button').forEach(control => control.disabled = true);
    const choice = button.dataset.vote;
    try {
      poll = await api('/' + guestId + '/vote', 'POST', {voter, choice, version: poll.version});
      vote = {choice, version: poll.version};
      save(key, vote);
      status('options-status', 'Your vote for ' + choice + ' was saved. You can change it here.');
      show();
      $('options').querySelector('[data-vote="' + choice + '"]')?.focus();
    } catch (error) {
      status('options-status', error.message);
      if (error.status === 409) {
        try { poll = await api('/' + guestId); show(); } catch { /* Let the guest retry. */ }
      }
    } finally {
      $('options').querySelectorAll('button').forEach(control => control.disabled = false);
    }
  });
}

function organiserView() {
  const key = 'plankaro-organiser';
  let {confirmed = null, shared = null} = read(key, {});
  let draft = null;
  let doubts = {};
  let focus = '';
  let latest = '';
  let session;
  let pending = false;
  let retry = false;
  let totalCheck;
  const inTamil = () => $('language').value === 'ta-IN';
  const selectedCity = () => draft?.origin ?? confirmed?.origin ?? $('starting-city').value;
  const exampleText = () => {
    if (confirmed) return inTamil() ? TAMIL_REVISION : REVISION;
    const city = selectedCity();
    if (inTamil()) return city === 'Delhi' ? TAMIL_DELHI_SAMPLE : TAMIL_SAMPLE;
    return city === 'Chennai' ? CHENNAI_SAMPLE : SAMPLE;
  };
  const remember = () => save(key, {confirmed, shared});
  const say = message => {
    if (!window.speechSynthesis || !message) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(message);
    const locales = inTamil() ? ['ta-IN'] : $('language').value === 'hi-IN' ? ['hi-IN', 'en-IN'] : ['en-IN', 'hi-IN'];
    const voices = speechSynthesis.getVoices();
    const voice = locales.map(locale => voices.find(voice => voice.lang.toLowerCase() === locale.toLowerCase())).find(Boolean)
      ?? (inTamil() ? voices.find(voice => /^ta(?:-|$)/i.test(voice.lang)) : null);
    utterance.voice = voice ?? null;
    utterance.lang = utterance.voice?.lang ?? locales[0];
    utterance.rate = .93;
    window.speechSynthesis.speak(utterance);
  };
  const prompts = {
    origin: 'Kis shehar se nikalna hai? Delhi ya Chennai?',
    people: 'Kitne log ja rahe hain?',
    departure: 'Kis din nikalna hai?',
    departureTime: 'Subah nikalna hai ya raat ko?',
    returnDate: 'Kab tak wapas aana hai? Give a return date on or after departure, or say how many days.',
    budget: 'Per person budget kitna hai?',
    places: 'Select both destinations to compare them.'
  };
  const promptFor = field => inTamil() ? tamilPrompts[field] : prompts[field];
  const readback = trip => {
    const tamil = inTamil();
    const details = (tamil ? [
      trip.origin && (tamilNames[trip.origin] || trip.origin) + ' தொடக்க நகரம்',
      trip.people && trip.people + ' பேர்',
      trip.departure && dateLabel(trip.departure, 'ta-IN') + ' ' + (tamilTimes[trip.departureTime] ?? '') + ' புறப்படலாம்',
      trip.returnDate && dateLabel(trip.returnDate, 'ta-IN') + (trip.returnTime && trip.returnTime !== 'any time'
        ? ' ' + tamilTimes[trip.returnTime] : '') + ' திரும்பலாம்',
      trip.budget && 'ஒருவருக்கு ' + trip.budget.toLocaleString('en-IN') + ' ரூபாய்'
    ] : [
      trip.origin && trip.origin + ' se',
      trip.people && trip.people + ' log',
      trip.departure && dateLabel(trip.departure) + (trip.departureTime ? ' ' + trip.departureTime : '') + ' se',
      trip.returnDate && dateLabel(trip.returnDate) + (trip.returnTime && trip.returnTime !== 'any time' ? ' ' + trip.returnTime : '') + ' tak',
      trip.budget && money(trip.budget) + ' per person'
    ]).filter(Boolean);
    if (focus) {
      const choices = doubts[focus];
      if (focus === 'budget' && choices?.length > 1) {
        return tamil ? 'ஒருவருக்கு ' + choices.map(money).join(' அல்லது ') + '?'
          : choices.map(money).join(' ya ') + ' per person?';
      }
      return (details.length ? details.join(', ') + '. ' : '') + promptFor(focus);
    }
    return details.join(', ') + '. ' + (tamil
      ? trip.places.map(place => tamilNames[place]).join(' மற்றும் ') + ' ஆகிய இடங்களை ஒப்பிடலாமா?'
      : trip.places.join(' aur ') + ' compare karun?');
  };
  function formMarkup() {
    return Object.entries(fields).map(([key, label]) => {
      const value = draft[key] ?? '';
      const invalid = key === focus ? ' class="flag" aria-invalid="true"' : '';
      if (key === 'origin') {
        const cities = startingCities.includes(value) || !destinationsFor(value).length ? startingCities : [...startingCities, value];
        return '<div class="field"><label for="field-origin">' + label + '</label>'
          + '<select id="field-origin" name="origin"' + invalid + '><option value="">Choose a city</option>'
          + cities.map(city => '<option value="' + city + '"' + (value === city ? ' selected' : '') + '>' + city + '</option>').join('')
          + '</select></div>';
      }
      if (key === 'places') {
        const available = destinationsFor(draft.origin);
        if (!available.length) return '';
        return '<fieldset class="field"><legend>' + label + '</legend>' + available.map(place =>
          '<label><input type="checkbox" name="places" value="' + place + '" ' + (value.includes(place) ? 'checked' : '') + '> ' + place + '</label>'
        ).join('') + '</fieldset>';
      }
      const date = key === 'departure' || key === 'returnDate';
      const period = key.endsWith('Time');
      const type = date ? 'date' : key === 'people' || key === 'budget' ? 'number' : 'text';
      const input = period
        ? '<select id="field-' + key + '" name="' + key + '"' + invalid + '>' + times.map(time =>
          '<option value="' + time + '" ' + (value === time ? 'selected' : '') + '>' + (time || (key === 'returnTime' ? 'Flexible' : 'Choose a time')) + '</option>'
        ).join('') + '</select>'
        : '<input id="field-' + key + '" name="' + key + '" type="' + type + '" value="' + escape(value) + '"' + invalid + '>';
      return '<div class="field"><label for="field-' + key + '">' + label + '</label>' + input
        + (date ? '<output id="date-' + key + '">' + (value ? dateLabel(value) + ' IST' : '') + '</output>' : '') + '</div>';
    }).join('');
  }
  function updateControls() {
    $('voice-title').textContent = confirmed ? 'Update your trip' : 'Start a trip';
    $('voice-guide').textContent = inTamil()
      ? (confirmed ? 'என்ன மாற்றம் வேண்டும் என்று சொல்லுங்கள்.' : 'உங்கள் பயணத் திட்டத்தை இயல்பாகச் சொல்லுங்கள்.')
      : (confirmed ? 'Say what changed. The other trip details stay in place.' : 'Speak naturally, just like you would in the group chat.');
    $('voice-guide').lang = inTamil() ? 'ta-IN' : 'en-IN';
    $('starting-city-label').textContent = inTamil() ? 'தொடக்க நகரம்' : 'Starting city';
    $('city-help').textContent = inTamil() ? 'தற்போது டெல்லி அல்லது சென்னையிலிருந்து தொடங்கலாம்.' : 'For now, start from Delhi or Chennai.';
    $('city-help').lang = $('starting-city-label').lang = inTamil() ? 'ta-IN' : 'en-IN';
    const city = selectedCity();
    $('starting-city').value = startingCities.includes(city) ? city : '';
    $('sample-quote').textContent = '“' + exampleText() + '”';
    $('sample-quote').lang = inTamil() ? 'ta-IN' : 'en-IN';
    const gallery = destinationsFor(city || (inTamil() ? 'Chennai' : 'Delhi'));
    document.querySelectorAll('.collage .photo').forEach((card, index) => {
      const place = gallery[index];
      if (!place) return;
      const src = '/' + place.toLowerCase() + '.jpg';
      if (card.querySelector('img').getAttribute('src') !== src) card.querySelector('img').src = src;
      card.querySelector('span').textContent = place;
    });
    $('example').textContent = confirmed ? 'Try an example update' : 'Try an example';
    $('mic').classList.toggle('recording', Boolean(session));
    $('listening').hidden = !session;
    $('mic-label').textContent = session ? 'Stop recording' : retry ? 'Try again'
      : draft ? focus ? 'Speak your reply' : inTamil() ? 'Say “சரி” to confirm' : 'Say “haan” to confirm'
      : confirmed ? 'Speak an update' : 'Speak your trip plan';
  }
  function refreshReview(speak = true, rebuild = true) {
    $('review').hidden = !draft;
    if (draft) {
      focus = Object.keys(doubts)[0] || problem(draft);
      latest = readback(draft);
      if (rebuild) $('fields').innerHTML = formMarkup();
      $('readback').textContent = latest;
      $('readback').lang = inTamil() ? 'ta-IN' : 'en-IN';
      $('confirm').disabled = Boolean(focus) || pending;
      $('confirm').textContent = confirmed ? 'Confirm update' : 'Confirm and compare';
      $('cancel').hidden = !confirmed;
      if (speak) say(latest);
    } else {
      focus = '';
    }
    updateControls();
  }
  function receive(value, alternatives = [], confidence = 1) {
    retry = false;
    status('speech-status');
    $('transcript').textContent = value;
    $('transcript').hidden = false;
    if (draft && /^(?:haan|han|ha|ha[nm]ji|yes|yep|हाँ|हां|जी हाँ|sahi hai|ठीक है|ஆம்|ஆமாம்|சரி|ஓகே|aamam|sari)(?:[\s,.!]+(?:ji|please|kar[io]|karo|करो|சரி))?[\s.!]*$/iu.test(value.trim())) {
      if (focus) { say(latest); return; }
      void confirm();
      return;
    }
    const city = $('starting-city').value;
    const base = draft ?? confirmed ?? (city ? {origin: city, places: [...destinationsFor(city)]} : {});
    const result = parseTrip(value, base, focus);
    const parsedAlternatives = alternatives.map(text => parseTrip(text, base, focus).patch);
    if (result.patch.budget) {
      const other = parsedAlternatives.map(patch => patch.budget).filter(budget => budget && budget !== result.patch.budget);
      if (other.length) {
        result.doubts.budget = [...new Set([result.patch.budget, ...other])];
        delete result.patch.budget;
      }
    }
    if (confidence > 0 && confidence < .75 && !Object.keys(result.doubts).length) {
      const disputed = parsedAlternatives.flatMap(patch => Object.keys(patch).filter(key =>
        key !== 'returnTime' && Object.hasOwn(result.patch, key)
        && JSON.stringify(result.patch[key]) !== JSON.stringify(patch[key])
      ));
      const unique = [...new Set(disputed)];
      if (unique.length === 1) {
        const field = unique[0];
        result.doubts[field] = [];
        delete result.patch[field];
        if (field === 'origin') delete result.patch.places;
      }
    }
    if (!Object.keys(result.patch).length && !Object.keys(result.doubts).length) {
      const message = draft && focus ? promptFor(focus) : inTamil()
        ? 'பயண விவரங்கள் புரியவில்லை. நகரம், தேதிகள், எத்தனை பேர் அல்லது செலவுத் தொகையைச் சொல்லுங்கள்.'
        : 'Plan samajh nahi aaya. Tell me your city, dates, group size or budget.';
      status('speech-status', message);
      retry = true;
      updateControls();
      say(message);
      return;
    }
    for (const key of Object.keys(result.patch)) delete doubts[key];
    doubts = {...doubts, ...result.doubts};
    draft = {...base, ...result.patch};
    const isRevision = Boolean(!inTamil() && confirmed && !focus && !Object.keys(doubts).length && !problem(draft));
    refreshReview(!isRevision);
    if (isRevision) {
      const changes = [];
      if (['departure', 'departureTime'].some(key => draft[key] !== confirmed[key])) {
        changes.push(dateLabel(draft.departure) + ' ' + draft.departureTime + ' niklenge');
      }
      if (draft.budget !== confirmed.budget) changes.push('budget ' + money(draft.budget) + ' per person');
      if (changes.length) {
        latest = changes.join(', ') + '. Update karun?';
        $('readback').textContent = latest;
      }
      say(latest);
    }
  }
  function openTyping(open, focusInput = open) {
    $('text-form').hidden = !open;
    $('type-toggle').setAttribute('aria-expanded', String(open));
    $('type-toggle').textContent = open ? 'Hide typing' : 'Type instead';
    if (focusInput) $('typed').focus();
  }
  function startSpeech() {
    if (session) {
      try { session.stop(); } catch { /* The browser is already ending the recording. */ }
      return;
    }
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      status('speech-status', 'This browser has no speech recognition. You can type or try an example.');
      openTyping(true);
      return;
    }
    window.speechSynthesis?.cancel();
    status('speech-status');
    retry = false;
    const recognition = new SpeechRecognition();
    recognition.lang = $('language').value;
    recognition.interimResults = true;
    recognition.maxAlternatives = 3;
    let value = '';
    let alternatives = [];
    let confidence = 1;
    let failed = false;
    const unclear = () => {
      const message = inTamil() ? 'உங்கள் குரல் தெளிவாகக் கேட்கவில்லை. மீண்டும் சொல்ல முடியுமா?' : 'Aapki awaaz clear nahi aayi. Phir se bolenge?';
      status('speech-status', message);
      retry = true;
      say(message);
    };
    recognition.onresult = event => {
      const results = Array.from(event.results);
      value = results.map(result => result[0].transcript.trim()).join(' ');
      alternatives = results.length === 1 ? Array.from(results[0]).slice(1).map(item => item.transcript) : [];
      confidence = results.length === 1 && results[0].isFinal ? results[0][0].confidence : 1;
      $('transcript').textContent = value;
      $('transcript').hidden = false;
    };
    recognition.onerror = event => {
      failed = true;
      if (['not-allowed', 'service-not-allowed', 'audio-capture'].includes(event.error)) {
        status('speech-status', 'Microphone access is unavailable. Type your trip details below or allow microphone access and try again.');
        openTyping(true);
      } else if (event.error === 'network') {
        status('speech-status', 'The browser’s speech service is unavailable. Try again or type your trip details.');
        retry = true;
        openTyping(true, false);
      } else unclear();
    };
    recognition.onend = () => {
      session = null;
      if (!failed) {
        if (value.trim()) receive(value, alternatives, confidence);
        else unclear();
      }
      updateControls();
    };
    session = recognition;
    $('transcript').textContent = '';
    $('transcript').hidden = true;
    try { recognition.start(); }
    catch {
      session = null;
      status('speech-status', 'The microphone could not start. Try again or type instead.');
      retry = true;
      openTyping(true, false);
    }
    updateControls();
  }

  function showOptions(totals) {
    if (!confirmed) return;
    renderCards(optionsFor(confirmed), confirmed, totals, false);
  }
  async function refreshPoll() {
    if (!shared || pending || totalCheck) return;
    const id = shared.id;
    const version = shared.version;
    totalCheck = true;
    try {
      const poll = await api('/' + id);
      if (shared?.id !== id || shared.version !== version || pending) return;
      if (poll.version !== version) {
        shared.version = poll.version;
        confirmed = poll.trip;
        remember();
      }
      showOptions(poll.totals);
    } catch (error) {
      if (error.status === 404 && shared?.id === id) {
        shared = null;
        $('share-box').hidden = true;
        remember();
        showOptions();
      }
    } finally { totalCheck = false; }
  }
  function approved(totals) {
    confirmed = draft;
    draft = null;
    doubts = {};
    remember();
    refreshReview(false);
    showOptions(totals);
    $('options-title').scrollIntoView({block: 'nearest'});
    say(optionsFor(confirmed).map(option => inTamil()
      ? tamilNames[option.name] + ' செல்ல ஒருவருக்கு சுமார் ' + option.cost + ' ரூபாய்'
      : option.name + ' lagbhag ' + option.cost + ' rupees per person').join(inTamil() ? '. ' : ', aur ') + '.');
  }
  async function confirm() {
    if (!draft || focus || pending) return;
    if (shared && JSON.stringify(draft) !== JSON.stringify(confirmed)) {
      if (!$('replace-dialog').open) $('replace-dialog').showModal();
      return;
    }
    status('speech-status');
    approved();
    if (shared) await refreshPoll();
  }
  async function replacePoll() {
    if (!draft || !shared || pending) return;
    pending = true;
    $('replace').disabled = true;
    try {
      const updated = await api('/' + shared.id, 'PUT', {trip: draft, version: shared.version, clearVotes: true}, shared.owner);
      shared.version = updated.version;
      $('replace-dialog').close();
      approved(updated.totals);
      status('options-status', 'Poll updated. Friends can vote again using the same link.');
    } catch (error) {
      $('replace-dialog').close();
      status('speech-status', error.message);
    } finally {
      pending = false;
      $('replace').disabled = false;
    }
  }
  async function sharePoll() {
    if (!confirmed || pending) return;
    pending = true;
    $('share').disabled = true;
    status('options-status');
    try {
      if (!shared) {
        const result = await api('', 'POST', {trip: confirmed});
        shared = {id: result.id, owner: result.owner, version: result.version};
        remember();
        showOptions(result.totals);
      }
      const url = new URL('/poll/' + shared.id, location.origin).href;
      $('poll-link').value = url;
      $('guest-link').href = url;
      $('whatsapp').href = 'https://wa.me/?text=' + encodeURIComponent('Vote on our trip: ' + url);
      $('share-note').textContent = ['localhost', '127.0.0.1'].includes(location.hostname)
        ? 'This local link opens on this device. Open the app on a shared host for friends to vote from their phones.'
        : 'Friends can vote without signing up.';
      $('share-box').hidden = false;
      $('poll-link').focus();
    } catch (error) { status('options-status', error.message); }
    finally {
      pending = false;
      $('share').disabled = false;
    }
  }

  $('mic').addEventListener('click', startSpeech);
  $('language').addEventListener('change', () => refreshReview(false, false));
  function changeCity(value) {
    const previous = draft ?? confirmed;
    if (previous && previous.origin !== value) {
      draft = {...previous, origin: value, places: [...destinationsFor(value)]};
      delete doubts.origin;
      delete doubts.places;
      refreshReview(false);
    } else updateControls();
  }
  $('starting-city').addEventListener('change', event => changeCity(event.target.value));
  $('type-toggle').addEventListener('click', () => openTyping($('text-form').hidden));
  $('text-form').addEventListener('submit', event => {
    event.preventDefault();
    const text = $('typed').value.trim();
    if (!text) return;
    $('typed').value = '';
    receive(text);
  });
  $('example').addEventListener('click', () => receive(exampleText()));
  $('summary-form').addEventListener('change', event => {
    const {name, value} = event.target;
    if (!draft || !Object.hasOwn(fields, name)) return;
    if (name === 'origin') {
      changeCity(value);
      $('field-origin').focus();
      return;
    }
    if (name === 'places') draft.places = [...$('fields').querySelectorAll('[name=places]:checked')].map(input => input.value);
    else if (name === 'people' || name === 'budget') draft[name] = value ? Number(value) : '';
    else draft[name] = value.trim();
    delete doubts[name];
    refreshReview(false, false);
    for (const input of $('fields').querySelectorAll('input:not([type=checkbox]),select')) {
      input.classList.toggle('flag', input.name === focus);
      input.setAttribute('aria-invalid', String(input.name === focus));
    }
    if ($('date-' + name)) $('date-' + name).textContent = value ? dateLabel(value) + ' IST' : '';
  });
  $('summary-form').addEventListener('submit', event => { event.preventDefault(); void confirm(); });
  $('replay').addEventListener('click', () => say(latest));
  $('cancel').addEventListener('click', () => { draft = null; doubts = {}; refreshReview(false); });
  $('share').addEventListener('click', sharePoll);
  $('copy').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText($('poll-link').value);
      $('share-note').textContent = 'Poll link copied.';
    } catch {
      $('poll-link').select();
      $('share-note').textContent = 'The link is selected. Copy it to share.';
    }
  });
  $('replace').addEventListener('click', replacePoll);
  $('keep').addEventListener('click', () => $('replace-dialog').close());
  if (confirmed) showOptions();
  updateControls();
  void refreshPoll();
  setInterval(refreshPoll, 3500);
}

if (guestId) void guestView();
else organiserView();
