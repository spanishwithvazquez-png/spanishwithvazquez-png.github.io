/* Conversational Listening — reusable collection engine.
   Each set contains Spanish listening questions and four spoken responses.
   No question or answer text is rendered in the study interface. */
(() => {
  "use strict";
  const app = document.getElementById("conversational-listening-app");
  const config = window.conversationalListeningCollectionConfig;
  if (!app) return;
  const sets = config && Array.isArray(config.sets) ? config.sets : [];
  if (!sets.length || sets.some(s => !Array.isArray(s.questions) || !s.questions.length ||
    s.questions.some(q => typeof q.question !== "string" || !Array.isArray(q.answers) ||
      q.answers.length !== 4 || q.answers.filter(a => a.correct === true).length !== 1 ||
      q.answers.some(a => typeof a.text !== "string")))) {
    app.textContent = "Listening practice is unavailable.";
    return;
  }
  app.innerHTML = `<main class="cl-shell">
    <header class="cl-header">
      <div><div class="cl-brand">SPANISH WITH VÁZQUEZ</div>
        <h1 id="cl-title"></h1><div class="cl-subtitle" id="cl-subtitle"></div></div>
      <img id="cl-emblem" class="cl-emblem" alt="" hidden>
    </header>
    <div class="cl-body">
      <section class="cl-set-picker" aria-label="Practice selection">
        <label for="cl-set">Select a practice</label>
        <select id="cl-set"></select>
        <div class="cl-set-nav">
          <button type="button" id="cl-set-prev">Previous practice</button>
          <span id="cl-set-position" aria-live="polite"></span>
          <button type="button" id="cl-set-next">Next practice</button>
        </div>
      </section>
      <div class="cl-progress-row"><span id="cl-position"></span><span id="cl-completed"></span></div>
      <progress id="cl-progress" class="cl-progress" aria-label="Questions completed"></progress>
      <p class="cl-instructions">Listen to the question and the four possible responses. Select the most appropriate response and check your answer.</p>
      <section class="cl-question-box" aria-label="Listen to the question">
        <button type="button" class="cl-primary cl-question" id="cl-question"><span aria-hidden="true">🔊</span> Listen to the Question</button>
        <div class="cl-speed-label">Playback Speed</div>
        <div class="cl-speeds" role="group" aria-label="Playback speed">
          <button type="button" data-speed="slow" aria-pressed="false">Slow</button>
          <button type="button" data-speed="normal" aria-pressed="true">Normal</button>
          <button type="button" data-speed="natural" aria-pressed="false">Natural</button>
        </div>
        <div id="cl-audio-status" role="status" aria-live="polite" class="cl-audio-status"></div>
      </section>
      <fieldset class="cl-answers" aria-label="Select the most appropriate response">
        ${["A","B","C","D"].map((letter,i) => `
          <div class="cl-option" id="cl-option-${i}">
            <label class="cl-choice" for="cl-radio-${i}"><input type="radio" name="cl-response" id="cl-radio-${i}" value="${i}"><strong>${letter}.</strong></label>
            <span class="cl-mark" id="cl-mark-${i}" aria-hidden="true"></span>
            <button type="button" class="cl-listen" id="cl-listen-${i}" aria-label="Listen to response ${letter}"><span aria-hidden="true">🔊</span> Listen</button>
          </div>`).join("")}
      </fieldset>
      <div class="cl-actions">
        <button type="button" class="cl-primary" id="cl-check">Check Answer</button>
        <button type="button" id="cl-retry">Try Again</button>
        <p id="cl-feedback" role="status" aria-live="polite" class="cl-feedback"></p>
      </div>
      <nav class="cl-card-nav" aria-label="Question navigation">
        <button type="button" id="cl-prev">← Previous</button>
        <button type="button" id="cl-restart">Restart</button>
        <button type="button" id="cl-next">Next →</button>
      </nav>
    </div>
    <footer class="cl-footer">Spanish with Vázquez <span>Cada palabra tiene memoria.</span></footer>
  </main>`;
  const el = id => document.getElementById(id);
  const state = sets.map(s => ({index:0, records:s.questions.map(() => ({choice:null, result:null}))}));
  let setIndex = 0;
  let speed = "normal";
  let audioToken = 0;
  let activeButton = null;
  let voices = [];
  const synth = "speechSynthesis" in window ? window.speechSynthesis : null;
  const loadVoices = () => { try { voices = synth ? synth.getVoices() : []; } catch { voices = []; } };
  loadVoices();
  if (synth && typeof synth.addEventListener === "function") synth.addEventListener("voiceschanged",loadVoices);
  function spanishVoice() {
    loadVoices();
    const lang = v => String(v.lang || "").toLowerCase().replace(/_/g,"-");
    return voices.find(v => lang(v) === "es-mx") ||
      voices.find(v => /^es-(us|419|co|ar|cl|pe)$/.test(lang(v))) ||
      voices.find(v => /^es(?:-|$)/.test(lang(v))) || null;
  }
  function stopAudio(clear = true) {
    audioToken += 1;
    if (activeButton) {activeButton.classList.remove("cl-playing");activeButton.removeAttribute("aria-busy");activeButton = null;}
    if (synth) {try {synth.cancel();} catch {}}
    if (clear) el("cl-audio-status").textContent = "";
  }
  function speak(text, button, label) {
    stopAudio();
    if (!synth || !("SpeechSynthesisUtterance" in window)) {
      el("cl-audio-status").textContent = "Audio is unavailable in this browser.";
      return;
    }
    const token = audioToken;
    try {
      const utterance = new SpeechSynthesisUtterance(text);
      const voice = spanishVoice();
      utterance.lang = voice ? voice.lang : "es-MX";
      if (voice) utterance.voice = voice;
      utterance.rate = {slow:0.75, normal:0.9, natural:1}[speed];
      utterance.pitch = 1;
      activeButton = button;
      button.classList.add("cl-playing");
      button.setAttribute("aria-busy","true");
      el("cl-audio-status").textContent = "Playing " + label + "…";
      const finish = error => {
        if (token !== audioToken) return;
        button.classList.remove("cl-playing");
        button.removeAttribute("aria-busy");
        activeButton = null;
        el("cl-audio-status").textContent = error ? "Audio unavailable. Please try another browser." : "";
      };
      utterance.onend = () => finish(false);
      utterance.onerror = () => finish(true);
      synth.speak(utterance);
    } catch {
      if (token === audioToken) {stopAudio();el("cl-audio-status").textContent = "Audio unavailable. Please try another browser.";}
    }
  }
  const currentSet = () => sets[setIndex];
  const currentState = () => state[setIndex];
  const currentQuestion = () => currentSet().questions[currentState().index];
  const record = () => currentState().records[currentState().index];
  const completed = () => currentState().records.filter(r=>r.result==="correct").length;
  el("cl-title").textContent = config.title || "Conversational Listening";
  const emblem = el("cl-emblem");
  if (typeof config.headerImage === "string" && config.headerImage) {
    emblem.src = config.headerImage;
    emblem.alt = "Silver lucha libre mask";
    emblem.hidden = false;
  }
  sets.forEach((s,i) => {
    const opt = document.createElement("option");
    opt.value = String(i);
    opt.textContent = s.title + " · " + s.questions.length + " questions";
    el("cl-set").appendChild(opt);
  });
  function render() {
    const s = currentSet(), st = currentState(), rec = record();
    const done = completed(), last = s.questions.length - 1;
    el("cl-set").value = String(setIndex);
    el("cl-subtitle").textContent = s.title;
    el("cl-set-position").textContent = `Practice ${setIndex+1} of ${sets.length}`;
    el("cl-set-prev").disabled = setIndex===0;
    el("cl-set-next").disabled = setIndex===sets.length-1;
    el("cl-position").textContent = `Question ${st.index+1} of ${s.questions.length}`;
    el("cl-completed").textContent = `${done} completed`;
    el("cl-progress").max = s.questions.length;
    el("cl-progress").value = done;
    for (let i=0;i<4;i++) {
      const radio = el("cl-radio-"+i), option = el("cl-option-"+i);
      const chosen = rec.choice === i;
      radio.checked = chosen;
      radio.disabled = rec.result !== null;
      option.classList.toggle("cl-selected",chosen && rec.result===null);
      option.classList.toggle("cl-correct",chosen && rec.result==="correct");
      option.classList.toggle("cl-incorrect",chosen && rec.result==="incorrect");
      el("cl-mark-"+i).textContent = chosen && rec.result==="correct" ? "✓" : chosen && rec.result==="incorrect" ? "✗" : "";
    }
    el("cl-check").disabled = rec.choice===null || rec.result!==null;
    el("cl-retry").disabled = rec.result!=="incorrect";
    el("cl-prev").disabled = st.index===0;
    el("cl-next").disabled = st.index===last || rec.result!=="correct";
    const feedback = el("cl-feedback");
    feedback.classList.toggle("cl-feedback-success",rec.result==="correct");
    feedback.classList.toggle("cl-feedback-error",rec.result==="incorrect");
    feedback.textContent = rec.result==="correct" ?
      (done===s.questions.length ? "Excellent! You have completed this practice." : "Correct! Well done.") :
      rec.result==="incorrect" ? "Not quite. Listen again and try another response." : "";
    document.querySelectorAll(".cl-speeds button").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.speed===speed)));
  }
  function goSet(i) {
    if (!Number.isInteger(i) || i<0 || i>=sets.length || i===setIndex) return;
    stopAudio();
    setIndex = i; render();
  }
  function goQuestion(i) {
    if (i<0 || i>=currentSet().questions.length) return;
    stopAudio(); currentState().index=i; render(); el("cl-question").focus();
  }
  el("cl-set").addEventListener("change",e=>goSet(Number(e.target.value)));
  el("cl-set-prev").addEventListener("click",()=>goSet(setIndex-1));
  el("cl-set-next").addEventListener("click",()=>goSet(setIndex+1));
  el("cl-question").addEventListener("click",()=>speak(currentQuestion().question,el("cl-question"),"the question"));
  for (let i=0;i<4;i++) {
    el("cl-radio-"+i).addEventListener("change",e=>{if (e.target.checked && record().result===null) {record().choice=i;render();}});
    el("cl-listen-"+i).addEventListener("click",()=>speak(currentQuestion().answers[i].text,el("cl-listen-"+i),"response "+["A","B","C","D"][i]));
  }
  document.querySelectorAll(".cl-speeds button").forEach(b=>b.addEventListener("click",()=>{stopAudio();speed=b.dataset.speed;render();}));
  el("cl-check").addEventListener("click",()=>{
    const rec=record();
    if(rec.choice===null || rec.result!==null)return;
    stopAudio();
    rec.result=currentQuestion().answers[rec.choice].correct ? "correct" : "incorrect";
    render();
    (rec.result==="incorrect" ? el("cl-retry") : !el("cl-next").disabled ? el("cl-next") : el("cl-set-next").disabled ? el("cl-restart") : el("cl-set-next")).focus();
  });
  el("cl-retry").addEventListener("click",()=>{
    const rec=record();
    if(rec.result!=="incorrect")return;
    stopAudio();rec.result=null;rec.choice=null;render();el("cl-question").focus();
  });
  el("cl-prev").addEventListener("click",()=>goQuestion(currentState().index-1));
  el("cl-next").addEventListener("click",()=>{if(record().result==="correct")goQuestion(currentState().index+1);});
  el("cl-restart").addEventListener("click",()=>{
    stopAudio();state[setIndex]={index:0,records:currentSet().questions.map(()=>({choice:null,result:null}))};render();el("cl-question").focus();
  });
  window.addEventListener("pagehide",()=>stopAudio());
  render();
})();
