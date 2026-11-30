# PlanKaro

Plan a weekend trip by speaking in Hindi, Indian English or Hinglish. PlanKaro is a prototype for **Everyday access for all** in Scaler × Wispr Flow’s India Runs on Voice hackathon.

## Run it

```sh
docker compose up
```

Open http://localhost:3000 in Chrome. For local development with Node.js 22 or newer, run `npm ci` followed by `npm run dev`. To run the production server locally, use `npm run build` followed by `npm start`. No API keys are required.

See [.env.example](.env.example) for optional settings. Set `PORT` in your shell before starting Next.js if you need another port. Copy the sample to `.env` to override the poll directory.

## Try the voice flow

1. Select **Speak your trip plan**, allow the microphone, and say “Delhi se six log hain, is Friday raat nikalna hai, Sunday tak wapas. Six thousand per person. Rishikesh ya Jaipur?”
2. Read the transcript and check the editable details. Tap the microphone again and say “haan” to confirm. The app uses Indian Standard Time to resolve weekdays.
3. Compare both estimated itineraries. Select **Share poll** and open the guest link in another browser or an incognito window. Vote and watch the organiser’s totals update.
4. Say “Saturday morning niklenge, budget ₹5,000 kar do.” Confirm the revision. For an existing poll, choose whether to replace it and clear its votes. If replaced, the same link opens the revised poll.

The browser speech service can require internet access. **Type instead** accepts keyboard input or dictation from Wispr Flow or the device keyboard through the same trip parser. **Try an example** loads the transcript for a repeatable walkthrough. Select the Hindi recognition setting for predominantly Hindi speech.

## Scope and dependencies

- Sample routes from Delhi, Noida or Gurugram to Rishikesh and Jaipur. Set any valid departure and return dates or say a duration such as “for ten days.” Stay and daily cost estimates use the full date range. Trips longer than 30 days group later flexible days into a date range. Itineraries and prices are illustrative.
- Browser Web Speech handles the microphone and readback. Recognition quality varies by browser, locale, speaker and environment. The parser handles common English, Roman Hindi and Devanagari variants, followed by editable confirmation. If it encounters competing budget amounts, it asks which amount to use.
- Next.js serves the organiser and guest pages and handles the poll API. Polls and votes persist in the `.data` directory or the Compose volume. Use a single instance with persistent storage. The organiser’s browser retains its edit key, and each guest browser can record one current choice per poll version.
- A localhost poll link works on its originating device. To share across phones, run on a shared network address for a local test or deploy on an HTTPS host for an internet demo. Use that same origin to create and share the poll.

Run `npm test` to verify transcript variants, IST dates, ambiguous amounts and revisions.

### Sources

- [Browser Web Speech API](https://webaudio.github.io/web-speech-api/)
- [Wispr Flow dictation setup](https://docs.wisprflow.ai/articles/6409258247-flow-bubble-requirements)
- [Ram Jhula over the Ganges, Rishikesh, August 2024](https://commons.wikimedia.org/wiki/File:Ram_Jhula_over_the_Ganges,_Rishikesh,_August_2024.jpg) by Yuval Elias.
- [The Hawa Mahal of Jaipur, Rajasthan, India](https://commons.wikimedia.org/wiki/File:The_Hawa_Mahal_of_Jaipur,_Rajasthan,_India.jpg) by Mr. Debapriya Hore.

Both photos were resized for display and are available under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
