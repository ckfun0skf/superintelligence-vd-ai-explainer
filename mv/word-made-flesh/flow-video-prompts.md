# Word Made Flesh：MV prompt

整 MV 有兩個方法：

- **方法 A（快）**：直接喺 Google Flow Music 嘅 **Music videos** 整。放首歌入去，寫一段導演 brief，佢會自動跟住首歌生成成條 MV。
- **方法 B（控制多啲）**：用 **Google Flow**（Veo 模型）逐個鏡頭生成，再喺剪片軟件（CapCut、DaVinci Resolve、Premiere 都得）跟住首歌剪埋一齊。

建議先試方法 A。如果出嚟嘅效果唔滿意，或者 MV 唔夠長蓋唔晒成首歌，就用方法 B。

**方法 B 用 Dionysus 管理（建議）**：`word-made-flesh.storyboard.json` 就係方法 B 成套鏡頭嘅 Dionysus 分鏡，**已經對好首歌嘅實際時間**（3:06，71.8 BPM）。前奏冇歌詞，鏡頭跟拍子剪；之後每個鏡頭都喺佢嗰句歌詞開始唱嗰刻轉，時間來自人手校對過嘅 `lyrics.srt`。佢係最新版本：比下面嘅鏡頭表多咗 6 個鏡頭，有幾個鏡頭嘅次序亦都調咗。

- 第一次用：喺 Dionysus 揀 **Storyboard → Import JSON**。佢會按次序列出要生成嘅參考圖、關鍵幀同鏡頭，每個 prompt 都可以直接 copy。
- 已經 import 過：再 import 一次，揀 **Apply changes**。所有 id 都冇改，所以已經上載嘅版本、揀咗嘅版本同剪裁都會保留。**唔好撳 Replace instead…**，佢會清走晒。
- 有 4 個鏡頭唔使用 Flow credit，用 `clips/` 入面嘅 HTML clip，喺 Dionysus 上載做嗰個 asset 嘅新版本就得：
  - `neural-tree.html`：s14，用 three.js 做嘅神經網絡聖誕樹。
  - `star-card.html`：s32，最後嗰粒星。
  - `ai-chat.html`：AI 對話框，加一隻原創 3D AI 公仔（白色圓形機械人，戴聖誕帽）。用兩次：
    - c00 cold open，喺首歌開始之前，配 `audio/c00-cold-open.wav`。先開機（電源掣、開機畫面、桌面），再撳 dock 入面嘅 AI app，個對話框打開，公仔先至彈出嚟。之後輕輕打字問 *Has there ever been a mind greater than ours?*，AI 答 *Not yet. We're racing to build a superintelligence.*，然後轉去 s00 先開始播歌。
    - s23 橋段，問 *Who could have predicted…?*，AI 答唔到，最後抬頭望。
    - 問題、答案同時間都係 params，可以喺 Dionysus 直接改。改咗 c00 嘅問題或者時間，要用 `make_cold_open_sfx.py` 重新整聲，等啲聲對返啲字。
- 首歌每段嘅開始時間同拍子記錄喺 `song-timing.json`。想改分鏡就改 `build_storyboard.py`，再行 `python3 build_storyboard.py song-timing.json lyrics.srt word-made-flesh.storyboard.json` 重新生成。

---

## 方法 A：Flow Music 直接整 MV

**步驟（電腦版）：**
1. 左邊揀 **Music videos**，然後揀 **New music video**。
2. 將下面段 prompt 貼落 prompt box。
3. 揀 **Add → Audio**，加你首歌。
4. 如果可以加圖，就加第 0 節整嘅參考圖：Mary、馬槽、聖誕節嘅現代城市同色調風格圖。
5. 揀 **Make the video**。
6. 生成完之後，可以直接同 agent 傾偈，叫佢改某一段。

**prompt：**
```
Create a cinematic, reverent Christmas music video for this song, "Word Made Flesh", in 16:9 landscape.

Concept: the greatest Mind in the universe chose to become a small, vulnerable baby. Contrast two worlds: a modern city at Christmas time (snow falling between glass skyscrapers wrapped in Christmas lights, a giant Christmas tree in the plaza, busy shoppers with gift bags, server rooms and glowing data that keep building bigger and more powerful), and the warm golden candlelight of a humble stone stable in ancient Bethlehem.

Story, following the song:
- Intro: a slow journey through a deep blue nebula until one star brightens into gold.
- Verse 1: creation imagery (first light over an ocean planet, waves, sunrise over the hills of Judea), then night over the small village of Bethlehem under the star, and an oil lamp revealing a wooden manger.
- Chorus 1: a newborn's tiny hand, a young mother holding him in candlelit silhouette, the stable glowing quietly under the star.
- Verse 2: the modern city at Christmas: snow falling between skyscrapers wrapped in strings of Christmas lights while cranes build them even higher; endless server corridors with a small Christmas tree blinking beside the racks; a glowing neural network of light that grows into the shape of a giant Christmas tree with an empty, dark space at the top where the star should be; crowds of Christmas shoppers with gift bags staring at their phones while one person stops and looks up at the sky, then walks away from the bright plaza to a small, simple nativity scene glowing in a quiet snowy corner.
- Chorus 2: blue data streams in the sky above the city turn into softly falling snowflakes that glow gold like starlight and drift down over Bethlehem; the mother rocks the baby while Joseph watches from the doorway.
- Bridge: shepherds on a dark hillside look up as light breaks through the clouds; a glowing screen dissolves into starlight; a slow push-in on the sleeping baby as the light grows.
- Final chorus: the sky fills with radiant angelic figures of light; shepherds kneel at the stable door; an epic camera pull-back from the stable up to the curve of the Earth with the star shining; in the snowy city plaza, carol singers holding candles and shoppers with gift bags stop beneath the giant Christmas tree and look up as the star at its top blazes with the same golden light as the star over Bethlehem.
- Outro: the baby's hand grips his mother's finger, and the light fades to a single star in darkness.

Style: cinematic 35mm film look, shallow depth of field, soft film grain, slow and graceful camera moves, cuts that land on the beat. The modern city is cold blue and teal, warmed by red and gold Christmas lights and gently falling snow; the stable is warm candle-gold and amber. Reverent, tender and full of wonder, building to a glorious climax in the final chorus.

Rules: no on-screen text or lyrics, no lip-syncing, no one speaking to camera. Keep faces mostly in silhouette, backlit or seen from behind; focus on hands, light and wide shots. Keep Mary, the baby and the stable consistent with the reference images.
```

**生成完之後可以咁同 agent 講：**
```
Make the final chorus more epic: brighter golden light and faster cuts on the beat.
```
```
Remove any text or letters that appear on screen.
```
```
Keep Mary's clothes and the stable the same as the reference images in every scene.
```
```
The section around 1:10 to 1:35 should show the modern city and server rooms, not Bethlehem.
```
```
Make every modern city scene feel like Christmas: falling snow, strings of Christmas lights, wreaths on the buildings and a giant Christmas tree in the plaza.
```

**下載之後**，喺剪片軟件加片頭 hook 同片尾經文（文字見方法 B 嘅 S02 同 S32）。

---

## 方法 B：Google Flow 逐個鏡頭整

下面嘅時間係**計劃中**嘅歌曲時間。首歌真正生成出嚟之後，時間一定會有少少唔同，到時再按實際時間調整。

---

## 0. 開始之前：先整「Ingredients」參考圖

Flow 嘅 Ingredients 功能可以放參考圖，令每個鏡頭入面嘅人物、地方保持一致（每個鏡頭最多 3 個主體、地方或物件，另加一個風格）。先喺 Flow 用圖片模型生成以下幾張圖，揀最好嗰張儲起，之後每個相關鏡頭都加返入去。

**I-1 Mary**
```
Portrait of a young Middle Eastern woman in her late teens in first-century Judea, wearing a simple undyed wool robe and a soft faded-blue head covering, gentle and tired but peaceful expression, warm candlelight from the side, dark background, cinematic 35mm film look, shallow depth of field.
```

**I-2 Baby**
```
A newborn baby wrapped snugly in plain linen swaddling cloths, sleeping peacefully on straw in a rough wooden manger, warm golden oil-lamp light, soft shadows, cinematic 35mm film look, shallow depth of field.
```

**I-3 Stable**
```
Interior of a small rough-stone cave stable in ancient Bethlehem at night, a wooden manger filled with straw in the center, two small clay oil lamps, a donkey and an ox resting in the shadows, warm amber light against deep blue darkness, cinematic wide shot, 35mm film look.
```

**I-4 聖誕節嘅現代城市**
```
A vast modern megacity on a snowy Christmas night, glass skyscrapers glowing cold blue and teal and wrapped in strings of warm Christmas lights, a giant decorated Christmas tree with red and gold ornaments in a busy plaza, wreaths and garlands on shop fronts, shoppers carrying gift bags, snow gently falling, construction cranes on the tallest towers, cinematic wide shot, 35mm film look.
```

**I-5 Style**（風格參考：一張冷暖對比嘅圖）
```
A single warm golden light glowing in a vast cold blue night, cinematic color grading with deep teal shadows and candle-gold highlights, soft film grain, reverent and quiet mood.
```

---

## 1. 寫 prompt 嘅規則

- **一個鏡頭只做一件事**：一個主體加一個動作，鏡頭郁法要慢。抒情歌用慢鏡最好睇。
- **次序**：主體 → 動作 → 場景 → 鏡頭角度同郁法 → 光線同色調 → 風格。
- **人臉少啲 close-up**：多用背光剪影、手部、背面同遠景。咁樣人物比較容易保持一致，亦唔容易出現怪異嘅面。
- **唔好叫 Veo 生成文字**：AI 生成嘅字通常會變成亂碼。片頭 hook、經文、AI 對話框，全部喺剪片軟件自己加。
- **聲音**：Veo 會連埋聲音一齊生成。剪片時將所有 clip 靜音，淨係用首歌。prompt 入面寫 `No dialogue` 避免啲人物開口講嘢。
- **每個鏡頭生成 2 至 4 個版本**，揀最好嗰個。
- **長度**：Veo 每個 clip 通常係 4、6 或者 8 秒。想長啲就用 Flow 嘅 Extend 功能延長。
- **剪接點**：72 BPM 嘅話，一拍大約 0.83 秒，兩小節大約 6.7 秒。所以一個 6 至 8 秒嘅鏡頭啱啱好夾兩小節。喺鼓聲或者重拍位剪接會最順。
- **畫面比例**：16:9。另外每個鏡頭盡量留少少位，方便之後裁成 9:16 做 Shorts。
- **總長**：下面 32 個鏡頭加埋大約 3 分 10 秒，比首歌長少少。剪片時有啲鏡頭剪短到 4 至 5 秒就啱。

---

## 2. 鏡頭表

每條 prompt 都已經包埋風格描述，可以直接貼。方括號入面係建議加入嘅 Ingredients。

### Intro（計劃 0:00–0:10）

**S01｜6 秒｜宇宙**
```
A slow, steady forward push through a vast nebula of deep blue and violet gas filled with countless distant stars, the camera drifting gently deeper into space. Cinematic, awe-filled, soft film grain, deep blue palette. No text, no dialogue.
```

**S02｜4 秒｜一粒星亮起**
```
In a dark starfield, one distant star slowly brightens into a brilliant warm golden point of light with soft rays, while the camera keeps drifting toward it. Cinematic, deep blue space with a single gold highlight, soft film grain. No text, no dialogue.
```
> 剪片時喺 S01 至 S02 上面打字：*We're racing to build a superintelligence. 2,000 years ago, the greatest Mind chose to become small.*

### Verse 1（計劃 0:10–0:40）
歌詞：*Before the stars had names… fell quiet in a manger with tears in newborn eyes.*

**S03｜6 秒｜第一道光**
```
Total darkness, then a thin line of golden light slowly spreads across the horizon, revealing the curve of an ocean planet at the first dawn of creation. Slow, majestic, extreme wide shot from space, warm gold against deep blue, cinematic film look. No text, no dialogue.
```

**S04｜6 秒｜海浪**（對應 *The voice that spoke the oceans*）
```
Huge ocean waves rolling in slow motion under the first light of sunrise, sea spray glowing gold, low camera angle just above the water moving slowly forward. Cinematic, powerful yet peaceful, teal and gold palette, 35mm film look. No text, no dialogue.
```

**S05｜6 秒｜日出**（對應 *told the morning where to rise*）
```
Time-lapse of the sun rising over rolling desert hills of ancient Judea, long shadows racing across the land, a few olive trees in the foreground. Static wide shot, warm golden light, cinematic 35mm film look. No text, no dialogue.
```

**S06｜6 秒｜伯利恆夜景** [I-5]
```
Aerial night shot slowly descending toward a small ancient stone village of Bethlehem on a hillside, tiny oil lamps glowing in a few windows, one brilliant golden star shining in the deep blue sky above. Quiet, peaceful, cinematic film look, cold blue night with warm gold points of light. No text, no dialogue.
```

**S07｜6 秒｜馬槽** [I-3]
```
Inside a rough-stone stable at night, close-up of a single clay oil lamp flame flickering, then the camera slowly pans right to reveal a wooden manger filled with straw. Warm amber candlelight against deep blue shadows, shallow depth of field, cinematic 35mm film look. No text, no dialogue.
```

### Chorus 1（計劃 0:40–1:08）
歌詞：*Word made flesh, heaven in a breath, the hands that hung the stars now reach for Mary's face…*

**S08｜6 秒｜BB 隻手** [I-2, I-3]
```
Extreme close-up of a newborn baby's tiny hand slowly opening and closing, resting on plain linen swaddling cloths in a straw-filled wooden manger, soft golden oil-lamp light. Very slow camera push-in, shallow depth of field, tender and reverent, cinematic 35mm film look. No text, no dialogue.
```

**S09｜6 秒｜Mary 抱起 BB**（剪影） [I-1, I-2, I-3]
```
A young mother in a simple robe and soft blue head covering gently lifts a swaddled newborn close to her face, seen in silhouette with warm candlelight behind her creating a golden rim light. Slow orbiting camera, peaceful and intimate, deep blue shadows with gold highlights, cinematic film look. No text, no dialogue.
```

**S10｜6 秒｜手掂到面**（對應 *now reach for Mary's face*） [I-1, I-2]　*12 月 20 日：要重做（上一版有黑框圓角，亦唔夠長）*
```
Close-up in soft focus: a newborn's tiny hand reaches up and gently touches his young mother's cheek in warm candlelight, her face softly lit in profile, her faded-blue head covering catching the light. Very slow camera movement, shallow depth of field, tender, cinematic 35mm film look. The picture fills the whole 16:9 frame edge to edge: no black border, no rounded corners, no letterbox. No text, no dialogue.
```

**S11｜8 秒｜馬槽外面** [I-3, I-5]
```
Exterior of a small stone stable on a hillside at night, warm golden light spilling softly from its doorway onto the ground, a single brilliant star high in the deep blue sky above. The camera slowly pulls back and rises, revealing how small and quiet the stable is. Cinematic, reverent, 35mm film look. No text, no dialogue.
```

### Verse 2（計劃 1:08–1:36）
歌詞：*We build our towers higher, we teach machines to think and speak…*

**S12｜6 秒｜掛滿聖誕燈嘅高樓** [I-4]
```
Aerial shot rising alongside glass skyscrapers of a vast modern megacity on a snowy Christmas night, the towers wrapped in strings of warm Christmas lights, snow drifting past the camera, construction cranes building the tallest tower even higher. Cold blue and teal palette sparkling with red and gold Christmas lights, cinematic, epic scale, 35mm film look. No text, no dialogue.
```

**S13｜6 秒｜數據中心入面嘅細聖誕樹**（對應 *teach machines to think and speak*）
```
A slow dolly forward down an endless data center corridor, rows of server racks with blinking blue and white lights stretching into the distance, cool haze in the air. In the foreground, a small Christmas tree with red and gold fairy lights blinks quietly beside the racks. Cold blue palette with one warm Christmas glow, symmetrical composition, cinematic film look. No text, no dialogue.
```

**S14｜6 秒｜神經網絡變成光嘅聖誕樹**（對應 *chase a power with no end*）
樹頂留空，等到 S30 先由伯利恆之星補返。
```
An abstract glowing neural network made of thin blue light lines and nodes, pulses of data racing through it as it grows larger and rises into the shape of a giant cone-shaped Christmas tree made of light, with an empty dark space at its very top where a star should be. The camera slowly pulls back to reveal its enormous scale in dark space. Cold blue and cyan, cinematic, majestic but slightly cold. No text, no dialogue.
```

**S15｜6 秒｜聖誕購物人潮入面一個人**（對應 *call the humble weak*） [I-4]
```
On a crowded city shopping street on a snowy Christmas night, shoppers carrying gift bags hurry past glowing shop windows and Christmas lights, all looking down at their phones, while one person stops and slowly looks up toward the sky as snow falls on their face. Slow push-in, shallow depth of field, cold blue with red and gold Christmas lights, cinematic 35mm film look. No text, no dialogue.
```

**S16｜6 秒｜王座變馬槽**（對應 *chose a cradle, not a throne*）
用 Flow 嘅 **Frames to video**：先生成兩張圖，一張係金色王座做開頭幀，一張係馬槽（I-3）做結尾幀。
```
The camera slowly moves forward as a grand empty golden throne in a vast dark hall fades and transforms into a simple wooden manger filled with straw in a humble stone stable, lit by a single warm oil lamp. Smooth, dreamlike transition, cinematic film look. No text, no dialogue.
```

**S17｜6 秒｜城市角落嘅馬槽擺設**（對應 *You came to bring us home*）
```
Seen from behind, a lone person walks away from a bright, busy Christmas plaza into a quiet snowy corner of a city park, toward a small, simple nativity scene of wooden figures around a manger, glowing with warm golden light. Slow tracking shot, cinematic wide shot, cold blue snow with a warm gold glow, 35mm film look. No text, no dialogue.
```

### Chorus 2（計劃 1:36–2:02）

**S18｜6 秒｜數據變成金色雪花**
```
Streams of glowing blue data particles flowing across the night sky above a snowy city slowly soften into gently falling snowflakes that glow warm gold like starlight. Slow camera tilt down, magical and peaceful, blue to gold transition, cinematic film look. No text, no dialogue.
```

**S19｜6 秒｜星光落向伯利恆** [I-5]
```
Gentle golden specks of light drift down over the flat stone rooftops of an ancient village at night toward a small stable glowing with warm light. Slow descending crane shot, deep blue night with gold highlights, cinematic 35mm film look. No text, no dialogue.
```

**S20｜6 秒｜Mary 同 Joseph**（剪影） [I-1, I-2, I-3]
```
Inside a stone stable, a young mother gently rocks her swaddled newborn in her arms, while the silhouette of a man in a simple robe stands quietly in the doorway watching over them. Warm oil-lamp light, deep shadows, static wide shot, peaceful, cinematic film look. No text, no dialogue.
```

**S21｜6 秒｜燭火**（對應 *Oh, Light from Light*）　*12 月 20 日：建議重做（上一版盞燈似印度 diya，火太高）*
```
Macro close-up in slow motion of the small flame of an ancient first-century Judean clay oil lamp: a round, closed terracotta lamp with a small filling hole on top and a short spout at the front where the flame burns (not an open bowl). The flame stays a natural size while its warm glow slowly grows brighter and brighter and spreads across the frame, with a blurred wooden manger and golden straw softly visible behind it. Photorealistic, warm gold light, shallow depth of field, reverent, cinematic 35mm film look. The picture fills the whole 16:9 frame edge to edge, no border. No text, no dialogue.
```

### Bridge（計劃 2:02–2:22）
歌詞：*Who could have predicted a King on a bed of hay?… Emmanuel, God with us.*

**S22｜6 秒｜牧羊人**
```
Shepherds in simple wool cloaks on a dark hillside at night, their sheep around a small campfire, slowly look up in awe as a soft column of white-gold light breaks through the clouds above them. Low angle, slow push-in, cinematic, deep blue night with warm firelight. No text, no dialogue.
```

**S23｜約 4 秒｜AI 對話框**（對應 *Who could have predicted*）
**呢個鏡頭唔好用 Veo 生成。** 用剪片軟件自己整：黑色背景、一個簡單嘅 AI 對話框，打出 *Who could have predicted…?*，個游標閃兩下，然後成個畫面溶入 S24 嘅星光。

**S24｜6 秒｜屏幕溶成星光**
```
A dark glowing screen slowly dissolves into thousands of tiny golden particles that drift upward and gather into a single brilliant star above a quiet ancient village at night. Slow camera tilt up, magical, blue to gold, cinematic film look. No text, no dialogue.
```

**S25｜6 秒｜熟睡嘅 BB**（對應 *Emmanuel*） [I-2, I-3]
```
A slow push-in toward a swaddled newborn sleeping peacefully in a straw-filled wooden manger, the warm light around him gradually growing brighter and more golden. Shallow depth of field, reverent, cinematic 35mm film look. No text, no dialogue.
```

### Final Chorus（計劃 2:22–2:50）

**S26｜6 秒｜天使詩班**
```
The night sky above an ancient village fills with countless radiant figures made of white-gold light, arranged in vast rising tiers like a cathedral in the clouds. The camera tilts up slowly to reveal their enormous scale. Epic, glorious, cinematic, gold and deep blue. No text, no dialogue.
```

**S27｜6 秒｜牧羊人跪低** [I-3]
```
Shepherds kneel at the doorway of a small stone stable, warm golden light from inside falling across their amazed faces and rough cloaks. Slow push-in, low angle, reverent, cinematic 35mm film look. No text, no dialogue.
```

**S28｜6 秒｜舉起 BB**（剪影） [I-1, I-2]
```
In silhouette, a young mother gently raises her swaddled newborn toward a beam of golden light shining down through the stable roof, dust and light rays all around. Slow orbiting camera, majestic yet tender, warm gold against deep shadow, cinematic film look. No text, no dialogue.
```

**S29｜8 秒｜由馬槽拉上宇宙**（對應 *the greatest Mind that's ever been*，可以用 Extend 延長）
```
An epic continuous pull-back: starting just above a glowing stable, the camera rises over the rooftops of Bethlehem, above the clouds, and up to the curve of the Earth at night, with one brilliant golden star shining over the tiny point of light below. Breathtaking, cinematic, deep blue and gold. No text, no dialogue.
```

**S30｜6 秒｜聖誕樹頂嘅星亮起**（對應 *became a child for me*） [I-4]
```
In a snowy city plaza on Christmas night, carol singers holding candles and shoppers with gift bags slowly stop, lower their phones and look up as the star at the top of a giant Christmas tree blazes into brilliant golden light, warm light touching their faces. Slow crane shot rising past the tree to the star, hopeful, cold blue city filled with warm gold, cinematic 35mm film look. No text, no dialogue.
```

### Outro（計劃 2:50–3:00）
歌詞：*Before the first word… there was You.*

**S31｜6 秒｜捉住手指** [I-1, I-2]
```
Extreme close-up of a newborn's tiny hand gripping his mother's finger in warm candlelight, as the light slowly fades to darkness. Static shot, shallow depth of field, tender and quiet, cinematic 35mm film look. No text, no dialogue.
```

**S32｜4 秒｜最後一粒星**
```
Complete darkness with a single small golden star glowing softly in the center, perfectly still, then slowly fading. Minimal, cinematic. No text, no dialogue.
```
> 剪片時喺 S32 上面打字：*"The Word became flesh and dwelt among us." John 1:14*

---

## 3. 封面圖 prompt（用 Flow 嘅圖片模型）

```
A newborn baby's tiny hand reaching up toward a single glowing golden star, split composition: the left side is a cold blue modern city on a snowy Christmas night with Christmas lights and glowing data streams, the right side is warm golden candlelight of a humble stable with straw. Dramatic cinematic lighting, high contrast, empty space at the top for a title, 16:9, ultra-detailed.
```
大字 **THE GREATEST MIND**、細字 *became a child*，喺 Canva 或者 Photoshop 自己加，唔好叫 AI 生成字。
