import Script from 'next/script';
import {startingCities} from '../public/trip.mjs';

export default function Planner() {
  return (<>
    <header className="site-head">
    <a className="brand" href="/" aria-label="PlanKaro home"><span className="brand-mark" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>Plan<span>Karo</span></a>
    <span className="voice-label">Hindi · English · Hinglish · தமிழ்</span>
  </header>
  <main id="app">
    <section className="hero" aria-labelledby="hero-title">
      <div className="intro">
        <h1 id="hero-title">Weekend plans,<br />out loud<span>.</span></h1>
        <p>Say where you’re starting, when you’re free and what everyone can spend. Get two trip options your friends can vote on.</p>
      </div>
      <div className="collage" aria-hidden="true">
        <div className="photo photo-river"><img src="/rishikesh.jpg" alt="" /><span>Rishikesh</span></div>
        <div className="photo photo-city"><img src="/jaipur.jpg" alt="" /><span>Jaipur</span></div>
      </div>
    </section>
    <section className="workspace" aria-label="Trip planner">
      <section className="voice-panel" aria-labelledby="voice-title">
        <div className="panel-head"><h2 id="voice-title">Start a trip</h2><label className="language"><span className="sr-only">Recognition language</span><select id="language"><option value="en-IN">Hinglish / English</option><option value="hi-IN">हिन्दी / Hindi</option><option value="ta-IN">தமிழ் / Tamil</option></select></label></div>
        <p id="voice-guide">Speak naturally, just like you would in the group chat.</p>
        <div className="starting-city">
          <label htmlFor="starting-city" id="starting-city-label">Starting city</label>
          <select id="starting-city" defaultValue="" aria-describedby="city-help">
            <option value="" disabled>Choose or say a city</option>
            {startingCities.map(city => <option key={city} value={city}>{city}</option>)}
          </select>
          <small id="city-help">For now, start from Delhi or Chennai.</small>
        </div>
        <div className="controls">
          <button id="mic" className="primary"><span className="mic-icon" aria-hidden="true"></span><span id="mic-label">Speak your trip plan</span></button>
          <button id="type-toggle" className="plain" aria-controls="text-form" aria-expanded="false">Type instead</button>
          <button id="example" className="plain">Try an example</button>
        </div>
        <div id="listening" className="listening" hidden><span></span> Listening…</div>
        <blockquote id="transcript" hidden></blockquote>
        <form id="text-form" hidden>
          <label htmlFor="typed">Trip details or reply</label>
          <textarea id="typed" rows="3" required placeholder="Delhi se chhe log hain, Friday night…"></textarea>
          <p className="dictation-note">You can also dictate here with Wispr Flow or your device keyboard.</p>
          <button className="secondary" type="submit">Send details</button>
        </form>
        <div id="speech-status" className="feedback" role="status" aria-live="polite" hidden></div>
        <div className="sample" id="sample-panel"><span>Try saying</span><p id="sample-quote"></p></div>
      </section>
      <section id="review" className="review" aria-labelledby="review-title" hidden>
        <div className="panel-head"><h2 id="review-title">Check your trip</h2><button id="replay" className="plain" type="button">Read aloud</button></div>
        <p id="readback" aria-live="polite"></p>
        <form id="summary-form">
          <div id="fields" className="field-grid"></div>
          <div className="controls"><button type="submit" className="primary" id="confirm">Confirm and compare</button><button id="cancel" type="button" className="plain" hidden>Cancel changes</button></div>
        </form>
      </section>
    </section>
    <section className="options-section" id="options-section" aria-labelledby="options-title" hidden>
      <div className="options-head"><div><h2 id="options-title">Your trip options</h2><p id="options-context"></p></div><button id="share" className="primary">Share poll</button></div>
      <div id="share-box" className="share-box" hidden>
        <label htmlFor="poll-link">Guest poll link</label>
        <input id="poll-link" readOnly />
        <div className="controls"><button id="copy" className="secondary">Copy link</button><a id="whatsapp" className="secondary" target="_blank" rel="noopener">Share on WhatsApp</a><a id="guest-link" className="plain" target="_blank" rel="noopener">Open guest poll</a></div>
        <p id="share-note" role="status"></p>
      </div>
      <div id="options" className="cards"></div>
      <p id="options-status" className="feedback" role="status" hidden></p>
    </section>
  </main>
  <footer><span>PlanKaro</span><span>Weekend trip planner</span></footer>
  <dialog id="replace-dialog" aria-labelledby="replace-title">
    <h2 id="replace-title">Replace the shared poll?</h2>
    <p>Friends can use the same link to see the revised plan. Their previous votes will be cleared.</p>
    <div className="controls"><button id="replace" className="primary">Replace and clear votes</button><button id="keep" className="plain">Keep current poll</button></div>
  </dialog>
    <Script src="/app.mjs" type="module" strategy="afterInteractive" />
  </>);
}
