(function () {
    const polli = window.PolliClient;
    const el = (id) => document.getElementById(id);

    // Two free text models, same prompt. The duel is the point: the model changes the poem.
    const MODELS = [
        { id: "deepseek/deepseek-v4-flash", label: "DeepSeek V4.1 Flash" },
        { id: "openai/gpt-5.3-codex", label: "GPT-5.3 Codex" },
    ];
    const WINS_KEY = "haiku_duel_wins";
    let current = null;

    // BYOP: scoped key from the official <polli-connect> widget (consent flow).
    function getKey() {
        const c = document.querySelector("polli-connect");
        return (c && c.apiKey) || sessionStorage.getItem("polli_byop_key") || "";
    }

    function setStatus(t, cls) {
        el("status").textContent = t || "";
        el("status").className = "status" + (cls ? " " + cls : "");
    }

    function wins() {
        try { return JSON.parse(localStorage.getItem(WINS_KEY) || "{}"); }
        catch (_e) { return {}; }
    }

    function renderBoard() {
        const w = wins();
        el("board").innerHTML = MODELS
            .map((m) => `<span class="score">${m.label}: <b>${w[m.id] || 0}</b></span>`)
            .join("");
    }

    function promptFor(topic) {
        return "Write a haiku (3 lines, 5-7-5 syllables) about: " + topic +
            ". Reply with only the haiku, no title, no extra text.";
    }

    async function startDuel() {
        const topic = el("topic").value.trim();
        if (!topic) { setStatus("Type a mood or topic first.", "err"); el("topic").focus(); return; }
        const apiKey = getKey();
        if (!apiKey) {
            setStatus("Approve a Pollinations key with the Connect button first — it costs your own Pollen, 5 max.", "err");
            return;
        }
        el("go").disabled = true;
        setStatus("Two models are writing…");
        el("art").hidden = true;
        el("imgWrap").innerHTML = "";
        ["m0", "m1"].forEach((id) => el(id).classList.remove("win"));
        el("h0").textContent = "…";
        el("h1").textContent = "…";
        el("v0").disabled = true;
        el("v1").disabled = true;
        try {
            const haikus = await Promise.all(
                MODELS.map((m) =>
                    polli.chatCompletion(promptFor(topic), { apiKey, model: m.id, maxTokens: 300 })
                )
            );
            current = { topic, haikus, voted: false };
            MODELS.forEach((m, i) => {
                el("n" + i).textContent = m.label;
                el("h" + i).textContent = haikus[i];
            });
            el("v0").disabled = false;
            el("v1").disabled = false;
            setStatus("Pick the haiku you prefer.", "ok");
        } catch (err) {
            setStatus(err.message, "err");
        } finally {
            el("go").disabled = false;
        }
    }

    async function vote(side) {
        if (!current || current.voted) return;
        const apiKey = getKey();
        if (!apiKey) { setStatus("Connect first so the image can be billed to your Pollen.", "err"); return; }
        current.voted = true;
        el("v0").disabled = true;
        el("v1").disabled = true;
        const winner = MODELS[side];
        const haiku = current.haikus[side];
        el("m" + side).classList.add("win");
        const w = wins();
        w[winner.id] = (w[winner.id] || 0) + 1;
        localStorage.setItem(WINS_KEY, JSON.stringify(w));
        renderBoard();
        el("winner").textContent = "Winner: " + winner.label;
        el("art").hidden = false;
        setStatus("Illustrating the winning haiku…");
        try {
            const blob = await polli.generateImage(
                "Minimalist illustration for this haiku, atmospheric, soft colors: " + haiku.replace(/\n/g, " / "),
                { apiKey, width: 640, height: 640 }
            );
            const url = URL.createObjectURL(blob);
            const img = document.createElement("img");
            img.src = url;
            img.alt = "Illustration of the winning haiku";
            el("imgWrap").innerHTML = "";
            el("imgWrap").appendChild(img);
            setStatus("Done — " + winner.label + " takes this duel.", "ok");
        } catch (err) {
            setStatus("Haiku chosen, but the image failed: " + err.message, "err");
        }
    }

    el("go").addEventListener("click", startDuel);
    el("v0").addEventListener("click", () => vote(0));
    el("v1").addEventListener("click", () => vote(1));
    el("topic").addEventListener("keydown", (e) => { if (e.key === "Enter") startDuel(); });
    renderBoard();
})();
