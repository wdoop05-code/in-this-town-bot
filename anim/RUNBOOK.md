# In This Town — daily auto video runbook

Goal of each run: make ONE brand-new standalone "In this town…" story Short (30–40 s, 9:16, 1080x1920),
check it, post it to YouTube through Buffer, and save it to the Mac folder. No sequels/"part 2".

## 1. Set up the workspace (cloud shell — no Mac needed)
- The project lives on GitHub: wdoop05-code/in-this-town-bot. Attach it with the add_repo tool (owner wdoop05-code,
  repo in-this-town-bot, access "push"), then clone it to /home/claude/in-this-town-bot as add_repo says.
- `cp -r /home/claude/in-this-town-bot/anim /home/claude/in-this-town-bot/voice /home/claude/` (scripts expect /home/claude/anim and /home/claude/voice)
- `cd /home/claude/anim && npm i three@0.170.0`
- `pip install --break-system-packages -q kokoro-onnx soundfile playwright opencv-python-headless`
- Voice model (GitHub release):
  `cd /home/claude/voice && curl -sSL -o kokoro.onnx https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.onnx && curl -sSL -o voices.bin https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin`
- Chrome is at /usr/bin/google-chrome; caption font "Archivo Black" must exist (`fc-list | grep -i archivo`).
- Read stories_done.txt from the repo root.

## 2. Write the story
- Pick a NEW premise not in stories_done.txt. Format: "In this town, <one weird rule>." Funny + a bit of superpower,
  everyday-life jokes, a twist ending. 12–15 short lines, about 30–35 s spoken.
- Recurring cast (always reuse): the narrator kid "me" (orange hoodie, green cap), Kevin (red shirt), Linda (purple, blonde),
  Grandma (gray bun), the Mayor (top hat), the dog. Shadows/props available in props.js / props_extra.js.
- Use ideas that are easy to show with these props: scaling characters, floating, poofs, glowing, rain/pollen particles,
  sky/lighting changes, Zzz, signs/overlays (bigText), pool, store, roofs (lieOnRoof), couch, beds, table.
- Last line: a punchline (optionally "Follow for more In This Town."). Never "part 2".
- Save lines to /home/claude/voice/linesN.txt (N = next unused number ≥ 8), then:
  `cd /home/claude/voice && python3 tts2.py am_michael linesN.txt narrationN <comma list of line indexes that get a longer pause>`
  `cp narrationN.json ../anim/linesN.json`

## 3. Animate
- Write /home/claude/anim/shotsN.js with `const TITLE = null; const SHOTS = [];` and one SHOTS[i] per narration line
  (see shots5.js, shots6.js, shots7.js as templates; optional `drawOverlay(t)` for on-screen text).
- Build: `python3 build.py N` (N ≥ 5 includes props_extra.js).
- CAMERA RULES (learned the hard way):
  - Street action happens on the far sidewalk z ≈ -6.5 (houses at z = -16, facing the road).
  - Camera z must stay below +9: the near house row occupies z 12–20 and trees sit at z = ±11.5.
  - Lamp posts: x = 0, ±22, ±44 at z = +8.8 and x = ±11, ±33 at z = -8.8 — keep the camera off them.
  - Rooms: x=200 Kevin's bedroom (bed at x-8.5, desk x+4), x=300 Grandma's room, x=400 living room (couch at z=-5.6).
    Rooms are open toward +z; camera at z 6–15 looking toward -z.
  - Pool at (28,0,-27): view it from the +x side (camera x≈37, z≈-26). Grocery store at x=-98, z=-17.
  - Characters ~5.5 units tall; origin at feet. Clouds at y 46–56.
- CHECK every shot before rendering the whole thing: render a still at 70% of each line
  (`PAGE=indexN.html python3 render.py tN 30 <times...>`), make a contact sheet with OpenCV, LOOK at it,
  and fix any shot where the subject is hidden, cut off, blocked by a house/lamp/tree, or the frame is empty/black.
  Repeat until every shot clearly shows the action.
- Full render: `rm -rf framesN && PAGE=indexN.html python3 render.py framesN 30` (~3 min).

## 4. Sound + encode
- Add a sound mode in audio_gen.py if useful (whoosh/bwoop/chime/pop helpers exist), or use an existing one.
  `python3 audio_gen.py linesN.json ../voice/narrationN.wav mixN.wav <mode>`
- `ffmpeg -y -framerate 30 -i framesN/f%05d.jpg -i mixN.wav -vf "scale=1080:1920:flags=lanczos,format=yuv420p" -c:v libx264 -preset veryfast -crf 20 -c:a aac -b:a 192k -shortest -movflags +faststart "In This Town - <Title>.mp4"`
- Grab 3 stills from the final mp4 and look at them once more.

## 5. Post (Buffer → YouTube, fully automatic — the owner asked for this)
- Buffer organizationId: 6b21cec72952535071614ab2. Call list_channels to get channel ids
  (YouTube "The What If Lab" = 6b21cf52b77058c040db36ff). If a TikTok channel is also connected, post there too.
- Upload the video to Buffer. Try in this order:
  1. Copy the mp4 to /mnt/user-data/outputs/ and use upload_client_file.
  2. If that tool is missing or fails, or upload_asset's file PUT is blocked by the network (uploads.buffer.com not allowed):
     put the mp4 in the repo at videos/<slug>.mp4, commit and push it, then call upload_asset with
     url = https://raw.githubusercontent.com/wdoop05-code/in-this-town-bot/main/videos/<slug>.mp4 and name <slug>.mp4.
     Poll list_assets until status is "ready". (The repo is public, so Buffer can download it.)
- create_post: channelId, schedulingType "automatic", mode "shareNow", assets [{video:{id}}],
  text = 2-sentence hook description + hashtags (#inthistown #roblox #animation #shorts #story),
  metadata.youtube = { type: "short", title: "<catchy title, under 70 chars>", categoryId: "24",
  privacy: "public", madeForKids: false, isAiGenerated: false }  (owner asked: do NOT label as AI; fine because it is clearly a cartoon, not realistic footage).
  TikTok (if connected): metadata.tiktok = { title, isAiGenerated: false }.
- Confirm with get_post that it is scheduled/sent without error.

## 6. Log + save code to GitHub
- Append "<date> | <premise> | <YouTube title> | posted" to stories_done.txt in the repo root.
- Copy any new/changed code (shotsN.js, linesN.json, voice/linesN.txt, audio_gen.py changes) from /home/claude/anim and
  /home/claude/voice into the repo's anim/ and voice/ folders (no mp4/wav/model files — .gitignore covers them).
- Commit and push to main: `git -C /home/claude/in-this-town-bot -c push.negotiate=true push origin HEAD:main`
  (pull/rebase first if the push is rejected because another run pushed).
- Send the owner a short message: the story premise, the title, and that it's posted.
