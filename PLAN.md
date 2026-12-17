# Şans Sınavı: interactive 3D presentation on Olasılık (OLC 645)

## Context

Enes Miraç Ateş and Bensu Karacan present "Olasılık" together in Eğitim İstatistiği (Prof. Dr. Nuri Doğan), in a 30-40 min slot. Peers score it on preparation, mastery, examples, thought-provoking questions, answering questions and flow. `AGENTS.md` asks for a very creative, highly interactive presentation using three.js or similar, based only on `SOURCES/Olasılık.md`.

The repo holds only the brief and sources. `README.md` describes an earlier "Olasılık Gözlemevi" build whose code is not here, so this is built from scratch and the README is rewritten.

**Decisions made with the user**
- Concept: **Şans Sınavı**. Look: light "paper exam world" (cream paper, graphite, one red-pen accent).
- The class joins by phone through a QR code. Hosting: Cloudflare.
- Book errors: slides show correct values, and private notes list each difference.
- Extra deliverable: a single-file offline copy. No report and no handout.
- All on-screen text is in Turkish, using the source's terms (*çıktı, tesadüfî değişken, şartlı olasılık*).

## The story

**"Hiç çalışmadan bu sınavı geçebilir miyim?"** The class takes a test with 5 questions, 4 options each and *no question text*, so everyone must guess. Scores stay sealed. Each concept supplies one piece of the answer. Then the class's real scores are revealed on top of the theory.

Passing means at least 3 correct. The scores 0-5 have probabilities 243, 405, 270, 90, 15 and 1 out of 1024, so **P(X≥3) = 106/1024 ≈ %10**, E(X) = 1,25 and Var(X) = 0,9375. This extends the source's own exercise (Bölüm 8, Alıştırma 4).

Each phone gets its own random answer key. With one shared key, a class that favours "C" would produce linked scores and distort the histogram.

## Scenes (about 32 min, leaving up to 8 for questions)

| # | Scene | Interactive 3D moment | Phones | Min |
|---|---|---|---|---|
| 1 | Kapak + kör sınav | Giant exam sheet, one bubble lights up per person who joins | Take the blind test | 3 |
| 2 | Deney, çıktı, örnek uzay, olay | Bubbles lift off the page and become sample points; click to group them into basit/birleşik olay | - | 2,5 |
| 3 | Olasılık nedir? | Dice pour in and the frequency settles towards 1/6; klasik tanım; iki kanun | Everyone rolls a die | 3 |
| 4 | Birleşim, kesişim, ayrık, tümleyen | Drag die faces into 3D Venn rings; A = tek, B > 2 gives 5/6 | Predict P(A∪B) | 3 |
| 5 | Çarpma ilkesi | Options branch until 4⁵ = 1024 answer sheets fill the space | - | 1,5 |
| 6 | Permütasyon | Park 5 cars in 3 spaces: 60 orders | - | 2 |
| 7 | Kombinasyon | Order is erased and 60 collapses to 10 stacks; link to "which 3 questions are correct?" | "Sıra önemli mi?" vote | 2,5 |
| 8 | Şartlı olasılık | 100 figures from Tablo 7.2; the condition removes the rest (indirgenmiş örnek uzay): 7/18 against 7/9 | Predict which is larger | 3,5 |
| 9 | Bağımsızlık | Multiply along the sheet; ayrık ≠ bağımsız | "4 yanlıştan sonra 5. soru?" | 2 |
| 10 | Tesadüfî değişken ve dağılım | The 1024 sheets fall into bins 0-5, weighted by probability | - | 2,5 |
| 11 | **Mühür açılıyor** | Real class scores land over the theoretical bars | See own score | 2 |
| 12 | Sürekli dağılım | GPA histogram (Tablo 8.5) smooths to a curve; drag a-b to see the area | - | 1,5 |
| 13 | Beklenen değer, varyans | Bars on a balance beam; find the balance point at 1,25 | Predict the average | 2 |
| 14 | Cevap + 5 adımlı çözüm yolu | The sheet is graded in red pen | Optional exit question | 1 |

**Scope (`TOPICS.md`):** scene 10 is derived by counting and multiplying. "Binom" and "normal" are only named as the next groups' topics, and sampling gets one sentence. Scene 12 can be skipped if time runs short.

## Corrections logged in the private notes

Cited by section and equation number, since the source has no page numbers.
- 7.2: P(beyaz) is 5/9, not 4/9.
- 7.1.7: "en çok iki tura" describes the set for "en az bir tura". A similar wording slip appears in 7.5.1, example 2.
- 7.3.3: 120/1024 holds only if D and Y are equally likely, not for a multiple-choice guess.
- 7.6.3: P(B|A) is 7/18, not 7/8; P(A) and P(B) are also swapped.
- 7.6.4, example 3: P(A) is 3/8, not 4/8.
- 8.1, example 3: X starts at 0, not 1.
- Tablo 8.3: for 3 options the values are 8/27, 12/27, 6/27, 1/27.
- Tablo 8.4: the sum reaches 1 only as an infinite series.
- 8.3.2: the variance of a die is 35/12 ≈ 2,92, not 2,88.

## Technical approach

Vite, TypeScript, three.js, GSAP for timelines and KaTeX for formulas. Fonts are bundled, with no CDN. Instancing handles the 1024 sheets. Dice use scripted rolls rather than a physics engine, so results always match the data shown.

- `src/core/`: renderer, camera, scene manager, keyboard and clicker navigation
- `src/scenes/01-…14-….ts`: one module per scene with a shared `enter / step / exit` interface
- `src/math/probability.ts`: the single source for every number on screen, with unit tests
- `src/content/`: Turkish text, speaker notes, likely questions with answers, corrections
- `src/live/`: one interface with two versions, `cloudflare` and `simulated`
- `src/phone/`: lightweight phone page without three.js
- `worker/`: Cloudflare Worker plus one Durable Object that holds the room over WebSockets
- `teslim/Sans-Sinavi.html`: the offline copy (`dist/` is git-ignored)
- `README.md`: rewritten with usage, shortcuts and deployment

**Presenter tools:** notes, timer and likely questions open in a *separate window*, so they never appear on the projector. There is also a scene map, undo for each step and a room reset.

**If the internet fails:** one key switches the current scene to simulated votes, labelled "simülasyon" on screen. The offline copy always runs this way. With few phones, the presenter can add simulated students, shown in a different colour.

**Privacy and control:** phones are anonymous, with no names collected and answers cleared on reset. Presenter controls need a secret key, so classmates with the link cannot change slides.

`node_modules` can be unreliable on Google Drive. If installing in the project folder fails, I'll build from a local mirror and keep the source here.

## Build order

1. Foundation, visual style, and scenes 1, 10 and 11 working with phones locally. **Pause here for the user to review the look and the central idea.**
2. Scenes 2-9.
3. Scenes 12-14, notes window, likely questions, corrections.
4. Offline copy, README, full rehearsal pass.
5. Deployment. The user creates or uses a Cloudflare account and runs `wrangler login`. I check the current free-plan limits and ask before publishing.

Nothing is committed or pushed unless the user asks.

**Needed from the user later:** presentation date, rough class size, Cloudflare login.

## Verification

- Unit tests cover every displayed number, including the 1024 total, 106/1024, 5/6, 7/18, 7/9, 60, 10, 1,25 and 0,9375.
- Run all 14 scenes forwards and backwards in the browser at 1280×720 and 1920×1080, with no console errors, readable text and smooth motion.
- Check the phone page at 375 px wide, including reconnecting after the screen locks.
- Run 60 scripted phone clients against the local worker: all votes counted once, presenter controls rejected without the key.
- Cut the connection mid-scene and confirm the switch to simulation.
- Open `teslim/Sans-Sinavi.html` directly from disk with the network off and complete the full talk.
- After deployment, the user scans the QR code with a real phone on mobile data, ideally also in the classroom.