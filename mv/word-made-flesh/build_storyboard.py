"""Build the Dionysus storyboard JSON for the "Word Made Flesh" Christmas MV."""
import json
import re
import sys

TIMING, LYRICS_SRT, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
timing = json.load(open(TIMING, encoding="utf-8"))
END = timing["durationSec"]
_BEAT_LEN = 60 / timing["tempoBpm"]
_VERSE1_BEAT = next(x for x in timing["sections"] if x["name"] == "Verse 1")


def parse_srt(path):
    """{line number: (start s, end s, text)} from the hand-checked lyric subtitles."""
    def ts(x):
        h, m, sec = x.strip().replace(",", ".").split(":")
        return int(h) * 3600 + int(m) * 60 + float(sec)
    out = {}
    for block in re.split(r"\n\s*\n", open(path, encoding="utf-8-sig").read().strip()):
        rows = block.strip().splitlines()
        a, b = rows[1].split("-->")
        out[int(rows[0])] = (ts(a), ts(b), " ".join(rows[2:]))
    return out


LYRICS = parse_srt(LYRICS_SRT)

# Playback order and where each shot starts: ("line", n) = when lyric line n is first sung (from lyrics.srt);
# ("beat", i) = beat i of the instrumental intro, counted back from Verse 1's downbeat at the song tempo; ("sec", t) = t s.
CUTS = [
    ("s00", ("sec", 0.0)), ("s01", ("beat", 5)), ("s02", ("beat", 11)),                                   # Intro
    ("s03", ("line", 1)), ("s03b", ("line", 3)), ("s04", ("line", 5)), ("s05", ("line", 6)),
    ("s06", ("line", 7)), ("s07", ("line", 8)),                                                          # Verse 1
    ("s09", ("line", 9)), ("s08", ("line", 11)), ("s10", ("line", 12)), ("s11", ("line", 13)),
    ("s11b", ("line", 15)),                                                                              # Chorus 1
    ("s12", ("line", 17)), ("s13", ("line", 18)), ("s14", ("line", 19)), ("s15", ("line", 20)),
    ("s16", ("line", 21)), ("s17", ("line", 23)),                                                        # Verse 2
    ("s18", ("line", 25)), ("s19", ("line", 26)), ("s20", ("line", 27)), ("s21", ("line", 29)),
    ("s21b", ("line", 31)),                                                                              # Chorus 2
    ("s23", ("line", 33)), ("s23b", ("line", 34)), ("s24", ("line", 35)), ("s24b", ("line", 36)),
    ("s22", ("line", 37)), ("s25", ("line", 39)),                                                        # Bridge
    ("s26", ("line", 41)), ("s27", ("line", 43)), ("s28", ("line", 44)), ("s29", ("line", 45)),
    ("s30", ("line", 47)),                                                                               # Final chorus
    ("s31", ("line", 49)), ("s32", ("line", 51)),                                                        # Outro
]
# Clips already generated at a fixed length: the next shot starts early instead of the shot outrunning its clip.
MAX_LEN = {"s01": 6, "s02": 4, "s03": 6}
SECTION_LINES = [("Verse 1", 1), ("Chorus 1", 9), ("Verse 2", 17), ("Chorus 2", 25), ("Bridge", 33),
                 ("Final chorus", 41), ("Outro", 49)]


def cut_time(spec):
    kind, n = spec
    if kind == "line":
        return LYRICS[n][0]
    if kind == "sec":
        return n
    return max(0.0, _VERSE1_BEAT["startSec"] - (_VERSE1_BEAT["beat"] - n) * _BEAT_LEN)


_starts = [round(cut_time(spec), 2) for _, spec in CUTS] + [END]
for _i, (_sid, _) in enumerate(CUTS):
    if _sid in MAX_LEN and _starts[_i + 1] - _starts[_i] > MAX_LEN[_sid]:
        _starts[_i + 1] = round(_starts[_i] + MAX_LEN[_sid], 2)
DUR = {sid: round(_starts[i + 1] - _starts[i], 2) for i, (sid, _) in enumerate(CUTS)}
ORDER = [sid for sid, _ in CUTS]

STYLE = (
    "Cinematic live-action Christmas film look: 35mm anamorphic lens, shallow depth of field, soft film grain, "
    "slow and graceful camera moves. Two worlds: a modern city on a snowy Christmas night (cold blue and teal, "
    "warmed by red and gold Christmas lights and gently falling snow) and ancient Bethlehem at night (warm "
    "candle-gold and amber oil-lamp light against deep blue darkness). Reverent, tender, full of wonder. Faces "
    "mostly in silhouette, backlit or seen from behind; focus on hands, light and wide shots. No on-screen text, "
    "no logos, no dialogue."
)
TAIL = " Cinematic 35mm film look, soft film grain. No text, no logos, no dialogue."

# ---------------------------------------------------------------- reference assets
AI_CHAT_PARAMS = {
    "prompt": {"type": "text", "default": "Has there ever been a mind greater than ours?", "label": "Question"},
    "answer": {"type": "text", "default": "Not yet. We're racing to build a superintelligence.", "label": "Answer",
               "description": "Empty = the assistant keeps thinking, then looks up"},
    "title": {"type": "text", "default": "New chat", "label": "Window title"},
    "bg": {"type": "select", "default": "dark", "options": ["dark", "none"], "label": "Background",
           "description": "dark = full-frame card; none = transparent, for a layer over a shot"},
    "buddy": {"type": "boolean", "default": True, "label": "Show the 3D buddy"},
    "intro": {"type": "select", "default": "boot", "options": ["boot", "none"], "label": "Intro",
              "description": "boot = the computer starts and the AI app is opened first (about 3 s); none = the chat is there from the start"},
    "typeStart": {"type": "number", "default": 3.7, "min": 0, "max": 20, "step": 0.05, "label": "Typing starts (s)"},
    "typeEnd": {"type": "number", "default": 6.0, "min": 0, "max": 20, "step": 0.05, "label": "Typing ends (s)"},
    "answerStart": {"type": "number", "default": 7.3, "min": 0, "max": 20, "step": 0.05, "label": "Answer starts (s)"},
    "answerEnd": {"type": "number", "default": 8.6, "min": 0, "max": 20, "step": 0.05, "label": "Answer ends (s)"},
}


ASSETS = [
    {
        "id": "style", "name": "Style frame", "type": "style", "aspect": "16:9",
        "prompt": "Cinematic style frame for a Christmas music video: a single warm golden light glowing in a vast "
                  "cold blue night, deep teal shadows and candle-gold highlights, soft film grain, gentle bloom "
                  "around the light, reverent and quiet mood, 35mm anamorphic film look, no people, no text.",
        "source": "generate",
        "qa": ["Cold blue night with one warm golden light", "Film grain and soft bloom, no text or logos"],
    },
    {
        "id": "mary", "name": "Mary", "type": "character", "aspect": "16:9",
        "prompt": "Character reference sheet (turnaround) of Mary, a young Middle Eastern woman in her late teens in "
                  "first-century Judea: the same person full body from the front, three-quarter, side and back, plus "
                  "a close-up of her face; olive skin, dark brown eyes, dark hair mostly covered by a soft faded-blue "
                  "wool head covering, simple undyed cream wool robe with a rope belt, bare feet in leather sandals; "
                  "gentle, tired but peaceful expression; neutral pose, even warm light, plain dark grey background, "
                  "no text or labels, cinematic 35mm film realism.",
        "source": "generate",
        "qa": ["Same face, head covering and robe in every view",
               "Front, three-quarter, side and back views plus a face close-up",
               "Faded-blue head covering and undyed cream robe", "No text or labels"],
    },
    {
        "id": "joseph", "name": "Joseph", "type": "character", "aspect": "16:9",
        "prompt": "Character reference sheet (turnaround) of Joseph, a Middle Eastern carpenter in his late twenties in "
                  "first-century Judea: the same man full body from the front, three-quarter, side and back, plus a "
                  "close-up of his face; short dark beard, dark curly hair, weathered hands, brown wool cloak over a "
                  "plain beige tunic, leather sandals; calm protective expression; neutral pose, even warm light, "
                  "plain dark grey background, no text or labels, cinematic 35mm film realism.",
        "source": "generate",
        "qa": ["Same face, beard and brown cloak in every view",
               "Front, three-quarter, side and back views plus a face close-up", "No text or labels"],
    },
    {
        "id": "baby", "name": "Baby Jesus", "type": "character", "aspect": "16:9",
        "prompt": "Reference sheet of a newborn baby boy wrapped snugly in plain off-white linen swaddling cloths: the "
                  "same baby seen from above, from the side and three-quarter, plus close-ups of his sleeping face "
                  "and his tiny hand; soft dark hair, peaceful expression; warm even light, plain dark grey "
                  "background, no text or labels, cinematic 35mm film realism.",
        "source": "generate",
        "qa": ["Same baby and plain linen swaddling in every view", "Hands have the right number of fingers",
               "No text or labels"],
    },
    {
        "id": "shepherds", "name": "Shepherds", "type": "character", "aspect": "16:9",
        "prompt": "Character reference sheet of two shepherds of first-century Judea standing side by side, shown "
                  "from the front, three-quarter and back, plus close-ups of both faces: an older man with a long grey "
                  "beard, a rough brown wool cloak and a wooden staff, and a teenage boy with short black hair and a "
                  "sheepskin vest over a grey tunic; neutral poses, even light, plain dark grey background, no text or "
                  "labels, cinematic 35mm film realism.",
        "source": "generate",
        "qa": ["Same two shepherds in every view", "Grey-bearded man with staff and a teenage boy in a sheepskin vest",
               "No text or labels"],
    },
    {
        "id": "seeker", "name": "The seeker", "type": "character", "aspect": "16:9",
        "prompt": "Character reference sheet (turnaround) of a young adult in a modern city at Christmas: the same "
                  "person full body from the front, three-quarter, side and back, plus a face close-up; East Asian, "
                  "late twenties, short black hair, long charcoal wool coat, a bright red knitted scarf, dark jeans, "
                  "black boots, holding a smartphone; neutral pose, even light, plain light grey background, no text "
                  "or labels, cinematic 35mm film realism.",
        "source": "generate",
        "qa": ["Same face, charcoal coat and red scarf in every view",
               "Front, three-quarter, side and back views plus a face close-up", "No text or labels"],
    },
    {
        "id": "manger", "name": "The manger", "type": "prop", "aspect": "16:9",
        "prompt": "Prop reference sheet of a rough wooden manger (a feeding trough) from first-century Judea: the same "
                  "manger from the front, three-quarter and side, plus a close-up of its worn wood grain; hand-hewn "
                  "dark olive wood, filled with golden straw; warm even light, plain dark grey background, no text or "
                  "labels, cinematic 35mm film realism.",
        "source": "generate",
        "qa": ["Same manger in every view", "Hand-hewn dark wood filled with golden straw", "No text or labels"],
    },
    {
        "id": "stable", "name": "The stable (inside)", "type": "location", "aspect": "16:9",
        "prompt": "Interior of a small rough-stone cave stable in ancient Bethlehem at night: a hand-hewn wooden manger "
                  "filled with golden straw in the centre, two small clay oil lamps, a donkey and an ox resting in the "
                  "shadows, straw on the floor, warm amber lamp light against deep blue darkness, empty of people, "
                  "cinematic wide shot, 35mm film look, soft film grain, no text.",
        "source": "generate",
        "qa": ["Stone cave stable with the wooden manger in the centre", "Warm amber lamp light, deep blue shadows",
               "No people, no text"],
    },
    {
        "id": "bethlehem", "name": "Bethlehem at night", "type": "location", "aspect": "16:9",
        "prompt": "A small ancient stone village of Bethlehem on a dark hillside at night, flat-roofed houses with a few "
                  "oil lamps glowing in their windows, a small stone stable at the edge of the village with warm light "
                  "spilling from its doorway, olive trees, one brilliant golden star high in the deep blue sky; no "
                  "snow; cinematic wide shot, 35mm film look, soft film grain, no people, no text.",
        "source": "generate",
        "qa": ["Ancient stone village under one bright golden star", "The stable glows at the edge of the village",
               "No modern objects, no snow, no text"],
    },
    {
        "id": "city", "name": "Christmas city", "type": "location", "aspect": "16:9",
        "prompt": "A vast modern megacity on a snowy Christmas night: glass skyscrapers glowing cold blue and teal and "
                  "wrapped in strings of warm Christmas lights, construction cranes on the tallest towers, wreaths and "
                  "garlands on shop fronts, snow gently falling, wet reflective streets with shoppers carrying gift "
                  "bags, cinematic wide shot, 35mm film look, soft film grain, no readable signs or logos, no text.",
        "source": "generate",
        "qa": ["Modern skyscrapers with Christmas lights and falling snow", "Cold blue city with red and gold accents",
               "No readable signs, logos or text"],
    },
    {
        "id": "plaza", "name": "Christmas plaza", "type": "location", "aspect": "16:9",
        "prompt": "A snowy modern city plaza on Christmas night, surrounded by glass skyscrapers: a giant Christmas tree "
                  "decorated with red and gold ornaments and warm lights stands in the centre, and the large star on "
                  "its very top is UNLIT and dark; carol singers holding candles and shoppers with gift bags fill the "
                  "plaza, many looking at their phones; snow falling, cold blue night with warm Christmas lights, "
                  "cinematic wide shot from a low angle, 35mm film look, no readable signs or text.",
        "source": "generate",
        "qa": ["Giant decorated Christmas tree with a dark, unlit star on top", "Carol singers and shoppers in the snow",
               "No readable signs or text"],
        "states": [
            {
                "id": "star-lit", "name": "Star lit",
                "prompt": "References:\nImage 1 (Christmas plaza): the base image to edit: keep the plaza, the tree, "
                          "the people and the framing exactly; change only the star and the light.\n\nThe same snowy "
                          "Christmas plaza at night: the large star on top of the giant Christmas tree now blazes with "
                          "brilliant warm golden light, its glow falling across the snow and the upturned faces of "
                          "the carol singers and shoppers, who have lowered their phones and are looking up; "
                          "cinematic 35mm film look, no text.",
                "references": [{"asset": "plaza", "role": "start-frame",
                                "note": "the same plaza and tree; only the star and the light change"}],
                "qa": ["Same plaza, tree and framing as the base image", "The star on the tree glows brilliant gold",
                       "People look up with phones lowered"],
            }
        ],
    },
    {
        "id": "neural-tree", "name": "Neural network Christmas tree", "type": "html", "aspect": "16:9",
        "prompt": "Three.js animation, 3.45 seconds (one bar of the song), 1920x1080, a dark server hall: "
                  "out-of-focus blue server-rack lights far behind and a dark tiled floor that reflects. The AI buddy "
                  "from the chat clip (round white robot, dark visor with glowing eyes, glowing ear rings, two "
                  "floating hands, red Santa hat) dives in from the left like a magic sprite, trailing fairy-dust "
                  "sparkles, and flies one rising turn of a spiral round an empty spot, throwing streams of light "
                  "from its hand into it. A fir tree of cold blue light grows wherever it passes, tree-shaped at "
                  "every moment: a trunk rising with the buddy, whorls of branches made of neurons that reach out, "
                  "fork into twigs like dendrites and droop like a real fir, soft needle points, data pulses running "
                  "from the root to the tips, faint links joining the tips into a network, the tips lighting up like "
                  "bulbs (a few bigger ornaments in ice white and soft violet). At the top there is NO star: the "
                  "buddy stops beside the top, happy, then a thin beam keeps climbing from the top, faster and "
                  "faster, out of the frame, and the buddy looks up after it with wide golden eyes ('a power with no "
                  "end'). The camera starts low, cranes up with the buddy and orbits a little, ending level with it. "
                  "Hand-made bloom (the buddy's body kept out of it so it stays crisp), ACES tone mapping, slight "
                  "lens fringing, vignette and fine grain. Cold blue and cyan; the only warm colours are the hat "
                  "and the buddy's eyes at the end. Everything is computed from time t. No text.",
        "source": "generate",
        "qa": ["A blue neural network grows into a Christmas tree shape", "The top of the tree is an empty gap with no star",
               "Smooth motion over the whole clip, no text"],
    },
    {
        "id": "star-card", "name": "The last star", "type": "html", "aspect": "16:9",
        "prompt": "Three.js or canvas animation, about 7.4 seconds, 1920x1080: complete darkness with a single small golden star "
                  "in the centre, softly glowing with a gentle bloom and a slow, subtle twinkle; a few very faint "
                  "distant stars around it. Over the last 2 seconds the star slowly fades to black. Leave the lower "
                  "third of the frame dark and empty for a line of text on top. Computed from time t only. No text.",
        "source": "generate",
        "qa": ["One golden star centred in darkness", "Fades to black at the end", "Lower third stays dark and empty"],
    },
    {
        "id": "ai-chat", "name": "AI chat with buddy", "type": "html", "aspect": "16:9",
        "prompt": "three.js + canvas animation, 1920x1080. With intro 'boot' an unbranded computer starts first: "
                  "black screen, a generic power symbol with a progress bar, then a desktop with falling snow, a menu "
                  "bar clock at Dec 24, 11:58 PM and a dock of simple app icons; the cursor clicks the AI app (the "
                  "buddy's face in a Santa hat) and its window zooms out of the dock icon. Then: a clean, unbranded AI chat window (dark glass panel with "
                  "rounded corners and a soft blue glow, an 'Ask anything' input pill with a round send button) and, "
                  "floating to its left, a cute original 3D AI buddy: a glossy white round robot with a dark visor "
                  "face, big glowing cyan eyes, pink cheeks, glowing ear rings, two floating hands and a floppy Santa "
                  "hat. The buddy waves hello, watches the question type itself into the input (a click-rhythm that "
                  "the keyboard sound file matches), hops when it is sent, rests a hand on its chin while a "
                  "shimmering 'Thinking' label shows, then nods with happy ^ ^ eyes as the answer streams in word by "
                  "word. With an empty answer it keeps thinking and, in the last second, looks up in wonder with "
                  "golden eyes. bg 'dark' is a full-frame dark blue card with soft Christmas bokeh; bg 'none' is a "
                  "transparent overlay. Inter font embedded; no real AI product names or logos. Computed from time "
                  "t and the params only.",
        "source": "generate",
        "params": AI_CHAT_PARAMS,
        "qa": ["The buddy waves, watches the typing, thinks with a hand on its chin and nods as it answers",
               "All text is sharp and readable on a phone", "No real AI product names or logos"],
    },
    {
        "id": "keys", "name": "Cold open sound (start-up, click, soft typing)", "type": "audio",
        "prompt": "Quiet, soft sound for the cold open, in sync with the ai-chat clip's boot intro: a power button, a "
                  "warm start-up swell, a mouse click on the AI app, a soft app-open whoosh, a little 'bloop' when "
                  "the buddy appears, then soft laptop-style typing (one tap per letter), Enter, a 'sent' blip and a "
                  "quiet chime when the answer starts. 9.8 s, made by make_cold_open_sfx.py (audio/c00-cold-open.wav).",
        "source": "upload",
        "qa": ["Each tap lands on a typed letter", "Soft and quiet, never harsh"],
    },
    {
        "id": "song", "name": "Song · Word Made Flesh", "type": "audio",
        "prompt": "The final mix of the song \"Word Made Flesh\" made in Google Flow Music (about 3 minutes).",
        "source": "upload",
        "qa": ["It is the chosen final version of the song", "Plays from the intro to the last piano note"],
    },
]

NAMES = {a["id"]: a["name"] for a in ASSETS}
NAMES["plaza@star-lit"] = "Christmas plaza · Star lit"

ROLE_TEXT = {
    "identity": "reference sheet only, not a frame: keep this identity (face, hair, clothes); do not copy the sheet's layout",
    "look": "reference only, not a frame: overall look, light and palette; do not copy its framing",
    "detail": "reference only, not a frame: materials, colours and objects only",
    "start-frame": "START FRAME: the clip opens on exactly this image",
    "end-frame": "END FRAME: the clip ends on exactly this image",
}
DEFAULT_ROLE = {"character": "identity", "prop": "detail", "location": "look", "style": "look"}


def asset_type(ref_id):
    base = ref_id.split("@")[0]
    return next(a["type"] for a in ASSETS if a["id"] == base)


def norm(refs):
    out = []
    for r in refs:
        if isinstance(r, str):
            out.append({"asset": r, "role": DEFAULT_ROLE[asset_type(r)]})
        else:
            out.append(r)
    return out


def ref_block(refs, keyframe_title=None, framing=None):
    lines = ["References:"]
    n = 1
    if keyframe_title:
        lines.append(f"Image 1 (Keyframe · {keyframe_title}): {ROLE_TEXT['start-frame']}.")
        n = 2
    for r in refs:
        note = f"; {r['note']}" if r.get("note") else ""
        lines.append(f"Image {n} ({NAMES[r['asset']]}): {ROLE_TEXT[r['role']]}{note}.")
        n += 1
    if n == 1:
        lines.append("None: this clip is generated from the prompt alone.")
    if framing:
        lines.append(f"Framing: {framing}.")
    return "\n".join(lines)


def gen_len(d):
    for g in (4, 6, 8):
        if d <= g:
            return None if d == g else g
    return None


SHOTS = []
CLIPS = []


def ai_shot(sid, title, desc, dur, action, camera, qa, refs=(), keyframe=None, framing=None, **extra):
    dur = DUR[sid]
    refs = norm(refs)
    clip = {
        "id": f"{sid}-clip", "name": f"Clip · {title}", "type": "video",
        "prompt": ref_block(refs, title if keyframe else None, framing or camera) + "\n\n" + action + TAIL,
        "source": "generate", "references": refs, "camera": camera, "qa": qa,
    }
    g = gen_len(dur)
    if g:
        clip["genDurationSec"] = g
    if keyframe:
        k_refs = norm(keyframe["refs"])
        clip["keyframe"] = {
            "prompt": ref_block(k_refs) + "\n\n" + keyframe["prompt"] + " Cinematic 35mm film still, soft film grain, no text.",
            "references": k_refs, "qa": keyframe["qa"],
        }
    CLIPS.append(clip)
    shot = {"id": sid, "title": title, "description": desc, "durationSec": dur, "clip": clip["id"]}
    shot.update(extra)
    SHOTS.append(shot)


def fade_text(lid, text, start, end, style, y, anim_in="blur-in"):
    return {"id": lid, "type": "text", "text": text, "startSec": start, "endSec": end,
            "position": {"x": 0.5, "y": y}, "textStyle": style,
            "anim": {"in": anim_in, "out": "fade", "durationSec": 0.8}}


# ---------------------------------------------------------------- Intro (0:00-0:14.8, instrumental)
ai_shot("s00", "The race", "Intro: the song starts. Aerial over the Christmas city racing to build a superintelligence, the answer the AI just gave in the cold open.", 0,
        "Aerial night shot gliding slowly over a vast modern megacity on a snowy Christmas night: glass skyscrapers "
        "wrapped in strings of warm Christmas lights, thin rivers of glowing blue data light flowing between the "
        "towers, a huge data centre glowing cold blue at the edge of the city, snow falling past the camera. Cold blue "
        "and teal with red and gold Christmas lights.",
        "Slow aerial glide forward",
        ["Christmas lights on the towers and blue data streams between them", "Snow falls past the camera",
         "No readable signs, logos or text"],
        refs=["city"])

ai_shot("s01", "Nebula", "Intro: back through time and space. Hook line, part 2.", 6,
        "A slow, steady forward push through a vast nebula of deep blue and violet gas filled with countless distant "
        "stars, the camera drifting gently deeper into space. Awe-filled and quiet, deep blue palette.",
        "Slow forward push through space",
        ["Deep blue and violet nebula with many stars", "Smooth, slow forward motion with no jumps",
         "No planets with logos, spacecraft or text"],
        layers=[fade_text("s01-hook", "2,000 years ago, the greatest Mind\nchose to become small.", 0.2, 4.9, "mv-line", 0.5)])

ai_shot("s02", "The star appears", "Intro: one star brightens into gold.", 4,
        "In a dark starfield, one distant star slowly brightens into a brilliant warm golden point of light with soft "
        "rays while the camera keeps drifting toward it. Deep blue space with a single gold highlight.",
        "Slow drift toward the star",
        ["One star clearly brightens into warm gold", "Deep blue space around it", "No text"],
        refs=[{"asset": "style", "role": "look"}])

# ---------------------------------------------------------------- Verse 1 (0:14.8-0:41.2)
ai_shot("s03", "First light", "Verse 1: 'Before the stars had names / Before the dark was taught to shine'. Song title appears.", 6,
        "Total darkness, then a thin line of golden light slowly spreads across the horizon, revealing the curve of "
        "an ocean planet at the first dawn of creation. Majestic and slow, warm gold against deep blue.",
        "Extreme wide shot from space, very slow drift",
        ["A line of golden light spreads across the planet's horizon", "Slow and majestic, no cuts", "No text"],
        layers=[fade_text("s03-title", "WORD MADE FLESH", 1.2, 5.6, "mv-title", 0.78)])

ai_shot("s03b", "The Word", "Verse 1: 'There was a Word with God / And every thought was His design'.", 0,
        "In the darkness of deep space, threads of warm golden light swirl together and gently shape themselves into "
        "a vast spiral galaxy, as if drawn by an unseen hand; countless new stars spark into being along its arms. "
        "Majestic and slow, gold against deep blue.",
        "Slow orbit around the forming galaxy",
        ["Golden light forms a spiral galaxy", "New stars appear along its arms", "No planets with logos, no text"],
        refs=[{"asset": "style", "role": "look"}])

ai_shot("s04", "The oceans", "Verse 1: 'The voice that spoke the ocean'.", 6,
        "Huge ocean waves roll in slow motion under the first light of sunrise, sea spray glowing gold. Powerful yet "
        "peaceful, teal and gold palette.",
        "Low angle just above the water, moving slowly forward",
        ["Slow-motion waves with golden spray", "Camera just above the water", "No boats, people or text"])

ai_shot("s05", "Sunrise over Judea", "Verse 1: 'told the morning where to rise'.", 6,
        "Time-lapse of the sun rising over rolling desert hills of ancient Judea, long shadows racing across the land, "
        "a few olive trees in the foreground. Warm golden light.",
        "Static wide shot",
        ["Sun rises over desert hills with olive trees", "Shadows move across the land", "No modern buildings or text"])

ai_shot("s06", "Bethlehem at night", "Verse 1: 'Fell quiet in a manger': night over Bethlehem.", 6,
        "Aerial night shot slowly descending toward the small ancient stone village of Bethlehem on a dark hillside, "
        "tiny oil lamps glowing in a few windows, the stone stable glowing at the edge of the village, one brilliant "
        "golden star shining in the deep blue sky above. Quiet and peaceful, no snow.",
        "Slow descending aerial shot",
        ["Ancient village under one bright golden star", "The camera descends slowly", "No modern objects, no snow"],
        refs=["bethlehem", "style"])

ai_shot("s07", "The manger", "Verse 1: 'With tears in newborn eyes': the manger is revealed.", 6,
        "Inside the rough-stone stable at night: close-up of a single clay oil lamp flame flickering, then the camera "
        "slowly pans right to reveal the hand-hewn wooden manger filled with golden straw. Warm amber light against "
        "deep blue shadows, shallow depth of field.",
        "Close-up on the lamp, slow pan right to the manger",
        ["Oil lamp flame in focus first", "The manger matches the prop sheet", "No people"],
        refs=["stable", "manger"])

# ---------------------------------------------------------------- Chorus 1 (0:40-1:08)
ai_shot("s08", "The tiny hand", "Chorus 1: 'The hands that hung the stars'.", 7,
        "The newborn's tiny hand slowly opens and closes, resting on plain off-white linen swaddling cloths in the "
        "straw-filled wooden manger, soft golden oil-lamp light. Tender and reverent, shallow depth of field.",
        "Extreme close-up, very slow push-in",
        ["Tiny hand with five fingers, natural movement", "Linen swaddling and straw visible", "Warm golden light"],
        refs=["baby", "manger"],
        keyframe={"prompt": "Extreme close-up of a newborn's tiny open hand resting on plain off-white linen swaddling "
                            "cloths in a straw-filled hand-hewn wooden manger, soft golden oil-lamp light from the "
                            "left, deep shadows, shallow depth of field.",
                  "refs": ["baby", "manger"],
                  "qa": ["The hand has five natural fingers", "Linen and straw in soft focus"]})

ai_shot("s09", "Mother and child", "Chorus 1: 'Word made flesh / Heaven in a breath'.", 7,
        "Mary, a young woman in a faded-blue head covering and an undyed cream robe, gently lifts the swaddled "
        "newborn close to her face. She is seen in silhouette, with warm candlelight behind her creating a golden rim "
        "light. Peaceful and intimate.",
        "Medium shot, slow orbit to the right",
        ["Mary matches her sheet (blue head covering, cream robe)", "Silhouette with a golden rim light",
         "The baby is swaddled in plain linen"],
        refs=["mary", "baby", "stable"],
        keyframe={"prompt": "Mary, a young Middle Eastern woman in a faded-blue head covering and an undyed cream wool "
                            "robe, holds her swaddled newborn close to her face inside a stone stable, seen in near "
                            "silhouette against the warm glow of an oil lamp behind her, golden rim light on her "
                            "profile, deep blue shadows.",
                  "refs": ["mary", "baby", "stable"],
                  "qa": ["Her head covering and robe match the sheet", "Near silhouette with golden rim light"]})

ai_shot("s10", "Hand to her face", "Chorus 1: 'Now reach for Mary's face'.", 6,
        "In soft focus, the newborn's tiny hand reaches up and gently touches his young mother's cheek in warm "
        "candlelight; her face is softly lit in profile, her faded-blue head covering catching the light. Tender. "
        "The picture fills the whole 16:9 frame edge to edge: no black border, no rounded corners, no letterbox.",
        "Close-up, very slow movement",
        ["The baby's hand touches her cheek", "Mary matches her sheet", "Hands look natural",
         "Fills the whole frame, no black border or rounded corners"],
        refs=["mary", "baby"])

ai_shot("s11", "The quiet stable", "Chorus 1: 'Oh, light from light / You came so quietly'.", 8,
        "Exterior of the small stone stable at the edge of ancient Bethlehem at night, warm golden light spilling "
        "softly from its doorway onto the ground, one brilliant star high in the deep blue sky above. The camera "
        "slowly pulls back and rises, showing how small and quiet the stable is. No snow.",
        "Slow pull-back and rise",
        ["Stable glowing under the star", "Camera pulls back and rises smoothly", "No modern objects, no snow"],
        refs=["bethlehem", "style"])

ai_shot("s11b", "Starlight on the child", "Chorus 1: 'The greatest mind that's ever been / Became a child for me'.", 0,
        "Inside the rough-stone stable at night, a single soft beam of golden starlight falls through a gap in the "
        "roof onto the swaddled newborn sleeping in the straw-filled hand-hewn wooden manger; dust glitters in the "
        "beam, and the donkey and ox rest in the shadows. Reverent and still.",
        "Slow tilt down following the beam to the manger",
        ["A beam of starlight falls onto the sleeping baby", "The manger matches the prop sheet",
         "No people other than the baby"],
        refs=["baby", "manger", "stable"])

# ---------------------------------------------------------------- Verse 2 (1:08-1:36)
ai_shot("s12", "Towers of light", "Verse 2: 'We build our towers higher'.", 5,
        "Aerial shot rising alongside glass skyscrapers of a vast modern megacity on a snowy Christmas night, the "
        "towers wrapped in strings of warm Christmas lights, snow drifting past the camera, construction cranes "
        "building the tallest tower even higher. Cold blue and teal sparkling with red and gold lights, epic scale.",
        "Aerial crane shot rising",
        ["Skyscrapers with Christmas lights and cranes", "Snow falling past the camera", "No readable signs or logos"],
        refs=["city"])

ai_shot("s13", "The machines", "Verse 2: 'we teach machines to think and speak'.", 4.5,
        "An endless data-centre corridor, rows of server racks with blinking blue and white lights stretching into "
        "the distance, cool haze in the air. In the foreground a small Christmas tree with red and gold fairy lights "
        "blinks quietly beside the racks. Cold blue with one warm Christmas glow, symmetrical composition.",
        "Slow dolly forward down the corridor",
        ["Server racks with blue lights", "A small Christmas tree with red and gold lights in the foreground",
         "No readable labels or logos"])

SHOTS.append({"id": "s14", "title": "The tree of light", "durationSec": 0, "render": "html", "clip": "neural-tree",
              "description": "Verse 2: 'we chase a power with no end'. Three.js: the AI buddy flies a spiral like a "
                             "magic sprite and a fir tree of cold blue neurons grows behind it; at the top there is "
                             "no star, a beam keeps climbing and the buddy looks up after it (the star comes in s30)."})

ai_shot("s15", "One looks up", "Verse 2: 'and call the humble weak'.", 4.5,
        "On a crowded city shopping street on a snowy Christmas night, shoppers carrying gift bags hurry past glowing "
        "shop windows and Christmas lights, all looking down at their phones. The seeker, a young East Asian adult in "
        "a charcoal wool coat and a bright red scarf, stops and slowly looks up toward the sky as snow falls on their "
        "face.",
        "Medium shot, slow push-in, shallow depth of field",
        ["The seeker wears the charcoal coat and red scarf", "Everyone else looks at their phones",
         "Snow and Christmas lights, no readable signs"],
        refs=["seeker", "city"])

ai_shot("s16", "Cradle, not throne", "Verse 2: 'But You who held all knowledge / Chose a cradle, not a throne'.", 4.5,
        "The camera moves slowly forward as a grand empty golden throne in a vast dark hall fades and transforms into "
        "the simple hand-hewn wooden manger filled with straw in a humble stone stable, lit by a single warm oil "
        "lamp. Smooth, dreamlike transformation.",
        "Slow push-in from the throne to the manger",
        ["Opens on the golden throne, ends on the manger", "The transformation is smooth, no hard cut",
         "No people"],
        refs=[{"asset": "manger", "role": "detail"}, {"asset": "stable", "role": "look"}],
        keyframe={"prompt": "A grand, empty golden throne on a raised platform in a vast dark marble hall, lit from "
                            "above by a single cold beam of light, deep blue shadows, symmetrical composition.",
                  "refs": [{"asset": "style", "role": "look"}],
                  "qa": ["An empty golden throne in a dark hall", "Symmetrical, no people"]})

ai_shot("s17", "Bring us home", "Verse 2: 'You didn't rule us all / But came to bring us home'.", 4.5,
        "Seen from behind, the seeker in a charcoal wool coat and bright red scarf walks away from a bright, busy "
        "Christmas plaza into a quiet snowy corner of a city park, toward a small, simple nativity scene of wooden "
        "figures around a manger, glowing with warm golden light.",
        "Wide tracking shot from behind",
        ["The seeker seen from behind, red scarf visible", "A small glowing nativity scene ahead",
         "Snow, no readable signs"],
        refs=["seeker", "city"])

# ---------------------------------------------------------------- Chorus 2 (1:36-2:02)
ai_shot("s18", "Data becomes snow", "Chorus 2: 'Word made flesh': data streams soften into golden snowflakes.", 7,
        "Streams of glowing blue data particles flowing across the night sky above a snowy city slowly soften into "
        "gently falling snowflakes that glow warm gold like starlight. Magical and peaceful, blue turning to gold.",
        "Slow tilt down from the sky",
        ["Blue particles turn into golden snowflakes", "Smooth transition, no hard change", "No text"],
        refs=["city"])

ai_shot("s19", "Light over Bethlehem", "Chorus 2: 'Heaven in a breath': the golden light drifts down to the stable.", 6,
        "Gentle golden specks of light drift down over the flat stone rooftops of ancient Bethlehem at night toward "
        "the small stable glowing with warm light. Deep blue night with gold highlights, no snow.",
        "Slow descending crane shot",
        ["Golden specks drift over the rooftops", "The stable glows below", "No modern objects"],
        refs=["bethlehem"])

ai_shot("s20", "The watchful father", "Chorus 2: 'The hands that hung the stars / Now reach for Mary's face'.", 7,
        "Inside the stone stable, Mary in her faded-blue head covering and cream robe gently rocks the swaddled "
        "newborn in her arms, while Joseph, bearded, in a brown wool cloak, stands quietly in the doorway watching over "
        "them, mostly in silhouette. Warm oil-lamp light, deep shadows, peaceful.",
        "Static wide shot",
        ["Mary and Joseph match their sheets", "Joseph in the doorway, mostly silhouette", "Warm lamp light"],
        refs=["mary", "joseph", "stable"],
        keyframe={"prompt": "Inside a rough-stone stable at night, Mary (young woman, faded-blue head covering, "
                            "undyed cream robe) sits on the straw holding her swaddled newborn beside a wooden manger, "
                            "while Joseph (short dark beard, brown wool cloak) stands in the doorway behind them in near "
                            "silhouette; warm oil-lamp light, deep blue shadows, wide shot.",
                  "refs": ["mary", "joseph", "stable"],
                  "qa": ["Both characters match their sheets", "Wide shot with the manger visible"]})

ai_shot("s21", "Light from Light", "Chorus 2: 'Oh, light from light / You came so quietly'.", 6,
        "Macro close-up in slow motion of the small flame of an ancient first-century Judean clay oil lamp: a round, "
        "closed terracotta lamp with a small filling hole on top and a short spout at the front where the flame burns "
        "(not an open bowl). The flame stays a natural size while its warm glow slowly grows brighter and brighter "
        "and spreads across the frame, with the blurred wooden manger and golden straw softly visible behind it. "
        "Photorealistic, warm gold light, reverent. The picture fills the whole 16:9 frame edge to edge, no border.",
        "Static macro shot, shallow depth of field",
        ["The glow grows brighter, the flame stays a natural size", "A closed clay lamp with a spout, not an open bowl",
         "The manger is blurred behind it", "No people"],
        refs=["stable", "manger"],
        effects=[{"preset": "glow", "params": {"strength": 0.35}}])

ai_shot("s21b", "At the nativity", "Chorus 2: 'The greatest mind that's ever been / Became a child for me'.", 0,
        "In a quiet snowy corner of a city park on Christmas night, the seeker, a young East Asian adult in a charcoal "
        "wool coat and a bright red scarf, kneels in the snow before a small, simple wooden nativity scene glowing with "
        "warm golden light and looks at the carved baby in the manger, while the blurred lights of the busy city glow "
        "behind.",
        "Slow push-in from behind the seeker's shoulder",
        ["The seeker wears the charcoal coat and red scarf", "A small glowing wooden nativity scene",
         "Snow and blurred city lights, no readable signs"],
        refs=["seeker", "city"])

# ---------------------------------------------------------------- Bridge (2:02-2:22)
ai_shot("s22", "Shepherds look up", "Bridge: 'Emmanuel, Emmanuel'.", 6,
        "The two shepherds (an older man with a long grey beard, brown cloak and staff, and a teenage boy in a "
        "sheepskin vest) sit with their sheep around a small campfire on a dark hillside, and slowly look up in awe "
        "as a soft column of white-gold light breaks through the clouds above them.",
        "Low angle, slow push-in",
        ["Both shepherds match their sheet", "A column of light breaks through the clouds", "Sheep and a campfire"],
        refs=["shepherds", "style"])

SHOTS.append({
    "id": "s23", "title": "Who could have predicted", "render": "html", "clip": "ai-chat",
    "description": "Bridge: 'Who could have predicted'. The opening's AI chat window returns: the question is typed "
                   "and sent, and this time the AI can only keep thinking.",
    "durationSec": 0,
    "params": {"prompt": "Who could have predicted…?", "answer": "", "bg": "dark", "intro": "none",
               "typeStart": 0.2, "typeEnd": 1.5},
    "qa": ["The question types itself and is sent", "The AI keeps thinking with no answer", "Text fully readable"],
})

ai_shot("s23b", "A King on a bed of hay", "Bridge: 'A King on a bed of hay'.", 0,
        "Macro shot gliding slowly along golden hay in a hand-hewn wooden manger until it reaches the edge of plain "
        "linen swaddling cloths and the newborn's tiny sleeping face in soft focus; warm oil-lamp light, deep shadows.",
        "Slow macro slide along the hay",
        ["Golden hay in the wooden manger", "Ends on the sleeping baby in soft focus", "Warm lamp light, no text"],
        refs=["baby", "manger"])

ai_shot("s24", "Screen to starlight", "Bridge: 'The answer to every question': the screen dissolves into the star.", 5,
        "A dark glowing screen slowly dissolves into thousands of tiny golden particles that drift upward and gather "
        "into a single brilliant star above the quiet ancient village of Bethlehem at night. Magical, blue to gold.",
        "Slow tilt up",
        ["Particles gather into one star", "The village is visible below", "No readable text on the screen"],
        refs=["bethlehem"])

ai_shot("s24b", "Where the cattle lay", "Bridge: 'Was crying where the cattle lay'.", 0,
        "Inside the rough-stone stable at night, a donkey and an ox resting on the straw slowly turn their heads toward "
        "the glowing hand-hewn wooden manger, their breath misting in the warm oil-lamp light; deep blue shadows.",
        "Static low shot at the animals' eye level",
        ["A donkey and an ox turn toward the manger", "Warm lamp light, deep blue shadows", "No people, no text"],
        refs=["stable", "manger"])

ai_shot("s25", "Emmanuel", "Bridge: 'God with us / With us'.", 5,
        "The swaddled newborn sleeps peacefully in the straw-filled hand-hewn wooden manger, and the warm light around "
        "him gradually grows brighter and more golden. Reverent, shallow depth of field.",
        "Slow push-in",
        ["The baby matches his sheet", "The light grows warmer and brighter", "Calm, no other people"],
        refs=["baby", "manger", "stable"])

# ---------------------------------------------------------------- Final chorus (2:22-2:50)
ai_shot("s26", "Choir of light", "Final chorus: 'Word made flesh / Heaven in a breath': the angelic choir fills the sky.", 6,
        "The night sky above ancient Bethlehem fills with countless radiant figures made of white-gold light, "
        "arranged in vast rising tiers like a cathedral in the clouds. Epic and glorious, gold and deep blue.",
        "Slow tilt up revealing the scale",
        ["Many radiant figures in tiers", "The village is small below", "Glorious, not frightening"],
        refs=["bethlehem", "style"],
        effects=[{"preset": "glow", "params": {"strength": 0.4}}])

ai_shot("s27", "Shepherds kneel", "Final chorus: 'The hands that hung the stars'.", 5,
        "The two shepherds (grey-bearded man with a staff, teenage boy in a sheepskin vest) kneel at the doorway of "
        "the small stone stable, warm golden light from inside falling across their amazed faces and rough cloaks.",
        "Low angle, slow push-in",
        ["Both shepherds match their sheet", "Warm light from the doorway on their faces", "Kneeling, reverent"],
        refs=["shepherds", "bethlehem"])

ai_shot("s28", "Lifted into the light", "Final chorus: 'Now reach for Mary's face'.", 5,
        "In silhouette, Mary (faded-blue head covering, cream robe) gently raises her swaddled newborn toward a beam "
        "of golden light shining down through the stable roof, dust and light rays all around. Majestic yet tender.",
        "Slow orbit around her",
        ["Mary in silhouette raising the baby", "A golden beam with dust in the air", "Hands and baby look natural"],
        refs=["mary", "baby", "stable"],
        keyframe={"prompt": "Mary, in a faded-blue head covering and undyed cream robe, stands in near silhouette inside "
                            "a stone stable and raises her swaddled newborn toward a beam of golden light shining down "
                            "through a gap in the roof, dust glittering in the light, deep shadows around.",
                  "refs": ["mary", "baby", "stable"],
                  "qa": ["Near silhouette with the golden beam", "Her head covering matches the sheet"]})

ai_shot("s29", "From the manger to the stars", "Final chorus: 'Oh, light from light / You came so quietly'.", 7,
        "An epic continuous pull-back: starting just above the glowing stable, the camera rises over the rooftops of "
        "ancient Bethlehem, above the clouds, and up to the curve of the Earth at night, with one brilliant golden star "
        "shining over the tiny point of light below. Breathtaking, deep blue and gold.",
        "Continuous crane pull-back from the stable to orbit",
        ["One smooth pull-back with no cuts", "Ends on the curve of the Earth under the star",
         "The stable's light stays visible as a point"],
        refs=["bethlehem"])

ai_shot("s30", "The star on the tree", "Final chorus: 'The greatest mind that's ever been / Became a child for me'. The empty top from s14 is filled.", 5,
        "Snow falls in the Christmas plaza; carol singers holding candles and shoppers with gift bags slowly stop, "
        "lower their phones and look up as the star on top of the giant Christmas tree blazes into brilliant golden "
        "light, warm light touching their faces. Hopeful.",
        "Static low-angle wide shot; the start and end frames share this framing",
        ["Opens with the star unlit, ends with it blazing gold", "People lower their phones and look up",
         "Same plaza and tree throughout"],
        refs=[{"asset": "plaza", "role": "start-frame"}, {"asset": "plaza@star-lit", "role": "end-frame"}])

# ---------------------------------------------------------------- Outro (2:50-3:00)
ai_shot("s31", "Holding on", "Outro: 'Glory to the Lord / Before the first word'.", 5,
        "The newborn's tiny hand grips his mother's finger in warm candlelight, as the light slowly fades to darkness.",
        "Extreme close-up, static",
        ["The baby's hand grips one finger naturally", "The light fades smoothly to dark", "Five fingers each"],
        refs=["baby", "mary"],
        keyframe={"prompt": "Extreme close-up of a newborn's tiny hand, wrapped partly in plain linen, gripping a young "
                            "woman's finger, warm candlelight from the side, deep dark background, shallow depth of "
                            "field.",
                  "refs": ["baby", "mary"],
                  "qa": ["Natural hands with the right number of fingers", "Warm candlelight, dark background"]})

SHOTS.append({
    "id": "s32", "title": "Before the first word", "render": "html", "clip": "star-card",
    "description": "Outro: 'There was You.' A single star in darkness with John 1:14; the song rings out to the end.",
    "layers": [
        fade_text("s32-verse", "The Word became flesh and dwelt among us.", 0.6, 6.4, "mv-line", 0.74),
        fade_text("s32-ref", "JOHN 1:14", 1.2, 6.4, "mv-ref", 0.82, "fade"),
    ],
    "effects": [{"preset": "fade-out", "params": {"length": 0.25}}],
    "qa": ["Verse and reference fully readable", "Fades to black at the very end"],
})

# ---------------------------------------------------------------- playback order and lengths from the song
for _shot in SHOTS:
    _shot["durationSec"] = DUR[_shot["id"]]
assert sorted(sh["id"] for sh in SHOTS) == sorted(ORDER), "every shot needs a place in CUTS"
SHOTS.sort(key=lambda sh: ORDER.index(sh["id"]))

COLD_OPEN = 9.8
SHOTS.insert(0, {
    "id": "c00", "title": "Cold open: the question", "render": "html", "clip": "ai-chat",
    "description": "Before the song: a computer is switched on, the desktop appears and the AI app is opened; the "
                   "AI buddy pops out beside its chat window. 'Has there ever been a mind greater than ours?' is typed "
                   "to soft keyboard taps; the AI thinks, then answers 'Not yet. We're racing to build a "
                   "superintelligence.' The song starts on the cut to s00.",
    "durationSec": COLD_OPEN,
    "params": {"prompt": "Has there ever been a mind greater than ours?",
               "answer": "Not yet. We're racing to build a superintelligence.", "bg": "dark", "intro": "boot",
               "typeStart": 3.7, "typeEnd": 6.0, "answerStart": 7.3, "answerEnd": 8.6},
    "effects": [{"preset": "fade-in", "params": {"length": 0.05}}],
    "qa": ["Power on, desktop, click on the AI app, then the chat", "The answer is fully readable before the cut",
           "The buddy looks cute and alive, not stiff"],
})

# ---------------------------------------------------------------- connections and audio
TRANS = {
    ("c00", "s00"): ("blur-dissolve", 0.8), ("s00", "s01"): ("crossfade", 1.0), ("s02", "s03"): ("dip-white", 0.8), ("s17", "s18"): ("crossfade", 0.8),
    ("s21b", "s23"): ("crossfade", 0.6), ("s23", "s23b"): ("crossfade", 0.6), ("s25", "s26"): ("dip-white", 0.6),
    ("s29", "s30"): ("crossfade", 0.8), ("s31", "s32"): ("crossfade", 1.0),
}
connections = [{"from": a, "to": b, "kind": "cut", "transition": {"preset": p, "params": {"durationSec": d}}}
               for (a, b), (p, d) in TRANS.items()]

# The song MP3 already peaks at +0.1 dBFS (about -14.5 LUFS): 0.9 (-0.9 dB) leaves headroom so YouTube's re-encode does not clip.
audio = [{"id": "song", "asset": "song", "kind": "music", "from": "s00", "to": "s32", "volume": 0.9,
          "fadeInSec": 0, "fadeOutSec": 1, "link": False},
         {"id": "keys", "asset": "keys", "kind": "sfx", "from": "c00", "atSec": 0, "volume": 1}]

shadow = {"color": "#000000", "blur": 0.35, "x": 0, "y": 0.04}
doc = {
    "format": "dionysus.storyboard/1",
    "schemaVersion": "3.1",
    "meta": {
        "title": "Word Made Flesh",
        "logline": "The greatest Mind in the universe chose to become a small, vulnerable baby: a Christmas music "
                   "video that contrasts a modern city racing to build superintelligence with a quiet stable in "
                   "Bethlehem.",
        "synopsis": "Timed to the final song (" + str(END) + " s, " + str(timing["tempoBpm"]) + " BPM) and its "
                    "hand-checked lyric subtitles: instrumental intro 0.00s, "
                    + ", ".join(f"{name} {LYRICS[n][0]:.2f}s" for name, n in SECTION_LINES)
                    + ". Each shot after the intro starts when its lyric line is first sung. A "
                    + str(COLD_OPEN) + " s cold open (c00: a computer starts, the AI app opens and the question is typed) plays before the song.",
        "style": STYLE,
        "language": "en",
        "aspect": "16:9",
        "textStyles": {
            "mv-title": {"font": "serif", "size": 0.085, "color": "#f3d9a4", "align": "center", "letterSpacing": 0.35,
                         "shadow": shadow},
            "mv-line": {"font": "serif", "size": 0.05, "color": "#f5f1e8", "align": "center", "italic": True,
                        "lineHeight": 1.4, "shadow": shadow},
            "mv-ref": {"font": "serif", "size": 0.032, "color": "#d9c38f", "align": "center", "letterSpacing": 0.3,
                       "shadow": shadow},
        },
    },
    "assets": ASSETS + CLIPS,
    "shots": SHOTS,
    "connections": connections,
    "audio": audio,
}

with open(OUT, "w", encoding="utf-8") as f:
    json.dump(doc, f, ensure_ascii=False, indent=2)
    f.write("\n")
print(f"wrote {OUT}: {len(SHOTS)} shots, {len(CLIPS)} clips, {round(sum(s['durationSec'] for s in SHOTS), 2)} s")
