/* ==================================================
   EL RINCÓN DE CERVANTES
   Grammar Practice — Shared Engine
   ================================================== */

(function () {

    "use strict";

    const config = window.grammarPracticeConfig || {};
    const exercises = config.exercises || [];

    const app = document.getElementById(
        "grammar-practice-app"
    );

    if (!app) return;

    if (!exercises.length) {
        app.textContent = "No exercises are available.";
        return;
    }

    const blanks = [];
    let activeInput = null;
    let solutionMode = false;

    /* MAIN INTERFACE */

    app.innerHTML = `
        <div class="gp-app">

            <header class="gp-header">

                <div class="gp-brand">
                    EL RINCÓN DE CERVANTES
                </div>

                <h1 class="gp-title" id="gpTitle"></h1>

                <div class="gp-subtitle"
                     id="gpSubtitle"></div>

            </header>

            <main class="gp-content">

                <div class="gp-instructions"
                     id="gpInstructions"></div>

                <div class="gp-exercises"
                     id="gpExercises"
                     lang="es"></div>

                <div class="gp-keyboard">

                    <span class="gp-keyboard-label">
                        Spanish characters
                    </span>

                    <div class="gp-accents"
                         id="gpAccents"></div>

                </div>

                <div class="gp-controls">

                    <button type="button"
                            class="gp-button"
                            id="gpCheck">
                        Check Answers
                    </button>

                    <button type="button"
                            class="gp-button gp-secondary"
                            id="gpRetry">
                        Retry
                    </button>

                    <button type="button"
                            class="gp-button gp-secondary"
                            id="gpSolution">
                        Show Solution
                    </button>

                    <button type="button"
                            class="gp-button gp-secondary"
                            id="gpRestart">
                        Restart
                    </button>

                </div>

                <div class="gp-feedback"
                     id="gpFeedback"
                     role="status"
                     aria-live="polite"
                     hidden></div>

            </main>

            <footer class="gp-footer">
                De la gramática a la conversación.
            </footer>

        </div>
    `;

    const $ = id => document.getElementById(id);

    const feedback = $("gpFeedback");

    $("gpTitle").textContent =
        config.title || "Grammar Practice";

    $("gpSubtitle").textContent =
        config.subtitle || "";

    $("gpInstructions").textContent =
        config.instructions ||
        "Complete each sentence with the correct answer.";

    $("gpSubtitle").hidden =
        !config.subtitle;

    /* ANSWER NORMALIZATION */

    function normalize(text) {

        return String(text)
            .normalize("NFC")
            .trim()
            .replace(/\s+/g, " ")
            .toLocaleLowerCase("es");

    }

    /*
       Remove acute accents from vowels only.
       The letter ñ and the dieresis ü are preserved.
    */

    function removeAccents(text) {

        const map = {
            "á": "a",
            "é": "e",
            "í": "i",
            "ó": "o",
            "ú": "u"
        };

        return normalize(text).replace(
            /[áéíóú]/g,
            character => map[character]
        );

    }

    /* CREATE ANSWER FIELDS */

    function createBlank(answerText) {

        /*
           Alternative answers are separated by /.

           Examples:
           *estudio*
           *me levanto*
           *lo quiero comprar/quiero comprarlo*
        */

        const acceptedAnswers = answerText
            .split("/")
            .map(answer => answer.trim())
            .filter(Boolean);

        const index = blanks.length;

        const wrapper =
            document.createElement("span");

        wrapper.className = "gp-blank";

        const input =
            document.createElement("input");

        input.type = "text";
        input.className = "gp-input";
        input.lang = "es";

        input.id = "gpBlank" + index;

        input.setAttribute(
            "aria-label",
            "Answer " + (index + 1)
        );

        input.setAttribute(
            "autocomplete",
            "off"
        );

        input.setAttribute(
            "autocorrect",
            "off"
        );

        input.setAttribute(
            "autocapitalize",
            "off"
        );

        input.spellcheck = false;

        const longestAnswer = Math.max(
            ...acceptedAnswers.map(
                answer => answer.length
            )
        );

        if (longestAnswer > 12) {
            input.classList.add("gp-wide");
        }

        const status =
            document.createElement("span");

        status.className = "gp-status";

        status.setAttribute(
            "aria-hidden",
            "true"
        );

        const accessibleStatus =
            document.createElement("span");

        accessibleStatus.className = "gp-sr-only";

        accessibleStatus.id =
            "gpStatus" + index;

        input.setAttribute(
            "aria-describedby",
            accessibleStatus.id
        );

        const blank = {
            input: input,
            status: status,
            accessibleStatus: accessibleStatus,
            answers: acceptedAnswers,
            result: null
        };

        blanks.push(blank);

        input.addEventListener(
            "focus",
            function () {
                activeInput = input;
            }
        );

        input.addEventListener(
            "input",
            function () {

                if (solutionMode) return;

                clearStatus(blank);

                feedback.hidden = true;

            }
        );

        input.addEventListener(
            "keydown",
            function (event) {

                if (event.key !== "Enter") return;

                event.preventDefault();

                const nextBlank = blanks
                    .slice(index + 1)
                    .find(item => !item.input.readOnly);

                if (nextBlank) {
                    nextBlank.input.focus();
                } else {
                    checkAnswers();
                }

            }
        );

        wrapper.appendChild(input);
        wrapper.appendChild(status);
        wrapper.appendChild(accessibleStatus);

        return wrapper;

    }

    /* FORMAT EXERCISE TEXT */

    function appendText(container, text) {

        /*
           Parenthetical grammatical cues receive
           a separate visual style.
        */

        const parts = text.split(/(\([^()]*\))/g);

        parts.forEach(function (part) {

            if (!part) return;

            if (
                part.startsWith("(") &&
                part.endsWith(")")
            ) {

                const cue =
                    document.createElement("span");

                cue.className = "gp-cue";
                cue.textContent = part;

                container.appendChild(cue);

            } else {

                const lines = part.split("\n");

                lines.forEach(function (line, index) {

                    if (index > 0) {
                        container.appendChild(
                            document.createElement("br")
                        );
                    }

                    container.appendChild(
                        document.createTextNode(line)
                    );

                });

            }

        });

    }

    /* INTERPRET ASTERISKS */

    function renderText(container, text) {

        const pattern = /\*([^*\n]+)\*/g;

        let lastIndex = 0;
        let match;

        while ((match = pattern.exec(text)) !== null) {

            appendText(
                container,
                text.slice(lastIndex, match.index)
            );

            container.appendChild(
                createBlank(match[1])
            );

            lastIndex = pattern.lastIndex;

        }

        appendText(
            container,
            text.slice(lastIndex)
        );

    }

    /* RENDER EXERCISES */

    function renderExercises() {

        const container = $("gpExercises");

        let sentenceNumber = 0;

        exercises.forEach(function (exercise) {

            const item =
                typeof exercise === "string"
                    ? {
                        type: "sentence",
                        text: exercise
                    }
                    : exercise;

            const type =
                item.type || "sentence";

            const text =
                String(item.text || "");

            if (type === "paragraph") {

                const paragraph =
                    document.createElement("p");

                paragraph.className = "gp-paragraph";

                renderText(paragraph, text);

                container.appendChild(paragraph);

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

                container.appendChild(dialogue);

            } else {

                sentenceNumber++;

                const row =
                    document.createElement("div");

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

                container.appendChild(row);

            }

        });

    }

    /* CLEAR ANSWER STATUS */

    function clearStatus(blank) {

        blank.input.classList.remove(
            "gp-correct",
            "gp-incorrect",
            "gp-accent-error",
            "gp-solution"
        );

        blank.status.className = "gp-status";

        blank.status.textContent = "";

        blank.accessibleStatus.textContent = "";

        blank.input.removeAttribute(
            "aria-invalid"
        );

        blank.result = null;

    }

    /* MARK ANSWER */

    function markAnswer(blank, result) {

        clearStatus(blank);

        blank.result = result;

        if (result === "correct") {

            blank.input.classList.add(
                "gp-correct"
            );

            blank.status.classList.add(
                "gp-correct"
            );

            blank.status.textContent = "✓";

            blank.accessibleStatus.textContent =
                "Correct answer.";

            blank.input.setAttribute(
                "aria-invalid",
                "false"
            );

        } else if (result === "accent") {

            blank.input.classList.add(
                "gp-accent-error"
            );

            blank.status.classList.add(
                "gp-accent-error"
            );

            blank.status.textContent = "!";

            blank.accessibleStatus.textContent =
                "Check the written accent.";

            blank.input.setAttribute(
                "aria-invalid",
                "true"
            );

        } else {

            blank.input.classList.add(
                "gp-incorrect"
            );

            blank.status.classList.add(
                "gp-incorrect"
            );

            blank.status.textContent = "✗";

            blank.accessibleStatus.textContent =
                result === "empty"
                    ? "Unanswered."
                    : "Incorrect answer.";

            blank.input.setAttribute(
                "aria-invalid",
                "true"
            );

        }

    }

    /* EVALUATE ANSWERS */

    function evaluateAnswer(blank) {

        const studentAnswer =
            normalize(blank.input.value);

        if (!studentAnswer) {
            return "empty";
        }

        const exactMatch =
            blank.answers.some(
                answer =>
                    normalize(answer) === studentAnswer
            );

        if (exactMatch) {
            return "correct";
        }

        const accentMatch =
            blank.answers.some(
                answer =>
                    removeAccents(answer) ===
                    removeAccents(studentAnswer)
            );

        if (accentMatch) {
            return "accent";
        }

        return "incorrect";

    }

    /* DISPLAY FEEDBACK */

    function showFeedback(score, message, type) {

        feedback.className = "gp-feedback";

        if (type) {
            feedback.classList.add(type);
        }

        feedback.replaceChildren();

        if (score) {

            const scoreElement =
                document.createElement("div");

            scoreElement.className = "gp-score";

            scoreElement.textContent = score;

            feedback.appendChild(scoreElement);

        }

        const paragraph =
            document.createElement("p");

        paragraph.textContent = message;

        feedback.appendChild(paragraph);

        feedback.hidden = false;

    }

    /* CHECK ANSWERS */

    function checkAnswers() {

        if (solutionMode || !blanks.length) {
            return;
        }

        let correct = 0;
        let incorrect = 0;
        let accentErrors = 0;
        let unanswered = 0;

        blanks.forEach(function (blank) {

            const result =
                evaluateAnswer(blank);

            markAnswer(blank, result);

            if (result === "correct") {
                correct++;
            } else if (result === "accent") {
                accentErrors++;
            } else if (result === "empty") {
                unanswered++;
            } else {
                incorrect++;
            }

        });

        const total = blanks.length;

        const percentage = Math.round(
            correct / total * 100
        );

        const score =
            "Score: " +
            correct +
            " / " +
            total +
            " (" +
            percentage +
            "%)";

        if (correct === total) {

            showFeedback(
                score,
                "¡Excelente! All answers are correct.",
                "gp-success"
            );

            return;

        }

        const messages = [];

        if (incorrect) {

            messages.push(
                "Incorrect answers: " + incorrect + "."
            );

        }

        if (accentErrors) {

            messages.push(
                "Accent errors: " + accentErrors +
                ". Check the written accents."
            );

        }

        if (unanswered) {

            messages.push(
                "Unanswered blanks: " + unanswered + "."
            );

        }

        messages.push(
            "Select Retry to practice the remaining answers."
        );

        showFeedback(
            score,
            messages.join(" "),
            "gp-review"
        );

    }

    /* RETRY INCORRECT ANSWERS */

    function retryAnswers() {

        if (solutionMode) return;

        let firstEditable = null;

        blanks.forEach(function (blank) {

            const result =
                evaluateAnswer(blank);

            if (result === "correct") {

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

        if (firstEditable) {

            showFeedback(
                "",
                "Correct answers have been preserved. Review the remaining answers.",
                ""
            );

            firstEditable.focus();

        } else {

            checkAnswers();

        }

    }

    /* SHOW SOLUTIONS */

    function showSolutions() {

        if (solutionMode || !blanks.length) {
            return;
        }

        solutionMode = true;

        blanks.forEach(function (blank) {

            clearStatus(blank);

            blank.input.value =
                blank.answers[0] || "";

            blank.input.readOnly = true;

            blank.input.classList.add(
                "gp-solution"
            );

            blank.accessibleStatus.textContent =
                "Correct solution.";

        });

        $("gpCheck").disabled = true;
        $("gpRetry").disabled = true;
        $("gpSolution").disabled = true;

        setKeyboardDisabled(true);

        showFeedback(
            "",
            "The correct answers are displayed. Select Restart to complete the practice again.",
            ""
        );

    }

    /* RESTART PRACTICE */

    function restartPractice() {

        solutionMode = false;

        blanks.forEach(function (blank) {

            blank.input.value = "";

            blank.input.readOnly = false;

            clearStatus(blank);

        });

        feedback.hidden = true;

        $("gpCheck").disabled = false;
        $("gpRetry").disabled = false;
        $("gpSolution").disabled = false;

        setKeyboardDisabled(false);

        if (blanks.length) {
            blanks[0].input.focus();
        }

    }

    /* SPANISH CHARACTER KEYBOARD */

    const characters = [
        "á", "é", "í", "ó", "ú", "ü", "ñ",
        "Á", "É", "Í", "Ó", "Ú", "Ü", "Ñ",
        "¿", "¡"
    ];

    function createKeyboard() {

        const container = $("gpAccents");

        characters.forEach(function (character) {

            const button =
                document.createElement("button");

            button.type = "button";

            button.className =
                "gp-accent-button";

            button.textContent = character;

            button.setAttribute(
                "aria-label",
                "Insert " + character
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

                    if (solutionMode) return;

                    if (
                        !activeInput ||
                        activeInput.readOnly
                    ) {

                        const firstEditable =
                            blanks.find(
                                blank =>
                                    !blank.input.readOnly
                            );

                        if (!firstEditable) return;

                        activeInput =
                            firstEditable.input;

                    }

                    const start =
                        activeInput.selectionStart;

                    const end =
                        activeInput.selectionEnd;

                    activeInput.setRangeText(
                        character,
                        start,
                        end,
                        "end"
                    );

                    activeInput.dispatchEvent(
                        new Event(
                            "input",
                            { bubbles: true }
                        )
                    );

                    activeInput.focus();

                }
            );

            container.appendChild(button);

        });

    }

    function setKeyboardDisabled(disabled) {

        $("gpAccents")
            .querySelectorAll("button")
            .forEach(function (button) {

                button.disabled = disabled;

            });

    }

    /* BUTTON EVENTS */

    $("gpCheck").addEventListener(
        "click",
        checkAnswers
    );

    $("gpRetry").addEventListener(
        "click",
        retryAnswers
    );

    $("gpSolution").addEventListener(
        "click",
        showSolutions
    );

    $("gpRestart").addEventListener(
        "click",
        restartPractice
    );

    /* INITIALIZE */

    renderExercises();

    createKeyboard();

    if (!blanks.length) {

        $("gpCheck").disabled = true;
        $("gpRetry").disabled = true;
        $("gpSolution").disabled = true;
        $("gpRestart").disabled = true;

        setKeyboardDisabled(true);

        showFeedback(
            "",
            "No answer blanks were found in this practice.",
            ""
        );

    }

})();

/* END OF GRAMMAR PRACTICE ENGINE */
