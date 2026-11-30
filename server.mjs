import {createServer} from 'node:http';
import {randomBytes, randomUUID} from 'node:crypto';
import {mkdirSync, readFileSync, renameSync, writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {fields, optionsFor, problem, times} from './public/trip.mjs';

const storage = resolve(process.env.POLL_DATA_DIR || '.data');
const dataFile = resolve(storage, 'polls.json');
mkdirSync(storage, {recursive: true});
let polls;
try { polls = JSON.parse(readFileSync(dataFile, 'utf8')); }
catch (error) {
  if (error.code !== 'ENOENT') throw error;
  polls = {};
}
function commit(id, poll) {
  const next = {...polls, [id]: poll};
  writeFileSync(dataFile + '.tmp', JSON.stringify(next));
  renameSync(dataFile + '.tmp', dataFile);
  polls = next;
}

const assets = new Map([
  ['/', ['index.html', 'text/html; charset=utf-8']],
  ['/app.mjs', ['app.mjs', 'text/javascript; charset=utf-8']],
  ['/trip.mjs', ['trip.mjs', 'text/javascript; charset=utf-8']],
  ['/styles.css', ['styles.css', 'text/css; charset=utf-8']],
  ['/rishikesh.jpg', ['rishikesh.jpg', 'image/jpeg']],
  ['/jaipur.jpg', ['jaipur.jpg', 'image/jpeg']]
]);
function send(response, status, payload) {
  response.writeHead(status, {'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store'});
  response.end(JSON.stringify(payload));
}
async function bodyOf(request) {
  const chunks = [];
  let length = 0;
  for await (const chunk of request) {
    length += chunk.length;
    if (length > 8192) return null;
    chunks.push(chunk);
  }
  const parsed = JSON.parse(Buffer.concat(chunks));
  return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : null;
}
function publicPoll(id, poll) {
  const options = optionsFor(poll.trip);
  const totals = Object.fromEntries(options.map(option => [option.name, 0]));
  for (const vote of Object.values(poll.votes)) totals[vote]++;
  return {id, trip: poll.trip, options, totals, version: poll.version};
}
function cleanTrip(candidate) {
  if (!candidate || typeof candidate !== 'object' || problem(candidate)) return null;
  const trip = Object.fromEntries(Object.keys(fields).filter(key => Object.hasOwn(candidate, key)).map(key => [key, candidate[key]]));
  if (!times.includes(trip.returnTime)) delete trip.returnTime;
  return trip;
}

createServer(async (request, response) => {
  response.setHeader('X-Content-Type-Options', 'nosniff');
  response.setHeader('Referrer-Policy', 'no-referrer');
  try {
    const method = request.method;
    const pathname = new URL(request.url, 'http://localhost').pathname;
    const match = pathname.match(/^\/api\/polls\/([a-f0-9-]{36})(\/vote)?$/);
    if (method === 'POST' && pathname === '/api/polls') {
      const body = await bodyOf(request);
      const trip = cleanTrip(body?.trip);
      if (!trip) return send(response, 400, {error: 'Check the trip details first.'});
      const id = randomUUID();
      const poll = {trip, version: 1, votes: {}, owner: randomBytes(32).toString('hex')};
      commit(id, poll);
      return send(response, 201, {...publicPoll(id, poll), owner: poll.owner});
    }
    if (match) {
      const [, id, voting] = match;
      if (method === 'GET' && !voting) {
        if (!polls[id]) return send(response, 404, {error: 'This poll could not be found.'});
        return send(response, 200, publicPoll(id, polls[id]));
      }
      if ((method === 'POST' && voting) || (method === 'PUT' && !voting)) {
        const body = await bodyOf(request);
        const poll = polls[id];
        if (!poll) return send(response, 404, {error: 'This poll could not be found.'});
        if (!voting && request.headers.authorization !== 'Bearer ' + poll.owner) {
          return send(response, 403, {error: 'Only the organiser can replace this poll.'});
        }
        if (body?.version !== poll.version) {
          return send(response, 409, {error: 'The poll has changed. Review the latest options and try again.'});
        }
        if (voting) {
          if (typeof body.voter !== 'string' || !/^[a-f0-9-]{36}$/.test(body.voter) || !poll.trip.places.includes(body.choice)) {
            return send(response, 400, {error: 'Choose a destination to vote.'});
          }
          const updated = {...poll, votes: {...poll.votes, [body.voter]: body.choice}};
          commit(id, updated);
          return send(response, 200, publicPoll(id, updated));
        }
        const trip = cleanTrip(body.trip);
        if (!trip || body.clearVotes !== true) return send(response, 400, {error: 'Confirm that you want to replace this poll.'});
        const updated = {...poll, trip, votes: {}, version: poll.version + 1};
        commit(id, updated);
        return send(response, 200, publicPoll(id, updated));
      }
      return send(response, 405, {error: 'Method not allowed.'});
    }
    const asset = assets.get(/^\/poll\/[a-f0-9-]{36}$/.test(pathname) ? '/' : pathname);
    if (asset && (method === 'GET' || method === 'HEAD')) {
      const [file, contentType] = asset;
      const data = readFileSync(fileURLToPath(new URL('./public/' + file, import.meta.url)));
      response.writeHead(200, {'Content-Type': contentType, 'Cache-Control': 'no-cache'});
      return response.end(method === 'HEAD' ? undefined : data);
    }
    return send(response, 404, {error: 'Page not found.'});
  } catch (error) {
    if (error instanceof SyntaxError) return send(response, 400, {error: 'Invalid request.'});
    console.error(error);
    return send(response, 500, {error: 'Something went wrong. Please try again.'});
  }
}).listen(Number(process.env.PORT || 3000), '0.0.0.0', () => {
  console.log('PlanKaro is ready at http://localhost:' + (process.env.PORT || 3000));
});
