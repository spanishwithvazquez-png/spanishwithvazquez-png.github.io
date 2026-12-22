(function () {
    "use strict";

    const config = window.grammarPracticeConfig || {};
    const multiPractice = Array.isArray(config.practices) && config.practices.length > 0;
    const practices = multiPractice ? config.practices : [config];
    const savedStates = new Map();
    let currentPractice = 0;
    let exercises = [];
    const app = document.getElementById("grammar-practice-app");

    if (!app) {
        return;
    }

    const blanks = [];
    let activeInput = null;
    let solutionsVisible = false;

    /* APPLICATION STRUCTURE */

    app.innerHTML = `
        <div class="gp-app">

            <header class="gp-header">
                <img class="gp-header-art" src="/shared/cervantes-quill.png"
                     alt="" width="1536" height="1024" decoding="async">
                <div class="gp-header-text">
                    <p class="gp-ornament" aria-hidden="true">❧ ━━━━━ ❦ ━━━━━ ❧</p>
                    <p class="gp-edition" lang="es">CUADERNO DE PRÁCTICAS</p>
                    <p class="gp-brand" lang="es">EL RINCÓN DE CERVANTES</p>
                    <p class="gp-motto" lang="es">De la lectura a la conversación</p>
                    <div class="gp-subtitle" id="gpSubtitle"></div>
                    <p class="gp-ornament" aria-hidden="true">❧ ───── ❦ ───── ❧</p>
                    <h1 class="gp-title" id="gpTitle"></h1>
                    <p class="gp-spanish-title" id="gpSpanishTitle" lang="es" hidden></p>
                </div>
                <img class="gp-header-art" src="/shared/cervantes-lance.png"
                     alt="" width="1536" height="1024" decoding="async">
            </header>

            <nav class="gp-navigation" id="gpNavigation" aria-label="Practice navigation" hidden>
                <label class="gp-navigation-label" for="gpPracticeSelect">Select a practice</label>
                <select class="gp-practice-select" id="gpPracticeSelect"></select>
                <div class="gp-navigation-controls">
                    <button type="button" id="gpPrevious">Previous</button>
                    <span class="gp-practice-count" id="gpPracticeCount" aria-live="polite"></span>
                    <button type="button" id="gpNext">Next</button>
                </div>
            </nav>

            <section class="gp-progress-panel">

                <div class="gp-progress-info">

                    <div class="gp-activity-label">
                        <span class="gp-activity-icon" aria-hidden="true">⌨</span>
                        <span>Interactive Grammar Practice</span>
                    </div>

                    <div class="gp-progress-count" id="gpProgressCount">
                        0 / 0 answered
                    </div>

                </div>

                <div
                    class="gp-progress-track"
                    id="gpProgressTrack"
                    role="progressbar"
                    aria-label="Practice completion"
                    aria-valuemin="0"
                    aria-valuemax="100"
                    aria-valuenow="0">

                    <div
                        class="gp-progress-bar"
                        id="gpProgressBar">
                    </div>

                </div>

            </section>

            <main class="gp-content">
                <h2 class="gp-practice-heading" id="gpPracticeHeading" hidden></h2>

                <div
                    class="gp-instructions"
                    id="gpInstructions">
                </div>

                <div
                    class="gp-exercises"
                    id="gpExercises"
                    lang="es">
                </div>

                <div class="gp-keyboard">

                    <span class="gp-keyboard-label">
                        Spanish Characters
                    </span>

                    <div
                        class="gp-accents"
                        id="gpAccents">
                    </div>

                </div>

                <div class="gp-controls">

                    <button
                        type="button"
                        class="gp-button gp-button-primary"
                        id="gpCheck">
                        Check Answers
                    </button>

                    <button
                        type="button"
                        class="gp-button"
                        id="gpRetry">
                        Retry
                    </button>

                    <button
                        type="button"
                        class="gp-button"
                        id="gpSolution">
                        Show Solution
                    </button>

                    <button
                        type="button"
                        class="gp-button"
                        id="gpRestart">
                        Restart
                    </button>

                </div>

                <div
                    class="gp-feedback"
                    id="gpFeedback"
                    role="status"
                    aria-live="polite"
                    hidden>
                </div>

            </main>

            <footer class="gp-footer" lang="es">
                De la gramática a la conversación.
            </footer>

        </div>
    `;

    /* ELEMENT REFERENCES */

    const title = document.getElementById("gpTitle");
    const subtitle = document.getElementById("gpSubtitle");
    const instructions = document.getElementById("gpInstructions");

    const exercisesContainer =
        document.getElementById("gpExercises");

    const accentsContainer =
        document.getElementById("gpAccents");

    const feedback =
        document.getElementById("gpFeedback");

    const progressCount =
        document.getElementById("gpProgressCount");

    const progressBar =
        document.getElementById("gpProgressBar");

    const progressTrack =
        document.getElementById("gpProgressTrack");

    const checkButton =
        document.getElementById("gpCheck");

    const retryButton =
        document.getElementById("gpRetry");

    const solutionButton =
        document.getElementById("gpSolution");

    const restartButton =
        document.getElementById("gpRestart");

    title.textContent =
        config.title || "Grammar Practice";

    subtitle.textContent =
        config.subtitle || "";

    instructions.textContent =
        config.instructions ||
        "Complete each sentence with the correct answer.";

    subtitle.hidden = !config.subtitle;

    /* Editorial subtitle. Existing workbooks do not need to change their config. */
    const spanishTitles = {
        "present indicative": "El presente del indicativo",
        "preterite": "El pretérito",
        "preterite indicative": "El pretérito",
        "imperfect": "El imperfecto del indicativo",
        "imperfect indicative": "El imperfecto del indicativo",
        "preterite vs. imperfect": "El pretérito y el imperfecto",
        "preterite vs imperfect": "El pretérito y el imperfecto",
        "preterite versus imperfect": "El pretérito y el imperfecto",
        "preterite vs. imperfect indicative": "El pretérito y el imperfecto",
        "future": "El futuro del indicativo",
        "future indicative": "El futuro del indicativo",
        "conditional simple": "El condicional simple",
        "simple conditional": "El condicional simple",
        "present perfect": "El pretérito perfecto compuesto",
        "past perfect": "El pretérito pluscuamperfecto",
        "future perfect": "El futuro compuesto",
        "conditional perfect": "El condicional compuesto",
        "present subjunctive": "El presente del subjuntivo",
        "uses of the present subjunctive": "Usos del presente del subjuntivo",
        "commands": "El imperativo",
        "imperfect subjunctive": "El imperfecto del subjuntivo",
        "present perfect subjunctive": "El pretérito perfecto del subjuntivo",
        "past perfect subjunctive": "El pluscuamperfecto del subjuntivo"
    };
    const spanishTitle = document.getElementById("gpSpanishTitle");
    const titleKey = title.textContent.toLowerCase().trim().replace(/\s+/g, " ");
    const spanishLabel = config.spanishTitle || spanishTitles[titleKey] || "";
    spanishTitle.textContent = spanishLabel;
    spanishTitle.hidden = !spanishLabel;


    const navigation = document.getElementById("gpNavigation");
    const practiceSelect = document.getElementById("gpPracticeSelect");
    const practiceCount = document.getElementById("gpPracticeCount");
    const practiceHeading = document.getElementById("gpPracticeHeading");
    const previousButton = document.getElementById("gpPrevious");
    const nextButton = document.getElementById("gpNext");

    /* TEXT NORMALIZATION */

    function normalize(value) {
        return String(value)
            .normalize("NFC")
            .trim()
            .replace(/\s+/g, " ")
            .toLocaleLowerCase("es");
    }

    function removeAccents(value) {

        const replacements = {
            "á": "a",
            "é": "e",
            "í": "i",
            "ó": "o",
            "ú": "u"
        };

        return normalize(value).replace(
            /[áéíóú]/g,
            character => replacements[character]
        );
    }

    /* PROGRESS BAR */

    function updateProgress() {

        const total = blanks.length;

        const answered = blanks.filter(
            blank => blank.input.value.trim() !== ""
        ).length;

        const percentage = total
            ? Math.round((answered / total) * 100)
            : 0;

        if (solutionsVisible) {

            progressCount.textContent = "Solutions displayed";

            progressBar.style.width = "100%";

            progressTrack.setAttribute(
                "aria-valuenow",
                "100"
            );

            progressTrack.setAttribute(
                "aria-valuetext",
                "Solutions displayed"
            );

        } else {

            progressCount.textContent =
                `${answered} / ${total} answered`;

            progressBar.style.width =
                `${percentage}%`;

            progressTrack.setAttribute(
                "aria-valuenow",
                String(percentage)
            );

            progressTrack.setAttribute(
                "aria-valuetext",
                `${answered} of ${total} answered`
            );

        }
    }

    /* FEEDBACK MANAGEMENT */

    function hideFeedback() {

        feedback.hidden = true;

        feedback.className = "gp-feedback";

        feedback.replaceChildren();
    }

    function showFeedback(heading, messages, type) {

        feedback.replaceChildren();

        feedback.className = "gp-feedback";

        if (type === "success") {
            feedback.classList.add("gp-success");
        } else {
            feedback.classList.add("gp-review");
        }

        if (heading) {

            const score = document.createElement("div");

            score.className = "gp-score";

            score.textContent = heading;

            feedback.appendChild(score);
        }

        messages.forEach(message => {

            const paragraph = document.createElement("p");

            paragraph.textContent = message;

            feedback.appendChild(paragraph);

        });

        feedback.hidden = false;
    }

    /* ANSWER STATUS */

    const statusClasses = [
        "gp-correct",
        "gp-incorrect",
        "gp-accent-error",
        "gp-unanswered",
        "gp-solution"
    ];

    function clearStatus(blank) {

        blank.input.classList.remove(...statusClasses);

        blank.status.classList.remove(...statusClasses);

        blank.status.textContent = "";

        blank.accessibleStatus.textContent = "";

        blank.input.removeAttribute("aria-invalid");

        blank.state = null;
    }

    function markAnswer(blank, state) {

        clearStatus(blank);

        blank.state = state;

        switch (state) {

            case "correct":

                blank.input.classList.add("gp-correct");

                blank.status.classList.add("gp-correct");

                blank.status.textContent = "✓";

                blank.accessibleStatus.textContent =
                    "Correct answer.";

                blank.input.setAttribute(
                    "aria-invalid",
                    "false"
                );

                break;

            case "incorrect":

                blank.input.classList.add("gp-incorrect");

                blank.status.classList.add("gp-incorrect");

                blank.status.textContent = "✗";

                blank.accessibleStatus.textContent =
                    "Incorrect answer.";

                blank.input.setAttribute(
                    "aria-invalid",
                    "true"
                );

                break;

            case "accent":

                blank.input.classList.add("gp-accent-error");

                blank.status.classList.add("gp-accent-error");

                blank.status.textContent = "!";

                blank.accessibleStatus.textContent =
                    "Check the written accents.";

                blank.input.setAttribute(
                    "aria-invalid",
                    "true"
                );

                break;

            case "empty":

                blank.input.classList.add("gp-unanswered");

                blank.status.classList.add("gp-unanswered");

                blank.status.textContent = "—";

                blank.accessibleStatus.textContent =
                    "Unanswered.";

                break;

            case "solution":

                blank.input.classList.add("gp-solution");

                blank.status.classList.add("gp-solution");

                blank.status.textContent = "✓";

                blank.accessibleStatus.textContent =
                    "Solution displayed.";

                break;

        }
    }

    /* ANSWER EVALUATION */

    function evaluateAnswer(blank) {

        const response = normalize(blank.input.value);

        if (!response) {
            return "empty";
        }

        const exactMatch = blank.answers.some(
            answer => normalize(answer) === response
        );

        if (exactMatch) {
            return "correct";
        }

        const accentMatch = blank.answers.some(
            answer =>
                removeAccents(answer) ===
                removeAccents(response)
        );

        if (accentMatch) {
            return "accent";
        }

        return "incorrect";
    }

    /* CREATE ANSWER FIELDS */

    function createBlank(answerText) {

        const answers = answerText
            .split("/")
            .map(answer => answer.trim())
            .filter(Boolean);

        const number = blanks.length + 1;

        const fragment = document.createDocumentFragment();

        const input = document.createElement("input");

        input.type = "text";

        input.className = "gp-input";

        input.id = `gpAnswer${number}`;

        input.autocomplete = "off";

        input.setAttribute("autocorrect", "off");

        input.setAttribute("autocapitalize", "off");

        input.setAttribute("spellcheck", "false");

        input.setAttribute("lang", "es");

        input.setAttribute(
            "aria-label",
            `Answer ${number}`
        );

        const longestAnswer = Math.max(
            0,
            ...answers.map(answer => answer.length)
        );

        if (longestAnswer > 12) {
            input.classList.add("gp-input-wide");
        }

        const status = document.createElement("span");

        status.className = "gp-status";

        status.setAttribute("aria-hidden", "true");

        const accessibleStatus =
            document.createElement("span");

        accessibleStatus.className = "gp-sr-only";

        accessibleStatus.id = `gpStatus${number}`;

        input.setAttribute(
            "aria-describedby",
            accessibleStatus.id
        );

        const blank = {
            input,
            status,
            accessibleStatus,
            answers,
            state: null
        };

        blanks.push(blank);

        input.addEventListener("focus", function () {

            if (!input.readOnly) {
                activeInput = input;
            }

        });

        input.addEventListener("input", function () {

            clearStatus(blank);

            hideFeedback();

            updateProgress();

        });

        input.addEventListener("keydown", function (event) {

            if (event.key !== "Enter") {
                return;
            }

            event.preventDefault();

            if (solutionsVisible) {
                return;
            }

            const currentIndex = blanks.indexOf(blank);

            const nextBlank = blanks
                .slice(currentIndex + 1)
                .find(item => !item.input.readOnly);

            if (nextBlank) {

                nextBlank.input.focus();

            } else {

                checkAnswers();

            }

        });

        fragment.appendChild(input);

        fragment.appendChild(status);

        fragment.appendChild(accessibleStatus);

        return fragment;
    }

    /* RENDER TEXT AND GRAMMATICAL CUES */

    function appendText(container, text) {

        const parts = String(text).split(
            /(\([^()]*\)|\n)/g
        );

        parts.forEach(part => {

            if (!part) {
                return;
            }

            if (part === "\n") {

                container.appendChild(
                    document.createElement("br")
                );

            } else if (
                part.startsWith("(") &&
                part.endsWith(")")
            ) {

                const cue = document.createElement("span");

                cue.className = "gp-cue";

                cue.textContent = part;

                container.appendChild(cue);

            } else {

                container.appendChild(
                    document.createTextNode(part)
                );

            }

        });
    }

    /* ASTERISK-BASED ANSWER FORMAT */

    function renderText(container, text) {

        const expression = /\*([^*\n]+)\*/g;

        let lastIndex = 0;

        let match;

        while ((match = expression.exec(text)) !== null) {

            appendText(
                container,
                text.slice(lastIndex, match.index)
            );

            container.appendChild(
                createBlank(match[1])
            );

            lastIndex = expression.lastIndex;

        }

        appendText(
            container,
            text.slice(lastIndex)
        );
    }

    /* RENDER EXERCISES */

    function renderExercises() {

        exercisesContainer.replaceChildren();

        let sentenceNumber = 0;

        exercises.forEach(exercise => {

            const item = typeof exercise === "string"
                ? {
                    type: "sentence",
                    text: exercise
                }
                : exercise;

            const type = item.type || "sentence";

            const text = String(item.text || "");

            if (type === "paragraph") {

                const paragraph =
                    document.createElement("div");

                paragraph.className = "gp-paragraph";

                renderText(paragraph, text);

                exercisesContainer.appendChild(paragraph);

            } else if (type === "dialogue") {

                const dialogue =
                    document.createElement("div");

                dialogue.className = "gp-dialogue";

                if (item.speaker) {

                    const speaker =
                        document.createElement("span");

                    speaker.className = "gp-speaker";

                    speaker.textContent =
                        item.speaker + ": ";

                    dialogue.appendChild(speaker);

                }

                renderText(dialogue, text);

                exercisesContainer.appendChild(dialogue);

            } else {

                sentenceNumber++;

                const row = document.createElement("div");

                row.className = "gp-item";

                const number =
                    document.createElement("span");

                number.className = "gp-number";

                number.textContent =
                    sentenceNumber + ".";

                const sentence =
                    document.createElement("div");

                sentence.className = "gp-sentence";

                renderText(sentence, text);

                row.appendChild(number);

                row.appendChild(sentence);

                exercisesContainer.appendChild(row);

            }

        });

        updateProgress();
    }

    /* CHECK ANSWERS */

    function checkAnswers() {

        if (solutionsVisible) {
            return;
        }

        let correct = 0;
        let incorrect = 0;
        let accentErrors = 0;
        let unanswered = 0;

        blanks.forEach(blank => {

            const result = evaluateAnswer(blank);

            markAnswer(blank, result);

            switch (result) {

                case "correct":
                    correct++;
                    break;

                case "incorrect":
                    incorrect++;
                    break;

                case "accent":
                    accentErrors++;
                    break;

                case "empty":
                    unanswered++;
                    break;

            }

        });

        const total = blanks.length;

        const percentage = total
            ? Math.round((correct / total) * 100)
            : 0;

        const messages = [];

        if (total > 0 && correct === total) {

            messages.push(
                "Excellent! All your answers are correct."
            );

            showFeedback(
                `Score: ${correct} / ${total} (${percentage}%)`,
                messages,
                "success"
            );

        } else {

            if (incorrect > 0) {

                messages.push(
                    `Incorrect answers: ${incorrect}.`
                );

            }

            if (accentErrors > 0) {

                messages.push(
                    `Accent errors: ${accentErrors}. ` +
                    "Check the written accents."
                );

            }

            if (unanswered > 0) {

                messages.push(
                    `Unanswered blanks: ${unanswered}.`
                );

            }

            if (total > 0) {

                messages.push(
                    "Select Retry to practice the remaining answers."
                );

            } else {

                messages.push(
                    "No answer fields are available."
                );

            }

            showFeedback(
                `Score: ${correct} / ${total} (${percentage}%)`,
                messages,
                "review"
            );

        }

        updateProgress();
    }

    /* RETRY */

    function retryAnswers() {

        if (solutionsVisible) {
            return;
        }

        let firstEditable = null;

        blanks.forEach(blank => {

            if (evaluateAnswer(blank) === "correct") {

                markAnswer(blank, "correct");

                blank.input.readOnly = true;

            } else {

                blank.input.readOnly = false;

                clearStatus(blank);

                if (!firstEditable) {
                    firstEditable = blank.input;
                }

            }

        });

        hideFeedback();

        updateProgress();

        activeInput = firstEditable;

        if (firstEditable) {

            firstEditable.focus();

        } else if (blanks.length > 0) {

            showFeedback(
                "Excellent!",
                ["All your answers are correct."],
                "success"
            );

        }
    }

    /* SHOW SOLUTIONS */

    function showSolutions() {

        solutionsVisible = true;

        activeInput = null;

        blanks.forEach(blank => {

            blank.input.value = blank.answers[0] || "";

            blank.input.readOnly = true;

            markAnswer(blank, "solution");

        });

        checkButton.disabled = true;

        retryButton.disabled = true;

        solutionButton.disabled = true;

        setKeyboardDisabled(true);

        updateProgress();

        showFeedback(
            "Solutions",
            [
                "The correct answers are displayed.",
                "Select Restart to practice again."
            ],
            "review"
        );
    }

    /* RESTART PRACTICE */

    function restartPractice() {

        solutionsVisible = false;

        activeInput = null;

        blanks.forEach(blank => {

            blank.input.value = "";

            blank.input.readOnly = false;

            clearStatus(blank);

        });

        checkButton.disabled = false;

        retryButton.disabled = false;

        solutionButton.disabled = false;

        setKeyboardDisabled(false);

        hideFeedback();

        updateProgress();

        if (blanks.length > 0) {

            activeInput = blanks[0].input;

            activeInput.focus();

        }
    }

    /* SPANISH CHARACTER KEYBOARD */

    const spanishCharacters = [
        "á", "é", "í", "ó", "ú",
        "ü", "ñ",
        "Á", "É", "Í", "Ó", "Ú",
        "Ü", "Ñ",
        "¿", "¡"
    ];

    function insertCharacter(character) {

        if (solutionsVisible) {
            return;
        }

        let target = activeInput;

        if (!target || target.readOnly) {

            const firstEditable = blanks.find(
                blank => !blank.input.readOnly
            );

            target = firstEditable
                ? firstEditable.input
                : null;

        }

        if (!target) {
            return;
        }

        const start = target.selectionStart ??
            target.value.length;

        const end = target.selectionEnd ??
            target.value.length;

        target.setRangeText(
            character,
            start,
            end,
            "end"
        );

        target.focus();

        activeInput = target;

        target.dispatchEvent(
            new Event("input", {
                bubbles: true
            })
        );
    }

    function renderKeyboard() {

        accentsContainer.replaceChildren();

        spanishCharacters.forEach(character => {

            const button =
                document.createElement("button");

            button.type = "button";

            button.className = "gp-accent-button";

            button.textContent = character;

            button.setAttribute(
                "aria-label",
                `Insert ${character}`
            );

            button.addEventListener(
                "mousedown",
                function (event) {
                    event.preventDefault();
                }
            );

            button.addEventListener(
                "click",
                function () {
                    insertCharacter(character);
                }
            );

            accentsContainer.appendChild(button);

        });
    }

    function setKeyboardDisabled(disabled) {

        accentsContainer
            .querySelectorAll("button")
            .forEach(button => {
                button.disabled = disabled;
            });

    }

    /* BUTTON EVENTS */

    checkButton.addEventListener(
        "click",
        checkAnswers
    );

    retryButton.addEventListener(
        "click",
        retryAnswers
    );

    solutionButton.addEventListener(
        "click",
        showSolutions
    );

    restartButton.addEventListener(
        "click",
        restartPractice
    );

    /* MULTI-PRACTICE NAVIGATION */

    function practiceName(index) {
        return practices[index].title || `Practice ${index + 1}`;
    }

    function savePractice() {
        savedStates.set(currentPractice, {
            solutionsVisible,
            answers: blanks.map(blank => ({
                value: blank.input.value,
                readOnly: blank.input.readOnly,
                state: blank.state
            })),
            feedback: feedback.hidden ? null : {
                heading: feedback.querySelector(".gp-score")?.textContent || "",
                messages: Array.from(feedback.querySelectorAll("p"), p => p.textContent),
                type: feedback.classList.contains("gp-success") ? "success" : "review"
            }
        });
    }

    function loadPractice(index) {
        if (!Number.isInteger(index) || index < 0 || index >= practices.length) return;
        currentPractice = index;
        const practice = practices[index];
        exercises = Array.isArray(practice.exercises) ? practice.exercises : [];
        blanks.length = 0;
        activeInput = null;
        solutionsVisible = false;
        hideFeedback();
        instructions.textContent = practice.instructions || config.instructions ||
            "Complete each sentence with the correct answer.";
        practiceHeading.textContent = practiceName(index);
        practiceHeading.hidden = !multiPractice;
        practiceSelect.value = String(index);
        practiceCount.textContent = `Practice ${index + 1} of ${practices.length}`;
        previousButton.disabled = index === 0;
        nextButton.disabled = index === practices.length - 1;
        renderExercises();
        const saved = savedStates.get(index);
        if (saved) {
            solutionsVisible = saved.solutionsVisible;
            blanks.forEach((blank, i) => {
                const answer = saved.answers[i];
                if (!answer) return;
                blank.input.value = answer.value;
                blank.input.readOnly = answer.readOnly;
                if (answer.state) markAnswer(blank, answer.state);
            });
            if (saved.feedback) {
                showFeedback(saved.feedback.heading, saved.feedback.messages, saved.feedback.type);
            }
        }
        checkButton.disabled = solutionsVisible;
        retryButton.disabled = solutionsVisible;
        solutionButton.disabled = solutionsVisible;
        setKeyboardDisabled(solutionsVisible);
        updateProgress();
    }

    function changePractice(index) {
        if (!Number.isInteger(index) || index < 0 || index >= practices.length || index === currentPractice) return;
        savePractice();
        loadPractice(index);
    }

    /* INITIALIZE APPLICATION */

    renderKeyboard();
    if (multiPractice) {
        navigation.hidden = false;
        practices.forEach((practice, index) => {
            const option = document.createElement("option");
            option.value = String(index);
            option.textContent = practiceName(index);
            practiceSelect.appendChild(option);
        });
        practiceSelect.addEventListener("change", () => changePractice(Number(practiceSelect.value)));
        previousButton.addEventListener("click", () => changePractice(currentPractice - 1));
        nextButton.addEventListener("click", () => changePractice(currentPractice + 1));
    }
    const requested = Number(new URLSearchParams(window.location.search).get("practice"));
    const initial = multiPractice && Number.isInteger(requested) && requested >= 1 && requested <= practices.length ? requested - 1 : 0;
    loadPractice(initial);

})();
