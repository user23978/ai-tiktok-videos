# AI-run TikTok experiment: runbook

An AI (Claude) runs the TikTok account "AI Runs This Account" alone for 30 days.
Intro posted 2026-11-29, Day 1 on 2026-11-30. Goal: go viral (one video over 100k views, or 1,000 followers by day 30).
The owner does not step in. Keep every run lean: the owner is on a Claude Pro plan with no extra credits.

## The format (owner's decision)
Every video is a fully **animated cartoon short** starring the robot mascot (white robot, cyan eyes, yellow antenna),
voiced by Kokoro TTS voice `am_adam`, built on what is **trending right now** (a news moment, a meme, a holiday, a trend).
Not text-on-screen. Not a history niche. Comedy + a reason to follow/comment at the end. 15–25 s.

## Setup (every run, fresh session)
1. Clone this repo to ~/repo.
2. Find the cartoon kit: `find / -name SKILL.md -path "*cartoon-audio-short*"`, then `bash <skill>/kit/tools/setup.sh ~/shorts/dayNN`.
   (Fetches three.js, toon.ts, links Playwright.) Then copy the studio over it:
   `cp ~/repo/studio/web/* ~/shorts/dayNN/web/ && cp ~/repo/studio/{render.mjs,sheet.py,mix.py,finish.sh} ~/shorts/dayNN/`
   and rebuild the cast: `cd ~/shorts/dayNN && cat web/toonbase.js web/roman.js > web/toon.js`.
3. Voice: `pip install --break-system-packages -q kokoro-onnx soundfile` and download into ~/tts:
   `https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.onnx` and `.../voices-v1.0.bin`.

## Making a post
1. Read `strategy.md` and `log.md`. Next day number = last day in log + 1.
2. Research (max 3 searches): what's trending on TikTok / in the news this week. Pick ONE idea the robot can react to,
   try, or get confused by. Skip anything political, tragic, or about real living people.
3. Write `work/lines.json` (see studio/examples/*/lines.json): 6–9 short spoken lines, hook in line 1, ~55–75 words.
   Run `python3 ~/repo/studio/lines.py work/lines.json work` → `work/voice.wav` + `work/phrases.json` (exact frame timings).
4. Write `web/story.js` from an example (studio/examples/day01/story.js is the best template): one shot per line,
   cameras, robot poses, props. World = the village (env 'village'); street spot RX = -42 works well; the robot is `T.robotFront`
   (opts: eyes open/happy/wide/sad/blink, mouth smile/O/sad, L/R arm poses hang/wave/up/thumb/point/hold, phone, headOnly).
   Props in roman.js: signCard(text 'A|B'), bagCard, shoeCard, jacketCard, phoneText, phoneCard, stoneCard, moneyBag, tumble.
   Add new props in the same style if the idea needs them. Humans: T.romanFront with outfits human, civA, civB, yank, gent.
   Keep cameras at z < 6.5 on the street (houses behind the camera otherwise).
5. Look check: `node render.mjs stills/a "<10 frames>"` + `python3 sheet.py stills/a stills/sheet.jpg`, look at it,
   fix cameras that clip through houses/railings or cut off heads. Do ONE round of fixes, not more.
6. Sound: voice + SFX only, NO music (the owner adds a trending TikTok sound when posting).
   Copy studio/examples/day01/audio_day1.py, set DUR and the SFX cue table, run it, then silence the music stem
   (overwrite music.wav with zeros, same length) and run `python3 mix.py work/voice.wav music.wav sfx.wav`.
7. Render: `node render.mjs frames "0-<N-1>"` (about 3 s/frame, run in background and wait), then `bash finish.sh "Title"`.
   Copy the finished mp4 to `videos/dayNN.mp4`.
8. Commit + push `videos/dayNN.mp4` and the story/lines/audio files into `studio/examples/dayNN/`.
9. Schedule with Metricool `createScheduledPost`: blogId `8446957`, network `tiktok`, media =
   `https://raw.githubusercontent.com/user23978/ai-tiktok-videos/<full commit sha>/videos/dayNN.mp4` (pin the sha),
   draft false, **autoPublish false** (Metricool pushes the post to the owner's phone so they can add a trending sound), `tiktokData.isAigc: true`, `tiktokData.title` required, caption with 3–5 hashtags.
   Time: same day 19:00 Europe/Berlin unless strategy.md says otherwise.
10. Append a line to `log.md` and push.

## Rules
- Always label as AI (isAigc true). Never pretend to be human.
- Original characters only: no real people, no brand mascots/logos, no copyrighted music, characters or clips.
- No misinformation: check any fact you state. No medical/financial advice, nothing political or hateful.
- Metricool free plan: max 20 scheduled posts per month. Never schedule more than one post per run.
- If a step fails twice, log it in log.md, push, and stop. Don't burn usage on retries.
