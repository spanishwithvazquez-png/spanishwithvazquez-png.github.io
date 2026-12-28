/* =====================================================
   SPANISH WITH VAZQUEZ
   Universal Flashcards — Collection Engine
   Derived from Version 1.0; collection navigation
   ===================================================== */

(() => {
    "use strict";

    const config = window.flashcardsCollectionConfig;
    const root = document.getElementById("flashcards-app");

    if (!root) return;

    if (
        !config ||
        !Array.isArray(config.decks) ||
        !config.decks.length ||
        !config.decks.every(deck =>
            typeof deck.id === "string" &&
            typeof deck.title === "string" && deck.title.trim() &&
            Array.isArray(deck.vocabulary) && deck.vocabulary.length &&
            deck.vocabulary.every(card =>
                typeof card.es === "string" &&
                typeof card.en === "string" &&
                card.es.trim() &&
                card.en.trim()
            )
        ) ||
        new Set(config.decks.map(deck => deck.id)).size !== config.decks.length
    ) {
        root.textContent = "Vocabulary data is unavailable.";
        return;
    }

    /* =================================================
       APPLICATION INTERFACE
       ================================================= */

    root.className = "app";

    root.innerHTML = `
        <header>
            <div class="course">
                SPANISH WITH VAZQUEZ · VOCABULARY PRACTICE
            </div>
            <h1 id="activityTitle"></h1>
            <div class="subtitle" id="activitySubtitle"></div>
            <img id="collectionEmblem" class="collection-emblem" alt="" hidden>
        </header>

        <main>
            <section class="deck-navigation" aria-label="Reading selection">
                <label class="deck-label" for="deckSelect">Select a reading</label>
                <select id="deckSelect" aria-controls="studyView optionsPanel"></select>
                <div class="deck-buttons">
                    <button type="button" id="deckPrevious" aria-controls="studyView">Previous reading</button>
                    <span class="deck-position" id="deckPosition" role="status"></span>
                    <button type="button" id="deckNext" aria-controls="studyView">Next reading</button>
                </div>
            </section>

            <section id="studyView" aria-label="Flashcards">

                <p class="instructions">
                    Study the vocabulary, listen to the pronunciation,
                    and click each card to reveal its translation.
                </p>

                <div class="settings">
                    <label for="direction">Study mode:</label>

                    <select id="direction">
                        <option value="es-en">
                            Spanish → English
                        </option>
                        <option value="en-es">
                            English → Spanish
                        </option>
                    </select>
                </div>

                <div class="counter" id="counter"></div>

                <div
                    class="progress"
                    id="progress"
                    role="progressbar"
                    aria-label="Card position"
                    aria-valuemin="1"
                    aria-valuemax="1"
                    aria-valuenow="1"
                >
                    <div
                        class="progress-bar"
                        id="progressBar"
                    ></div>
                </div>

                <button
                    type="button"
                    class="flashcard"
                    id="flashcard"
                >
                    <span class="language" id="language"></span>
                    <span class="word" id="word"></span>
                    <span class="card-hint" id="cardHint">
                        Click to flip the card
                    </span>
                </button>

                <div class="actions">

                    <button type="button" id="listenSpanish">
                        🔊 Spanish
                    </button>

                    <button type="button" id="listenEnglish">
                        🔊 English
                    </button>

                    <button type="button" id="listenBoth">
                        🔊 Both
                    </button>

                    <button
                        type="button"
                        class="secondary"
                        id="flip"
                    >
                        ↻ Flip
                    </button>

                </div>

                <div class="navigation">

                    <button type="button" id="previous">
                        ← Previous
                    </button>

                    <button type="button" id="shuffle">
                        ⇄ Shuffle
                    </button>

                    <button
                        type="button"
                        class="primary"
                        id="next"
                    >
                        Next →
                    </button>

                </div>

            </section>

            <!-- LISTENING AND STUDY OPTIONS -->

            <section
                id="optionsPanel"
                class="options-panel"
                aria-label="Listening and study options"
                hidden
            >

                <div class="options-heading">

                    <h2>Listening &amp; Study Options</h2>

                    <p>
                        Customize your vocabulary study
                        and listening experience.
                    </p>

                </div>

                <div class="options-content">

                    <div class="options-grid">

                        <div class="option">

                            <label for="speed">
                                Pronunciation speed
                            </label>

                            <select id="speed">
                                <option value="0.75">Slow</option>
                                <option value="1" selected>
                                    Normal
                                </option>
                                <option value="1.15">Fast</option>
                            </select>

                        </div>

                        <div class="option">

                            <label for="languagePause">
                                Pause between languages
                            </label>

                            <select id="languagePause">
                                <option value="1000">1 second</option>
                                <option value="2000">2 seconds</option>
                                <option value="3000" selected>
                                    3 seconds
                                </option>
                                <option value="5000">5 seconds</option>
                                <option value="8000">8 seconds</option>
                            </select>

                        </div>

                        <div class="option">

                            <label for="autoPronunciation">
                                Automatic pronunciation
                            </label>

                            <select id="autoPronunciation">
                                <option value="off" selected>
                                    Off
                                </option>
                                <option value="es">Spanish</option>
                                <option value="en">English</option>
                                <option value="both">Both</option>
                            </select>

                        </div>

                        <div class="option">

                            <label for="audioOrder">
                                Pronunciation order
                            </label>

                            <select id="audioOrder">
                                <option value="es-en" selected>
                                    Spanish first
                                </option>
                                <option value="en-es">
                                    English first
                                </option>
                            </select>

                        </div>

                        <div class="option">

                            <label for="playLanguage">
                                Play all languages
                            </label>

                            <select id="playLanguage">
                                <option value="both" selected>
                                    Both
                                </option>
                                <option value="es">Spanish</option>
                                <option value="en">English</option>
                            </select>

                        </div>

                        <div class="option">

                            <label for="cardPause">
                                Pause between cards
                            </label>

                            <select id="cardPause">
                                <option value="1000">1 second</option>
                                <option value="2000" selected>
                                    2 seconds
                                </option>
                                <option value="3000">3 seconds</option>
                                <option value="5000">5 seconds</option>
                            </select>

                        </div>

                    </div>

                    <div class="check-options">

                        <label class="check-option">

                            <input
                                type="checkbox"
                                id="syncCards"
                                checked
                            >

                            <span>
                                Automatically flip cards during playback

                                <span class="check-description">
                                    Display the language being spoken
                                    during Play all.
                                </span>
                            </span>

                        </label>

                        <label class="check-option">

                            <input
                                type="checkbox"
                                id="repeat"
                            >

                            <span>
                                Repeat vocabulary list

                                <span class="check-description">
                                    Return to the first card
                                    after the last word.
                                </span>
                            </span>

                        </label>

                    </div>

                    <div class="options-bottom">

                        <button
                            type="button"
                            id="resetSettings"
                        >
                            Restore default settings
                        </button>

                    </div>

                </div>

            </section>

            <!-- PLAYBACK STATUS -->

            <div
                class="status"
                id="status"
                role="status"
                aria-live="polite"
            ></div>

            <!-- CONTINUOUS PLAYBACK -->

            <div class="player">

                <button
                    type="button"
                    class="primary"
                    id="playAll"
                >
                    ▶ Play all
                </button>

                <button
                    type="button"
                    id="pause"
                    disabled
                >
                    ⏸ Pause
                </button>

                <button
                    type="button"
                    id="stop"
                    disabled
                >
                    ■ Stop
                </button>

                <button type="button" id="restart">
                    ↺ Restart
                </button>

            </div>

            <p class="player-note">
                Play all begins with the current card.
            </p>

            <button
                type="button"
                class="options-toggle"
                id="toggleOptions"
                aria-expanded="false"
                aria-controls="optionsPanel"
            >

                <span id="optionsButtonText">
                    ⚙ Listening &amp; Study Options
                </span>

                <span id="optionsArrow">▼</span>

            </button>

        </main>

        <footer>

            <div class="brand">
                Spanish with Vazquez
            </div>

            <div class="motto">
Cada palabra tiene memoria.
            </div>

        </footer>
    `;

    /* =================================================
       ACTIVITY DATA
       ================================================= */

    const get = id => document.getElementById(id);

    get("activityTitle").textContent =
        config.title || "Vocabulary Practice";

    const decks = config.decks.map(deck => ({
        id: deck.id,
        title: deck.title,
        group: deck.group || "",
        vocabulary: deck.vocabulary.map(card => ({es: card.es, en: card.en}))
    }));
    const deckSelect = get("deckSelect");
    const groups = new Map();
    decks.forEach((deck, index) => {
        let parent = deckSelect;
        if (deck.group) {
            if (!groups.has(deck.group)) {
                const group = document.createElement("optgroup");
                group.label = deck.group;
                deckSelect.appendChild(group);
                groups.set(deck.group, group);
            }
            parent = groups.get(deck.group);
        }
        const option = document.createElement("option");
        option.value = String(index);
        option.lang = "es";
        option.textContent = `${deck.title} · ${deck.vocabulary.length} cards`;
        parent.appendChild(option);
    });

    if (config.headerImage) {
        const emblem = get("collectionEmblem");
        emblem.src = config.headerImage.src;
        emblem.alt = config.headerImage.alt || "";
        emblem.hidden = false;
        root.classList.add("has-collection-emblem");
    }

    document.title =
        "Spanish with Vazquez | " +
        (config.title || "Vocabulary Practice");

    let vocabulary = decks[0].vocabulary;

    /* =================================================
       APPLICATION STATE
       ================================================= */

    let deckIndex = 0;
    const deckStates = new Map();
    let cards = [...vocabulary];
    let current = 0;
    let flipped = false;
    let direction = "es-en";

    let voices = [];
    let activeSpeech = null;
    let playbackId = 0;

    let playingAll = false;
    let paused = false;

    let pendingSpeech = null;
    let pendingDelay = null;

    let optionsOpen = false;

    const speechSupported =
        "speechSynthesis" in window &&
        "SpeechSynthesisUtterance" in window;

    /* =================================================
       STATUS MESSAGES
       ================================================= */

    function setStatus(message) {
        get("status").textContent = message;
    }

    /* =================================================
       DISPLAY THE CURRENT FLASHCARD
       ================================================= */

    function render() {

        const card = cards[current];

        const spanishVisible =
            direction === "es-en"
                ? !flipped
                : flipped;

        get("word").textContent =
            spanishVisible ? card.es : card.en;

        get("word").lang =
            spanishVisible ? "es-MX" : "en-US";

        get("language").textContent =
            spanishVisible ? "ESPAÑOL" : "ENGLISH";

        get("counter").textContent =
            `CARD ${current + 1} OF ${cards.length}`;

        get("progressBar").style.width =
            `${((current + 1) / cards.length) * 100}%`;

        get("progress").setAttribute(
            "aria-valuemax",
            cards.length
        );

        get("progress").setAttribute(
            "aria-valuenow",
            current + 1
        );

        get("flashcard").classList.toggle(
            "reversed",
            flipped
        );

        get("cardHint").textContent =
            playingAll && get("syncCards").checked
                ? "Automatic listening mode"
                : "Click to flip the card";

        get("previous").disabled = current === 0;

        get("next").disabled =
            current === cards.length - 1;

        updatePlayer();
    }

    /* =================================================
       READING NAVIGATION
       ================================================= */

    function renderDeckNavigation() {
        const deck = decks[deckIndex];
        get("activitySubtitle").textContent = deck.title;
        get("activitySubtitle").hidden = false;
        get("activitySubtitle").lang = "es";
        deckSelect.value = String(deckIndex);
        get("deckPrevious").disabled = deckIndex === 0;
        get("deckNext").disabled = deckIndex === decks.length - 1;
        get("deckPosition").textContent =
            `Reading ${deckIndex + 1} of ${decks.length}`;
    }

    function selectDeck(index, origin) {
        if (!Number.isInteger(index) || index < 0 ||
            index >= decks.length || index === deckIndex) return;

        cancelPlayback();
        deckStates.set(deckIndex, {
            cards: [...cards],
            current,
            flipped,
            direction
        });
        deckIndex = index;
        vocabulary = decks[deckIndex].vocabulary;
        const saved = deckStates.get(deckIndex);
        cards = saved ? [...saved.cards] : [...vocabulary];
        current = saved ? saved.current : 0;
        flipped = saved && saved.direction === direction ? saved.flipped : false;

        // Preferences belong to the study session, while card position and shuffle
        // belong to each reading. Never automatically resume a previous audio queue.
        setOptions(false, false);
        renderDeckNavigation();
        render();
        if (origin && origin.disabled) deckSelect.focus({preventScroll:true});
    }

    /* =================================================
       FLIP CARD
       ================================================= */

    function flipCard() {

        if (playingAll && get("syncCards").checked) {
            return;
        }

        flipped = !flipped;

        render();
    }

    function showLanguage(language) {

        const frontLanguage =
            direction === "es-en" ? "es" : "en";

        flipped = language !== frontLanguage;

        render();
    }

    /* =================================================
       OPTIONS PANEL
       ================================================= */

    function setOptions(open, moveFocus = true) {

        optionsOpen = open;

        get("studyView").hidden = open;

        get("optionsPanel").hidden = !open;

        get("toggleOptions").setAttribute(
            "aria-expanded",
            String(open)
        );

        get("optionsButtonText").textContent =
            open
                ? "← Back to Flashcards"
                : "⚙ Listening & Study Options";

        get("optionsArrow").textContent =
            open ? "▲" : "▼";

        if (moveFocus) {

            if (open) {
                get("speed").focus();
            } else {
                get("toggleOptions").focus();
            }
        }
    }

    /* =================================================
       RESTORE DEFAULT SETTINGS
       ================================================= */

    function resetSettings() {

        cancelPlayback();

        get("speed").value = "1";

        get("languagePause").value = "3000";

        get("autoPronunciation").value = "off";

        get("audioOrder").value = "es-en";

        get("playLanguage").value = "both";

        get("cardPause").value = "2000";

        get("syncCards").checked = true;

        get("repeat").checked = false;

        get("direction").value = "es-en";

        direction = "es-en";

        flipped = false;

        render();

        setStatus("Default settings restored.");
    }

    /* =================================================
       SPEECH SYNTHESIS — AVAILABLE VOICES
       ================================================= */

    function loadVoices() {

        if (!speechSupported) return;

        voices = window.speechSynthesis.getVoices();
    }

    function findVoice(language) {

        loadVoices();

        const lang = voice =>
            voice.lang.toLowerCase().replace(/_/g, "-");

        if (language === "es") {

            return (

                voices.find(voice =>
                    lang(voice) === "es-mx"
                ) ||

                voices.find(voice =>
                    /^es-(us|419|co|ar|cl|pe)$/.test(
                        lang(voice)
                    )
                ) ||

                voices.find(voice =>
                    /^es(?:-|$)/.test(lang(voice))
                ) ||

                null
            );
        }

        return (

            voices.find(voice =>
                lang(voice) === "en-us"
            ) ||

            voices.find(voice =>
                /^en(?:-|$)/.test(lang(voice))
            ) ||

            null
        );
    }

    /* =================================================
       PLAYER BUTTON STATES
       ================================================= */

    function updatePlayer() {

        get("playAll").disabled =
            !speechSupported || playingAll;

        get("pause").disabled = !playingAll;

        get("stop").disabled =
            !playingAll &&
            !activeSpeech &&
            !pendingDelay;

        get("pause").textContent =
            paused ? "▶ Resume" : "⏸ Pause";

        const synchronizedPlayback =
            playingAll && get("syncCards").checked;

        get("flashcard").disabled =
            synchronizedPlayback;

        get("flip").disabled =
            synchronizedPlayback;

        get("listenSpanish").disabled =
            !speechSupported;

        get("listenEnglish").disabled =
            !speechSupported;

        get("listenBoth").disabled =
            !speechSupported;

        get("autoPronunciation").disabled =
            !speechSupported;
    }

    /* =================================================
       CANCEL CURRENT PLAYBACK
       ================================================= */

    function cancelPlayback(message = "") {

        playbackId++;

        playingAll = false;

        paused = false;

        if (pendingDelay) {

            const delay = pendingDelay;

            pendingDelay = null;

            clearTimeout(delay.timer);

            delay.resolve(false);
        }

        if (pendingSpeech) {

            const speech = pendingSpeech;

            pendingSpeech = null;

            speech.resolve(false);
        }

        activeSpeech = null;

        if (speechSupported) {

            window.speechSynthesis.cancel();

            if (window.speechSynthesis.paused) {
                window.speechSynthesis.resume();
            }
        }

        get("cardHint").textContent =
            "Click to flip the card";

        setStatus(message);

        updatePlayer();

        return playbackId;
    }

    /* =================================================
       PAUSABLE DELAYS
       ================================================= */

    function scheduleDelay(delay) {

        delay.started = Date.now();

        delay.timer = setTimeout(() => {

            if (pendingDelay !== delay) return;

            pendingDelay = null;

            delay.resolve(delay.id === playbackId);

            updatePlayer();

        }, delay.remaining);
    }

    function wait(milliseconds, id) {

        return new Promise(resolve => {

            if (id !== playbackId) {

                resolve(false);

                return;
            }

            pendingDelay = {

                id,

                remaining: milliseconds,

                started: 0,

                timer: null,

                resolve
            };

            if (!paused) {
                scheduleDelay(pendingDelay);
            }

            updatePlayer();
        });
    }

    /* =================================================
       PRONOUNCE A WORD OR EXPRESSION
       ================================================= */

    function speak(text, language, id) {

        return new Promise(resolve => {

            if (!speechSupported || id !== playbackId) {

                resolve(false);

                return;
            }

            const utterance =
                new SpeechSynthesisUtterance(text);

            const voice = findVoice(language);

            utterance.lang =
                voice
                    ? voice.lang
                    : language === "es"
                        ? "es-MX"
                        : "en-US";

            if (voice) {
                utterance.voice = voice;
            }

            utterance.rate =
                Number(get("speed").value);

            utterance.pitch = 1;

            utterance.volume = 1;

            activeSpeech = utterance;

            pendingSpeech = {
                utterance,
                resolve
            };

            function finish(success, message = "") {

                if (
                    !pendingSpeech ||
                    pendingSpeech.utterance !== utterance
                ) {
                    return;
                }

                pendingSpeech = null;

                activeSpeech = null;

                if (id === playbackId) {

                    setStatus(message);

                    updatePlayer();
                }

                resolve(
                    success && id === playbackId
                );
            }

            utterance.onstart = () => {

                if (
                    id !== playbackId ||
                    !pendingSpeech ||
                    pendingSpeech.utterance !== utterance
                ) {
                    return;
                }

                if (
                    playingAll &&
                    get("syncCards").checked
                ) {
                    showLanguage(language);
                }

                const languageName =
                    language === "es"
                        ? "Spanish"
                        : "English";

                setStatus(
                    paused
                        ? "Playback paused."
                        : `Playing ${languageName} pronunciation...`
                );
            };

            utterance.onend = () => {
                finish(true);
            };

            utterance.onerror = event => {

                if (
                    event.error === "canceled" ||
                    event.error === "interrupted"
                ) {

                    finish(false);

                } else {

                    finish(
                        false,
                        "Audio unavailable. Please try another browser."
                    );
                }
            };

            try {

                window.speechSynthesis.speak(utterance);

            } catch (error) {

                finish(
                    false,
                    "Audio unavailable. Please try another browser."
                );
            }

            updatePlayer();
        });
    }

    /* =================================================
       BILINGUAL PRONUNCIATION
       ================================================= */

    function firstLanguage(mode) {

        if (mode === "es" || mode === "en") {
            return mode;
        }

        return get("audioOrder").value === "es-en"
            ? "es"
            : "en";
    }

    async function pronounceCard(card, mode, id) {

        if (mode === "es") {
            return speak(card.es, "es", id);
        }

        if (mode === "en") {
            return speak(card.en, "en", id);
        }

        const first = firstLanguage(mode);

        const second =
            first === "es" ? "en" : "es";

        const firstCompleted =
            await speak(card[first], first, id);

        if (!firstCompleted) return false;

        setStatus(
            paused
                ? "Playback paused."
                : "Think of the translation..."
        );

        const delayCompleted = await wait(

            Number(get("languagePause").value),

            id
        );

        if (!delayCompleted) return false;

        return speak(card[second], second, id);
    }

    /* =================================================
       MANUAL PRONUNCIATION
       ================================================= */

    async function manualPronunciation(mode) {

        const id = cancelPlayback();

        await pronounceCard(cards[current], mode, id);

        if (id === playbackId) {
            updatePlayer();
        }
    }

    /* =================================================
       AUTOMATIC PRONUNCIATION
       ================================================= */

    function autoPronounce() {

        const mode =
            get("autoPronunciation").value;

        if (mode === "off") return;

        manualPronunciation(mode);
    }

    /* =================================================
       PREVIOUS AND NEXT CARD
       ================================================= */

    function moveCard(amount) {

        cancelPlayback();

        current = Math.max(

            0,

            Math.min(
                cards.length - 1,
                current + amount
            )
        );

        flipped = false;

        render();

        autoPronounce();
    }

    /* =================================================
       SHUFFLE VOCABULARY
       ================================================= */

    function shuffleCards() {

        cancelPlayback();

        for (let i = cards.length - 1; i > 0; i--) {

            const j =
                Math.floor(Math.random() * (i + 1));

            [cards[i], cards[j]] =
                [cards[j], cards[i]];
        }

        current = 0;

        flipped = false;

        render();

        setStatus("Cards shuffled.");

        autoPronounce();
    }

    /* =================================================
       RESTART VOCABULARY
       ================================================= */

    function restartCards() {

        cancelPlayback();

        cards = [...vocabulary];

        current = 0;

        flipped = false;

        setOptions(false, false);

        render();

        setStatus("Vocabulary restarted.");

        autoPronounce();
    }

    /* =================================================
       CONTINUOUS PLAYBACK
       ================================================= */

    async function playAllCards() {

        const id = cancelPlayback();

        if (!speechSupported) {

            setStatus(
                "Audio is unavailable in this browser."
            );

            return;
        }

        setOptions(false, false);

        playingAll = true;

        paused = false;

        let completed = false;

        updatePlayer();

        while (
            id === playbackId &&
            playingAll
        ) {

            const mode = get("playLanguage").value;

            flipped = false;

            if (get("syncCards").checked) {

                showLanguage(firstLanguage(mode));

            } else {

                render();
            }

            const cardCompleted =
                await pronounceCard(

                    cards[current],

                    mode,

                    id
                );

            if (!cardCompleted) break;

            const lastCard =
                current === cards.length - 1;

            if (lastCard && !get("repeat").checked) {

                completed = true;

                break;
            }

            setStatus(
                paused
                    ? "Playback paused."
                    : "Next card in a moment..."
            );

            const delayCompleted = await wait(

                Number(get("cardPause").value),

                id
            );

            if (!delayCompleted) break;

            current = lastCard
                ? 0
                : current + 1;
        }

        if (id !== playbackId) return;

        playingAll = false;

        paused = false;

        render();

        if (completed) {

            setStatus(
                "Vocabulary review completed!"
            );
        }

        updatePlayer();
    }

    /* =================================================
       PAUSE AND RESUME
       ================================================= */

    function togglePause() {

        if (!playingAll) return;

        if (!paused) {

            paused = true;

            if (pendingDelay) {

                clearTimeout(pendingDelay.timer);

                const elapsed =
                    Date.now() - pendingDelay.started;

                pendingDelay.remaining =
                    Math.max(

                        0,

                        pendingDelay.remaining - elapsed
                    );
            }

            if (activeSpeech) {
                window.speechSynthesis.pause();
            }

            setStatus("Playback paused.");

        } else {

            paused = false;

            if (speechSupported) {
                window.speechSynthesis.resume();
            }

            if (pendingDelay) {
                scheduleDelay(pendingDelay);
            }

            setStatus("Playback resumed.");
        }

        updatePlayer();
    }

    /* =================================================
       EVENT LISTENERS
       ================================================= */

    deckSelect.addEventListener("change", () => {
        selectDeck(Number(deckSelect.value), deckSelect);
    });
    get("deckPrevious").addEventListener("click", () => {
        selectDeck(deckIndex - 1, get("deckPrevious"));
    });
    get("deckNext").addEventListener("click", () => {
        selectDeck(deckIndex + 1, get("deckNext"));
    });

    get("flashcard").addEventListener(
        "click",
        flipCard
    );

    get("flip").addEventListener(
        "click",
        flipCard
    );

    get("listenSpanish").addEventListener(
        "click",
        () => manualPronunciation("es")
    );

    get("listenEnglish").addEventListener(
        "click",
        () => manualPronunciation("en")
    );

    get("listenBoth").addEventListener(
        "click",
        () => manualPronunciation("both")
    );

    get("previous").addEventListener(
        "click",
        () => moveCard(-1)
    );

    get("next").addEventListener(
        "click",
        () => moveCard(1)
    );

    get("shuffle").addEventListener(
        "click",
        shuffleCards
    );

    get("restart").addEventListener(
        "click",
        restartCards
    );

    get("playAll").addEventListener(
        "click",
        playAllCards
    );

    get("pause").addEventListener(
        "click",
        togglePause
    );

    get("stop").addEventListener(
        "click",
        () => cancelPlayback("Playback stopped.")
    );

    get("toggleOptions").addEventListener(
        "click",
        () => setOptions(!optionsOpen)
    );

    get("resetSettings").addEventListener(
        "click",
        resetSettings
    );

    /* STUDY DIRECTION */

    get("direction").addEventListener(
        "change",
        () => {

            cancelPlayback();

            direction = get("direction").value;

            flipped = false;

            render();

            autoPronounce();
        }
    );

    /* AUTOMATIC PRONUNCIATION SETTING */

    get("autoPronunciation").addEventListener(
        "change",
        () => {

            if (playingAll) return;

            cancelPlayback();

            autoPronounce();
        }
    );

    /* SYNCHRONIZED FLASHCARDS */

    get("syncCards").addEventListener(
        "change",
        render
    );

    /* =================================================
       KEYBOARD NAVIGATION
       ================================================= */

    document.addEventListener("keydown", event => {

        if (event.key === "Escape" && optionsOpen) {

            setOptions(false);

            return;
        }

        const tag =
            event.target.tagName || "";

        if (
            optionsOpen ||
            /INPUT|SELECT|TEXTAREA|BUTTON/.test(tag)
        ) {
            return;
        }

        if (
            event.key === "ArrowLeft" &&
            current > 0
        ) {

            event.preventDefault();

            moveCard(-1);
        }

        if (
            event.key === "ArrowRight" &&
            current < cards.length - 1
        ) {

            event.preventDefault();

            moveCard(1);
        }
    });

    /* STOP AUDIO WHEN LEAVING THE PAGE */

    window.addEventListener(
        "pagehide",
        () => cancelPlayback()
    );

    /* =================================================
       INITIALIZE APPLICATION
       ================================================= */

    if (speechSupported) {

        loadVoices();

        window.speechSynthesis.addEventListener(
            "voiceschanged",
            loadVoices
        );

    } else {

        setStatus(
            "Audio is unavailable in this browser."
        );
    }

    renderDeckNavigation();
    render();

})();

/* =====================================================
   END OF UNIVERSAL FLASHCARDS ENGINE
   Spanish with Vazquez
   ===================================================== */