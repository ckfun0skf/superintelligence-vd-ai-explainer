# Word Made Flesh: MV 封面 (YouTube thumbnail)

## 已整好嘅封面（可以直接用）

| 檔案 | 用途 |
|---|---|
| `cover-A-word-made-flesh.jpg` | A 版：標題「WORD MADE FLESH」，比較優雅，似電影海報 |
| `cover-B-greater-than-ai.jpg` | B 版：大字「GREATER THAN AI?」，click-through 應該高啲 |
| `*-1280.jpg` | 1280x720 細檔（YouTube 建議尺寸，< 2 MB） |

兩張都係用 MV 入面真正嘅畫面合成：s14 neural tree 3D render、AI buddy 3D render、s28 嬰孩 frame、end card 嘅星。所以封面同條片完全一致。
`src/compose.html` 係排版檔，改完字可以用 `node shoot.cjs out.png "v=a"` 重新出圖（要 Playwright）。

---

## 如果想叫 ChatGPT 生成

### 上載咩圖（`refs/` 資料夾）

1. `ref1-bot.png`：AI buddy（**最重要**，叫佢跟足個設計）
2. `ref2-neural-tree.png`：藍色 neural network 聖誕樹
3. `ref3-baby-manger.png`：馬槽入面嘅嬰孩（MV frame）
4. `ref4-star.png`：四角星

四張一齊上載，再 copy 下面嘅 prompt。如果 ChatGPT 只出到 3:2（1536x1024），叫佢將所有重要嘢放喺中間 16:9 範圍，之後再 crop。

### Prompt（A 版：標題）

```
Create a 16:9 YouTube thumbnail (1920x1080) for a Christmas music video called "WORD MADE FLESH". It is a Christmas song about AI and Jesus.

Use the four reference images I uploaded:
- Image 1 is the main character: a cute small 3D robot with a glossy white shell, a black face visor with glowing eyes, round ears with cyan light rings, two floating hands and a red Santa hat. Keep this design EXACTLY (same shape, proportions, colours and hat). Pixar-quality 3D render.
- Image 2 is a Christmas tree made of glowing cold-blue neurons and network lines.
- Image 3 is a newborn baby sleeping in a wooden manger on straw.
- Image 4 is a bright four-point star.

Composition, a split-light image that tells "machine meets miracle":
- Left 45%: cold blue world. The glowing neural-network Christmas tree stands behind the robot. The robot is in the foreground in a 3/4 view, head tilted up, eyes glowing GOLD in awe, one hand reaching toward the right. A thin arc of golden fairy dust flows from its hand across the frame toward the baby.
- Right 55%: warm golden world. A photorealistic newborn baby sleeping peacefully in the manger, soft candle-like light on the face. Above, the four-point star shines with gentle god rays falling down onto the baby.
- The two halves blend softly in the middle: blue light on the left turns into warm gold on the right.

Text (sharp, clean, high contrast):
- Bottom-left, large: "WORD MADE FLESH" in a classic Roman serif like Cinzel, heavy weight, gold gradient with a subtle dark shadow.
- Directly above it, small: "A CHRISTMAS SONG ABOUT AI" in a bold modern sans-serif (like Montserrat), white, wide letter-spacing.
- No other text.

Rules:
- Keep the bottom-right corner empty (YouTube puts the video length there).
- Strong contrast and readable at phone size; the robot's face and the baby's face are the two focal points.
- Cinematic lighting, shallow depth of field, slight film grain.
- No logos, no watermark, no extra characters, no extra words, no misspelled text.
```

### Prompt（B 版：問題 hook）

用同一個 prompt，只係將 `Text` 嗰段換成：

```
Text (sharp, clean, high contrast):
- Top-left, very large, 2 lines: "GREATER" / "THAN AI?" in a heavy bold sans-serif (like Montserrat Black), white with a dark shadow. The word "AI?" is in bright gold.
- Bottom-left, small: "WORD MADE FLESH" in a classic gold Roman serif like Cinzel.
- No other text.
```

### 小貼士

- 如果字出錯（ChatGPT 間中會串錯字），叫佢：`Keep the image exactly the same, only fix the text to read "WORD MADE FLESH".`
- 如果個 robot 走樣：`Make the robot match image 1 exactly: same white shell, black visor face, cyan ear rings, red Santa hat.`
- 如果嬰孩唔夠真：`Make the baby photorealistic, like a real newborn photographed with soft warm light, not cartoon.`
- 想要更清晰嘅嬰孩：喺 Flow 原片（s28）export 一張 1080p frame 代替 `ref3`，會比而家呢張 720p export frame 清好多。
