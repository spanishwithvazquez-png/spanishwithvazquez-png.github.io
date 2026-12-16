(function () {
    "use strict";

    const config = window.conversationalPracticeConfig || {};
    const questions = config.questions || [];
    const app = document.getElementById("conversational-practice-app");

    if (!app) return;

    if (!questions.length) {
        app.textContent = "No questions are available.";
        return;
    }

    let current = 0;
    const savedAnswers = questions.map(() => "");
    let activeUtterance = null;

    app.innerHTML = `
        <div class="app">

            <div class="header">
                <div class="brand">SPANISH WITH VÁZQUEZ</div>
                <h1 id="practiceTitle"></h1>
                <div class="subtitle" id="practiceSubtitle"></div>
            </div>

            <div class="content">

                <div id="progressLabel" class="progress-label"></div>

                <div class="progress-track">
                    <div id="progressBar" class="progress-bar"></div>
                </div>

                <div class="audio-panel">

                    <button id="listenButton" class="listen-button">
                        🔊 Listen to the Question
                    </button>

                    <p class="audio-help">
                        Listen carefully and answer in a complete sentence.
                    </p>

                    <div class="speed-control">
                        Audio speed:
                        <select id="speed" aria-label="Audio speed">
                            <option value="0.65">Slow</option>
                            <option value="0.85" selected>Normal</option>
                            <option value="1">Natural</option>
                        </select>
                    </div>

                </div>

                <label for="answer">Your answer in Spanish:</label>

                <textarea id="answer"
                    lang="es"
                    placeholder="Escribe tu respuesta aquí..."
                    spellcheck="false"
                    autocomplete="off"
                    autocorrect="off"
                    autocapitalize="off"></textarea>

                <div class="accents" id="accentButtons"></div>

                <div class="controls">

                    <button id="modelButton">
                        Show Model Answer
                    </button>

                    <button id="clearButton" class="secondary">
                        Try Again
                    </button>

                </div>

                <div id="feedback"
                    class="feedback"
                    aria-live="polite"
                    hidden></div>

                <div id="modelPanel" class="model" hidden>

                    <div class="model-label">Question</div>

                    <p id="questionText" lang="es"></p>

                    <button id="listenWrittenQuestion" class="secondary">
                        🔊 Listen to the Question
                    </button>

                    <hr>

                    <div class="model-label">Model Answer</div>

                    <p id="modelText" lang="es"></p>

                    <button id="listenModel" class="secondary">
                        🔊 Listen to the Model Answer
                    </button>

                    <div class="comparison-note">
                        Compare your answer with the model answer.
                        Pay attention to vocabulary, verb forms,
                        and sentence structure.
                        Your response does not have to be identical.
                    </div>

                </div>

                <div class="navigation">

                    <button id="previousButton" class="secondary">
                        ← Previous
                    </button>

                    <button id="restartButton" class="secondary">
                        Restart
                    </button>

                    <button id="nextButton">
                        Next →
                    </button>

                </div>

            </div>

            <div class="footer">
                De la lectura a la conversación.
            </div>

        </div>
    `;

    const $ = id => document.getElementById(id);

    const answer = $("answer");
    const feedback = $("feedback");
    const modelPanel = $("modelPanel");

    $("practiceTitle").textContent =
        config.title || "Conversational Practice";

    $("practiceSubtitle").textContent =
        config.subtitle || "";

    function stopAudio() {

        if ("speechSynthesis" in window) {
            window.speechSynthesis.cancel();
        }

        activeUtterance = null;
    }

    function showFeedback(message) {
        feedback.textContent = message;
        feedback.hidden = false;
    }

    function speak(text, role) {

        if (!("speechSynthesis" in window)) {

            showFeedback(
                "Audio is not available in this browser."
            );

            return;
        }

        stopAudio();

        feedback.hidden = true;

        const utterance =
            new SpeechSynthesisUtterance(text);

        const voices =
            window.speechSynthesis.getVoices();

        const spanishVoices = voices.filter(
            voice => voice.lang.toLowerCase().startsWith("es")
        );

        const mexicanVoices = spanishVoices.filter(
            voice => voice.lang.toLowerCase() === "es-mx"
        );

        const femalePattern =
            /sabina|helena|laura|paulina|dalia|elvira|female/i;

        const malePattern =
            /jorge|raul|raúl|pablo|alvaro|álvaro|male/i;

        let selectedVoice;

        if (role === "question") {

            selectedVoice =
                mexicanVoices.find(
                    v => femalePattern.test(v.name)
                ) ||
                spanishVoices.find(
                    v => femalePattern.test(v.name)
                ) ||
                mexicanVoices[0] ||
                spanishVoices[0];

            utterance.pitch = 1.08;

        } else {

            selectedVoice =
                mexicanVoices.find(
                    v => malePattern.test(v.name)
                ) ||
                spanishVoices.find(
                    v => malePattern.test(v.name)
                ) ||
                mexicanVoices[1] ||
                spanishVoices[1] ||
                mexicanVoices[0] ||
                spanishVoices[0];

            utterance.pitch = 0.92;
        }

        if (selectedVoice) {

            utterance.voice = selectedVoice;
            utterance.lang = selectedVoice.lang;

        } else {

            utterance.lang = "es-MX";
        }

        utterance.rate = Number($("speed").value);

        utterance.onerror = function (event) {

            if (
                event.error === "canceled" ||
                event.error === "interrupted"
            ) {
                return;
            }

            showFeedback(
                "Audio could not be played. Please try again."
            );
        };

        activeUtterance = utterance;

        window.speechSynthesis.speak(utterance);
    }

    function renderQuestion() {

        $("progressLabel").textContent =
            "Question " +
            (current + 1) +
            " of " +
            questions.length;

        $("progressBar").style.width =
            ((current + 1) / questions.length * 100) + "%";

        answer.value = savedAnswers[current];

        feedback.hidden = true;
        modelPanel.hidden = true;

        $("modelButton").textContent =
            "Show Model Answer";

        $("previousButton").disabled =
            current === 0;

        $("nextButton").disabled =
            current === questions.length - 1;
    }

    function showModel() {

        if (!modelPanel.hidden) {

            modelPanel.hidden = true;

            $("modelButton").textContent =
                "Show Model Answer";

            stopAudio();

            return;
        }

        savedAnswers[current] = answer.value;

        $("questionText").textContent =
            questions[current].question;

        $("modelText").textContent =
            questions[current].model;

        feedback.hidden = true;
        modelPanel.hidden = false;

        $("modelButton").textContent =
            "Hide Model Answer";
    }

    function changeQuestion(direction) {

        const next = current + direction;

        if (next < 0 || next >= questions.length) {
            return;
        }

        savedAnswers[current] = answer.value;

        stopAudio();

        current = next;

        renderQuestion();
    }

    $("listenButton").addEventListener(
        "click",
        function () {

            speak(
                questions[current].question,
                "question"
            );
        }
    );

    $("listenWrittenQuestion").addEventListener(
        "click",
        function () {

            speak(
                questions[current].question,
                "question"
            );
        }
    );

    $("listenModel").addEventListener(
        "click",
        function () {

            speak(
                questions[current].model,
                "answer"
            );
        }
    );

    $("modelButton").addEventListener(
        "click",
        showModel
    );

    $("clearButton").addEventListener(
        "click",
        function () {

            stopAudio();

            answer.value = "";
            savedAnswers[current] = "";

            feedback.hidden = true;
            modelPanel.hidden = true;

            $("modelButton").textContent =
                "Show Model Answer";

            answer.focus();
        }
    );

    $("previousButton").addEventListener(
        "click",
        function () {
            changeQuestion(-1);
        }
    );

    $("nextButton").addEventListener(
        "click",
        function () {
            changeQuestion(1);
        }
    );

    $("restartButton").addEventListener(
        "click",
        function () {

            stopAudio();

            savedAnswers.fill("");

            current = 0;

            renderQuestion();
        }
    );

    answer.addEventListener("input", function () {
        savedAnswers[current] = answer.value;
    });

    const accents = [
        "á", "é", "í", "ó", "ú", "ü", "ñ",
        "Á", "É", "Í", "Ó", "Ú", "Ü", "Ñ",
        "¿", "¡"
    ];

    accents.forEach(function (character) {

        const button = document.createElement("button");

        button.type = "button";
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

                const start = answer.selectionStart;
                const end = answer.selectionEnd;

                answer.setRangeText(
                    character,
                    start,
                    end,
                    "end"
                );

                savedAnswers[current] = answer.value;

                answer.focus();
            }
        );

        $("accentButtons").appendChild(button);
    });

    if ("speechSynthesis" in window) {
        window.speechSynthesis.getVoices();
    }

    window.addEventListener("pagehide", stopAudio);

    renderQuestion();

})();
