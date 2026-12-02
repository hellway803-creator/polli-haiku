# ⚔️ polli-haiku duel

[![Made with pollinations.ai](https://raw.githubusercontent.com/pollinations/pollinations/main/packages/ui/src/brand/badge-made-with.svg)](https://pollinations.ai/?ref=badge)

Made with [pollinations.ai](https://pollinations.ai/?ref=badge).

Not another one-model haiku generator. **Two different Pollinations text models write a haiku on
the same mood**, the visitor picks the one they prefer, and the winning haiku is illustrated by a
Pollinations image model. A local duel record keeps the score between the models.

- DeepSeek V4.1 Flash — `deepseek/deepseek-v4-flash`
- GPT-5.3 Codex — `openai/gpt-5.3-codex`

Both are free (`paid_only: false`). The comparison is the feature: same prompt, different model,
and you judge the result.

## How it works

1. Press **Connect** and approve a scoped key on the Pollinations consent screen (BYOP — you pay
   your own Pollen, 5 max, 7 days).
2. Type a mood or topic and press **Start duel**. The page sends the same haiku prompt to both
   models in parallel via `POST https://gen.pollinations.ai/v1/chat/completions`.
3. The two haikus appear side by side. **Vote** for one; the vote is stored locally.
4. The winning haiku is illustrated with `POST https://gen.pollinations.ai/v1/images/generations`
   (`black-forest-labs/flux.1-schnell`), and the duel record updates.

No secret key is pasted into the page. Every text and image call is billed to the visitor's own
Pollen through the official `<polli-connect>` widget, and the key can be revoked any time.

## Files

- `index.html` — the page and the Connect widget
- `app.js` — the duel, the vote and the local record
- `pollinations-client.js` — the chat and image calls

## Run

Open the live URL, or serve locally with `python3 -m http.server` and open `index.html`.

## License

MIT
