(function () {
    "use strict";

    const config = window.conversationalListeningConfig;
    const app = document.getElementById("conversational-listening-app");

    if (!app) return;

    if (!config || !Array.isArray(config.questions) || !config.questions.length) {
        app.textContent = "No listening questions available.";
        return;
    }

    const questions = config.questions;
    const letters = ["A", "B", "C", "D"];

    app.innerHTML = `
        <div class="player">

            <header class="header">
                <div class="brand">SPANISH WITH VÁZQUEZ</div>
                <h1 id="playerTitle"></h1>
                <div class="subtitle" id="playerSubtitle"></div>
            </header>

            <main class="content">

                <section id="practice">

                    <div class="progress-label">
                        <span id="questionCounter"></span>
                        <span id="completedCounter"></span>
                    </div>

                    <div class="progress-track">
                        <div class="progress-fill" id="progressFill"></div>
                    </div>

                    <p class="instructions">
                        Listen to the question and the four possible
                        responses. Select the most appropriate response
                        and check your answer.
                    </p>

                    <div class="question-panel">

                        <button
                            class="primary question-audio"
                            id="listenQuestion">
                            🔊 Listen to the Question
                        </button>

                        <div class="speed-label">Playback Speed</div>

                        <div class="speed-controls">
                            <button data-speed="0.65" aria-pressed="false">
                                Slow
                            </button>
                            <button data-speed="0.85" class="active"
                                aria-pressed="true">
                                Normal
                            </button>
                            <button data-speed="1" aria-pressed="false">
                                Natural
                            </button>
                        </div>

                        <div
                            class="audio-status"
                            id="audioStatus"
                            role="status"
                            aria-live="polite">
                        </div>

                    </div>

                    <div class="answer-list" id="answerList"></div>

                    <div class="actions">

                        <button class="primary" id="checkAnswer" disabled>
                            Check Answer
                        </button>

                        <button id="tryAgain">
                            Try Again
                        </button>

                        <button id="showTranscript" hidden>
                            Show Transcript
                        </button>

                    </div>

                    <div
                        id="feedback"
                        class="feedback"
                        role="status"
                        aria-live="polite">
                    </div>

                    <div class="transcript" id="transcript"></div>

                    <div class="navigation">

                        <button id="previous">
                            ← Previous
                        </button>

                        <button id="restart">
                            Restart
                        </button>

                        <button id="next">
                            Next →
                        </button>

                    </div>

                </section>

                <section class="results" id="results">

                    <h2>Practice Completed</h2>

                    <div class="result-score" id="resultScore"></div>

                    <div
                        class="result-description"
                        id="resultDescription">
                    </div>

                    <div class="result-details" id="resultDetails"></div>

                    <button class="primary" id="practiceAgain">
                        Practice Again
                    </button>

                    <button id="reviewAnswers">
                        Review Answers
                    </button>

                </section>

            </main>

            <footer class="footer">
                De la lectura a la conversación.
            </footer>

        </div>
    `;

    const $ = function (id) {
        return document.getElementById(id);
    };

    $("playerTitle").textContent =
        config.title || "Conversational Listening";

    $("playerSubtitle").textContent =
        config.subtitle || "";

    let currentIndex = 0;
    let speechRate = 0.85;
    let voices = [];
    let activeUtterance = null;
    let audioToken = 0;
    let session = [];

    const speechAvailable =
        "speechSynthesis" in window &&
        "SpeechSynthesisUtterance" in window;

    function shuffle(array) {

        const copy = array.slice();

        for (let i = copy.length - 1; i > 0; i--) {

            const j = Math.floor(Math.random() * (i + 1));

            [copy[i], copy[j]] = [copy[j], copy[i]];

        }

        return copy;

    }

    function loadVoices() {

        if (speechAvailable) {
            voices = window.speechSynthesis.getVoices();
        }

    }

    if (speechAvailable) {

        loadVoices();

        if (window.speechSynthesis.addEventListener) {

            window.speechSynthesis.addEventListener(
                "voiceschanged",
                loadVoices
            );

        }

    }

    function selectVoice(role) {

        loadVoices();

        const spanish = voices.filter(function (voice) {

            return voice.lang.toLowerCase().startsWith("es");

        });

        if (!spanish.length) {
            return null;
        }

        const femaleNames =
            /sabina|paulina|monica|mónica|helena|laura|elvira|lucia|lucía|female|maria|maría|angelica|angélica|ximena|isabela|isabella/i;

        const maleNames =
            /raul|raúl|jorge|diego|pablo|alvaro|álvaro|carlos|male|juan|andres|andrés|javier|rodrigo|mateo/i;

        const ordered = spanish.slice().sort(function (a, b) {

            function score(voice) {

                const lang = voice.lang.toLowerCase();

                if (lang === "es-mx") return 0;
                if (lang === "es-us") return 1;
                if (lang === "es-419") return 2;

                return 3;

            }

            return score(a) - score(b);

        });

        const female = ordered.find(function (voice) {

            return femaleNames.test(voice.name);

        });

        const male = ordered.find(function (voice) {

            return maleNames.test(voice.name) &&
                !femaleNames.test(voice.name);

        });

        if (role === "question") {

            return female ||
                ordered.find(function (voice) {
                    return voice !== male;
                }) ||
                ordered[0];

        }

        return male ||
            ordered.find(function (voice) {
                return voice !== female &&
                    !femaleNames.test(voice.name);
            }) ||
            ordered[0];

    }

    function stopAudio() {

        audioToken++;

        if (speechAvailable) {
            window.speechSynthesis.cancel();
        }

        activeUtterance = null;

        $("audioStatus").textContent = "";

    }

    function speak(text, role) {

        if (!speechAvailable) {

            $("audioStatus").textContent =
                "Audio is not supported on this device.";

            return;

        }

        stopAudio();

        const token = audioToken;

        const utterance = new SpeechSynthesisUtterance(text);

        const voice = selectVoice(role);

        const questionVoice = selectVoice("question");
        const answerVoice = selectVoice("answer");

        utterance.lang = voice ? voice.lang : "es-MX";

        if (voice) {
            utterance.voice = voice;
        }

        utterance.rate = speechRate;
        utterance.volume = 1;

        const sameVoice =
            !questionVoice ||
            !answerVoice ||
            questionVoice.voiceURI === answerVoice.voiceURI;

        if (sameVoice) {

            utterance.pitch =
                role === "question" ? 1.08 : 0.92;

        } else {

            utterance.pitch = 1;

        }

        utterance.onstart = function () {

            if (token !== audioToken) return;

            $("audioStatus").textContent =
                role === "question"
                ? "Playing question..."
                : "Playing response...";

        };

        utterance.onend = function () {

            if (token !== audioToken) return;

            $("audioStatus").textContent = "";
            activeUtterance = null;

        };

        utterance.onerror = function (event) {

            if (token !== audioToken) return;

            if (
                event.error === "interrupted" ||
                event.error === "canceled"
            ) {
                return;
            }

            $("audioStatus").textContent =
                "Audio could not play. Please try again.";

            activeUtterance = null;

        };

        activeUtterance = utterance;

        window.speechSynthesis.speak(utterance);

    }

    function newSession() {

        stopAudio();

        currentIndex = 0;

        session = questions.map(function (question) {

            return {
                question: question.question,
                answers: shuffle(question.answers),
                selected: null,
                solved: false,
                attempts: 0,
                firstAttemptCorrect: false,
                feedback: "",
                feedbackType: "",
                transcriptVisible: false
            };

        });

        $("practice").style.display = "block";
        $("results").style.display = "none";

        renderQuestion();

    }

    function getCurrent() {

        return session[currentIndex];

    }

    function completedCount() {

        return session.filter(function (item) {

            return item.solved;

        }).length;

    }

    function renderQuestion() {

        const item = getCurrent();

        $("questionCounter").textContent =
            "Question " + (currentIndex + 1) +
            " of " + session.length;

        $("completedCounter").textContent =
            completedCount() + " completed";

        $("progressFill").style.width =
            ((currentIndex + 1) / session.length * 100) + "%";

        const list = $("answerList");

        list.replaceChildren();

        item.answers.forEach(function (answer, index) {

            const row = document.createElement("div");

            row.className = "answer-row";

            if (item.selected === index) {
                row.classList.add("selected");
            }

            if (item.solved && answer.correct) {

                row.classList.add("correct");

            } else if (
                item.feedbackType === "error" &&
                item.selected === index
            ) {

                row.classList.add("incorrect");

            }

            const label = document.createElement("label");

            label.className = "answer-choice";

            const radio = document.createElement("input");

            radio.type = "radio";
            radio.name = "response";
            radio.value = index;
            radio.checked = item.selected === index;
            radio.disabled = item.solved;

            radio.setAttribute(
                "aria-label",
                "Select response " + letters[index]
            );

            radio.addEventListener("change", function () {

                item.selected = index;
                item.feedback = "";
                item.feedbackType = "";

                updateSelection();

            });

            const letter = document.createElement("span");

            letter.className = "answer-letter";
            letter.textContent = letters[index] + ".";

            label.append(radio, letter);

            const audioButton = document.createElement("button");

            audioButton.className = "answer-audio";
            audioButton.textContent = "🔊 Listen";

            audioButton.setAttribute(
                "aria-label",
                "Listen to response " + letters[index]
            );

            audioButton.addEventListener("click", function () {

                speak(answer.text, "answer");

            });

            row.append(label, audioButton);

            list.appendChild(row);

        });

        $("checkAnswer").disabled =
            item.selected === null || item.solved;

        $("tryAgain").disabled =
            item.solved ||
            (
                item.selected === null &&
                item.feedback === ""
            );

        $("showTranscript").hidden = !item.solved;

        $("previous").disabled = currentIndex === 0;

        $("next").disabled = !item.solved;

        $("next").textContent =
            currentIndex === session.length - 1
            ? "Finish →"
            : "Next →";

        renderFeedback();
        renderTranscript();

    }

    function updateSelection() {

        const item = getCurrent();

        const rows = $("answerList").children;

        Array.from(rows).forEach(function (row, index) {

            row.classList.remove(
                "selected",
                "incorrect"
            );

            if (item.selected === index) {

                row.classList.add("selected");

            }

        });

        $("checkAnswer").disabled =
            item.selected === null || item.solved;

        $("tryAgain").disabled = item.solved;

        renderFeedback();

    }

    function renderFeedback() {

        const item = getCurrent();

        const feedback = $("feedback");

        feedback.className = "feedback";

        feedback.textContent = item.feedback;

        if (item.feedbackType) {

            feedback.classList.add(item.feedbackType);

        }

    }

    function renderTranscript() {

        const item = getCurrent();

        const panel = $("transcript");

        panel.replaceChildren();

        if (!item.solved || !item.transcriptVisible) {

            panel.style.display = "none";

            $("showTranscript").textContent =
                "Show Transcript";

            return;

        }

        panel.style.display = "block";

        $("showTranscript").textContent =
            "Hide Transcript";

        const heading = document.createElement("h2");

        heading.textContent = "Transcript";

        const question = document.createElement("div");

        question.className = "transcript-question";
        question.textContent = item.question;

        panel.append(heading, question);

        item.answers.forEach(function (answer, index) {

            const line = document.createElement("div");

            line.className = "transcript-answer";

            line.textContent =
                letters[index] + ". " + answer.text;

            if (answer.correct) {

                line.classList.add("right");

                line.textContent += " ✓";

            }

            panel.appendChild(line);

        });

    }

    function checkAnswer() {

        const item = getCurrent();

        if (item.selected === null || item.solved) {

            return;

        }

        stopAudio();

        item.attempts++;

        if (item.answers[item.selected].correct) {

            item.solved = true;

            item.firstAttemptCorrect =
                item.attempts === 1;

            item.feedback = "✓ Correct! Well done.";

            item.feedbackType = "success";

        } else {

            item.feedback =
                "Not quite. Listen again and select another response.";

            item.feedbackType = "error";

        }

        renderQuestion();

    }

    function tryAgain() {

        const item = getCurrent();

        if (item.solved) return;

        stopAudio();

        item.selected = null;
        item.feedback = "";
        item.feedbackType = "";

        renderQuestion();

    }

    function showResults() {

        stopAudio();

        const total = session.length;

        const firstCorrect = session.filter(function (item) {

            return item.firstAttemptCorrect;

        }).length;

        const percentage =
            Math.round(firstCorrect / total * 100);

        const attempts = session.reduce(function (sum, item) {

            return sum + item.attempts;

        }, 0);

        $("practice").style.display = "none";
        $("results").style.display = "block";

        $("resultScore").textContent =
            percentage + "%";

        $("resultDescription").textContent =
            "You completed all " + total +
            " listening questions.";

        $("resultDetails").replaceChildren();

        [
            "Correct on the first attempt: " +
                firstCorrect + " of " + total,

            "Questions completed: " +
                completedCount() + " of " + total,

            "Total attempts: " + attempts

        ].forEach(function (text) {

            const line = document.createElement("div");

            line.textContent = text;

            $("resultDetails").appendChild(line);

        });

    }

    $("listenQuestion").addEventListener(
        "click",
        function () {

            speak(getCurrent().question, "question");

        }
    );

    document.querySelectorAll("[data-speed]").forEach(
        function (button) {

            button.addEventListener("click", function () {

                stopAudio();

                speechRate = Number(button.dataset.speed);

                document.querySelectorAll("[data-speed]").forEach(
                    function (other) {

                        other.classList.toggle(
                            "active",
                            other === button
                        );

                        other.setAttribute(
                            "aria-pressed",
                            String(other === button)
                        );

                    }
                );

            });

        }
    );

    $("checkAnswer").addEventListener(
        "click",
        checkAnswer
    );

    $("tryAgain").addEventListener(
        "click",
        tryAgain
    );

    $("showTranscript").addEventListener(
        "click",
        function () {

            const item = getCurrent();

            if (!item.solved) return;

            item.transcriptVisible =
                !item.transcriptVisible;

            renderTranscript();

        }
    );

    $("previous").addEventListener(
        "click",
        function () {

            if (currentIndex > 0) {

                stopAudio();

                currentIndex--;

                renderQuestion();

            }

        }
    );

    $("next").addEventListener(
        "click",
        function () {

            if (!getCurrent().solved) return;

            stopAudio();

            if (currentIndex < session.length - 1) {

                currentIndex++;

                renderQuestion();

            } else {

                showResults();

            }

        }
    );

    $("restart").addEventListener(
        "click",
        function () {

            if (
                window.confirm(
                    "Restart this practice? Your current progress will be cleared."
                )
            ) {

                newSession();

            }

        }
    );

    $("practiceAgain").addEventListener(
        "click",
        newSession
    );

    $("reviewAnswers").addEventListener(
        "click",
        function () {

            currentIndex = 0;

            $("results").style.display = "none";
            $("practice").style.display = "block";

            renderQuestion();

        }
    );

    window.addEventListener(
        "pagehide",
        stopAudio
    );

    newSession();

})();
