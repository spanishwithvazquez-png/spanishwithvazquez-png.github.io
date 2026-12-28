/* Spanish with Vazquez — Literary vocabulary practice engine */
(() => {
    "use strict";
    const root = document.getElementById("literary-vocabulary-app");
    const config = window.literaryVocabularyConfig;
    if (!root) return;
    const fail = () => { root.textContent = "This vocabulary activity is unavailable."; };
    if (!config || typeof config.title !== "string" || !Array.isArray(config.paragraphs) ||
        !config.paragraphs.length || !config.paragraphs.every(p => typeof p === "string" && p.trim())) return fail();

    // Each starred expression becomes one blank. Duplicate answers retain independent IDs.
    const tokens = [];
    const words = [];
    for (const paragraph of config.paragraphs) {
        if ((paragraph.match(/\*/g) || []).length % 2 !== 0) return fail();
        const segments = paragraph.split("*");
        const row = [];
        for (let n = 0; n < segments.length; n++) {
            if (n % 2) {
                if (!segments[n].trim()) return fail();
                const id = words.length;
                words.push(segments[n].trim());
                row.push({ blank: id });
            } else if (segments[n]) {
                row.push({ text: segments[n] });
            }
        }
        tokens.push(row);
    }
    if (!words.length) return fail();

    const make = (tag, cls, value) => {
        const node = document.createElement(tag);
        if (cls) node.className = cls;
        if (value !== undefined && value !== null) node.textContent = value;
        return node;
    };
    const header = make("header", "lv-header");
    header.append(make("p", "lv-kicker", "LITERARY VOCABULARY"));
    header.append(make("h1", "", config.title));
    if (config.subtitle) header.append(make("p", "", config.subtitle));
    const main = make("main", "lv-main");
    const instructions = make("p", "lv-instructions", "Drag each word into the correct blank, or select a word and then a blank. Select a filled blank to return its word to the bank.");
    instructions.id = "lv-instructions";
    const bank = make("section", "lv-bank");
    const bankHeading = make("h2", "", "Word Bank");
    bankHeading.id = "lv-bank-heading";
    bank.setAttribute("aria-labelledby", bankHeading.id);
    const bankWords = make("div", "lv-words");
    bank.append(bankHeading, bankWords);
    const passage = make("section", "lv-passage");
    passage.setAttribute("aria-label", "Reading and blanks");
    passage.setAttribute("aria-describedby", instructions.id);
    const actions = make("div", "lv-actions");
    const check = make("button", "lv-action primary", "Check Answers");
    const show = make("button", "lv-action", "Show Answers");
    const retry = make("button", "lv-action", "Retry");
    for (const b of [check, show, retry]) b.type = "button";
    actions.append(check, show, retry);
    const feedback = make("div", "lv-feedback");
    feedback.setAttribute("role", "status");
    feedback.setAttribute("aria-live", "polite");
    feedback.setAttribute("aria-atomic", "true");
    main.append(instructions, bank, passage, actions, feedback);
    root.replaceChildren(header, main);

    let placed = Array(words.length).fill(null);
    let selected = null;
    let checked = false;
    let revealed = false;
    let order = [];
    const wordButtons = new Map();
    const blanks = [];
    let dragId = null;

    const setFeedback = (message, state = "") => {
        feedback.textContent = message;
        feedback.dataset.state = state;
    };
    const shuffle = array => {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
        return array;
    };
    const selectWord = id => {
        if (revealed || placed.includes(id)) return;
        selected = selected === id ? null : id;
        render();
        setFeedback(selected === null ? "Select a word to begin." : `Selected: ${words[selected]}. Choose a blank.`);
    };
    function place(id, index) {
        if (revealed || !Number.isInteger(id) || id < 0 || id >= words.length) return;
        const old = placed.indexOf(id);
        if (old !== -1 && old !== index) placed[old] = null;
        placed[index] = id;
        selected = null;
        checked = false;
        render();
        setFeedback(`Blank ${index + 1}: ${words[id]}. ${placed.filter(v => v !== null).length} of ${words.length} placed.`);
    }
    function remove(index) {
        if (placed[index] === null || revealed) return;
        const removed = words[placed[index]];
        placed[index] = null;
        checked = false;
        render();
        setFeedback(`${removed} returned to the word bank.`);
    }
    function startDrag(event, id) {
        if (revealed || id === null || !event.dataTransfer) {
            event.preventDefault();
            return;
        }
        dragId = id;
        event.dataTransfer.setData("text/plain", String(id));
        event.dataTransfer.effectAllowed = "move";
    }
    function endDrag() {
        dragId = null;
        blanks.forEach(b => delete b.dataset.dragover);
    }

    for (const paragraph of tokens) {
        const p = make("p");
        p.lang = "es";
        for (const item of paragraph) {
            if (item.text !== undefined) {
                p.append(document.createTextNode(item.text));
                continue;
            }
            const index = item.blank;
            const b = make("button", "lv-blank");
            b.type = "button";
            b.dataset.index = String(index);
            const label = make("span", "lv-blank-word", "\u00a0");
            const icon = make("span", "lv-result-icon");
            icon.setAttribute("aria-hidden", "true");
            b.append(label, icon);
            blanks.push(b);
            b.addEventListener("click", () => {
                if (revealed) return;
                if (selected !== null) place(selected, index);
                else if (placed[index] !== null) remove(index);
                else setFeedback("Select a word from the bank first.");
            });
            b.addEventListener("dragstart", event => startDrag(event, placed[index]));
            b.addEventListener("dragend", endDrag);
            b.addEventListener("dragover", event => {
                if (revealed || dragId === null) return;
                event.preventDefault();
                event.dataTransfer.dropEffect = "move";
                b.dataset.dragover = "true";
            });
            b.addEventListener("dragleave", () => delete b.dataset.dragover);
            b.addEventListener("drop", event => {
                event.preventDefault();
                if (dragId !== null) place(dragId, index);
                endDrag();
            });
            p.append(b);
        }
        passage.append(p);
    }

    function buildBank() {
        order = shuffle(words.map((_, id) => id));
        bankWords.replaceChildren();
        wordButtons.clear();
        for (const id of order) {
            const b = make("button", "lv-word", words[id]);
            b.type = "button";
            b.lang = "es";
            b.dataset.wordId = String(id);
            b.setAttribute("aria-pressed", "false");
            b.addEventListener("click", () => selectWord(id));
            b.addEventListener("dragstart", event => startDrag(event, id));
            b.addEventListener("dragend", endDrag);
            bankWords.append(b);
            wordButtons.set(id, b);
        }
    }
    function render() {
        for (const [id, b] of wordButtons) {
            const used = placed.includes(id);
            b.disabled = revealed || used;
            b.draggable = !b.disabled;
            b.setAttribute("aria-pressed", String(selected === id));
        }
        blanks.forEach((b, index) => {
            const id = placed[index];
            const filled = id !== null;
            const right = filled && words[id] === words[index];
            const status = revealed ? "revealed" : checked ? (right ? "correct" : "incorrect") : "";
            b.firstChild.textContent = filled ? words[id] : "\u00a0";
            b.lastChild.textContent = status === "correct" ? "✓" : status === "incorrect" ? "✗" : "";
            b.draggable = filled && !revealed;
            b.dataset.filled = String(filled);
            b.dataset.result = status;
            b.setAttribute("aria-disabled", String(revealed));
            b.setAttribute("aria-label", `Blank ${index + 1}: ${filled ? words[id] : "empty"}${checked && !revealed ? (right ? ", correct" : ", incorrect") : ""}`);
        });
        check.disabled = revealed;
        show.disabled = revealed;
    }

    check.addEventListener("click", () => {
        if (revealed) return;
        checked = true;
        selected = null;
        const score = placed.filter((id, index) => id !== null && words[id] === words[index]).length;
        render();
        const missing = placed.filter(id => id === null).length;
        setFeedback(`${score} of ${words.length} correct. ${score === words.length ? "Excellent work!" : missing ? `Complete the ${missing} remaining blank${missing === 1 ? "" : "s"} and check again.` : "Review the marked answers and try again."}`, score === words.length ? "success" : "review");
    });
    show.addEventListener("click", () => {
        revealed = true;
        checked = false;
        selected = null;
        placed = words.map((_, index) => index);
        render();
        setFeedback("Answers shown. Select Retry to practice again.");
    });
    retry.addEventListener("click", () => {
        placed = Array(words.length).fill(null);
        selected = null;
        checked = false;
        revealed = false;
        endDrag();
        buildBank();
        render();
        setFeedback(`0 of ${words.length} words placed. Select a word to begin.`);
        wordButtons.get(order[0]).focus();
    });
    buildBank();
    render();
    setFeedback(`0 of ${words.length} words placed.`);
})();
