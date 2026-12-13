# TEXTS — all player-visible text (English + Arabic)

> Coder AI: these tables become `src/data/text/en.json` and `src/data/text/ar.json`, one entry per key. Never hard-code visible text in the code. Use the key.
> Arabic is Modern Standard Arabic and is right-to-left. See GAME_DESIGN.md section 12 for rendering rules and the Day-1 Arabic test.
> Latin letters inside Arabic lines (WASD, E) are intentional: they are key names. Test that they display correctly.

## Character names

| Key | English | Arabic |
|---|---|---|
| name.king | Veyron | فيرون |
| name.mira | Mira | ميرا |
| name.oswin | Oswin | أوزوين |
| name.pip | Pip | بيب |
| name.brannic | Captain Brannic | القائد برانيك |
| name.fenn | Fenn | فِن |
| name.sylwen | Sylwen | سيلوين |
| name.dorrin | Dorrin | دورين |
| name.grum | Grum | غروم |
| name.marla | Marla | مارلا |
| name.nerith | Nerith | نيريث |
| name.cassian | Sir Cassian | السير كاسيان |

## Menus and screens

| Key | English | Arabic |
|---|---|---|
| ui.title | Eye of Truth | عين الحقيقة |
| ui.start | Start | ابدأ |
| ui.settings | Settings | الإعدادات |
| ui.credits | Credits | الشكر والمصادر |
| ui.resume | Resume | استئناف |
| ui.quit | Quit to title | العودة إلى الرئيسية |
| ui.retry | Retry stage | أعد المرحلة |
| ui.back | Back | رجوع |
| ui.music | Music volume | مستوى الموسيقى |
| ui.sfx | Sound volume | مستوى المؤثرات |
| ui.fullscreen | Fullscreen | ملء الشاشة |
| ui.language | Language | اللغة |
| ui.died | You have fallen. | لقد سقطتَ. |
| ui.key_found | Key found. | وجدت المفتاح. |
| ui.gate_locked | The gate is locked. Find the key. | البوابة مغلقة. ابحث عن المفتاح. |

## Tutorial prompts (Stage 1)

| Key | English | Arabic |
|---|---|---|
| tut.move | Move: WASD or arrow keys | الحركة: WASD أو الأسهم |
| tut.talk | Talk: E | تحدّث: E |
| tut.attack | Attack: Space | هجوم: مسافة |
| tut.key | Find the key | ابحث عن المفتاح |
| tut.gate | Use the key on the gate | افتح البوابة بالمفتاح |
| tut.point | Activate the point | فعّل النقطة |
| tut.point_hold | Hold: E | اضغط مطولًا: E |

## NPC chats (optional, skippable, max 2 lines)

Pip the fox does not speak. Show a "!" bubble and let it lead the player toward the key.

| Key | English | Arabic |
|---|---|---|
| npc.mira.1 | Father, will you stay with me forever? | أبي، هل ستبقى معي للأبد؟ |
| npc.mira.2 (king) | Always. | دائمًا. |
| npc.oswin.1 | The roses bloom later each year, Majesty. Perhaps they sense something. | الورود تتأخر في التفتح كل عام يا مولاي. ربما تشعر بشيء. |
| npc.fenn.1 | Psst! The old path is behind the glowing bush. | ششش! الطريق القديم خلف الشجيرة المتوهجة. |
| npc.dorrin.1 | Take my lantern, Majesty. The cave eats light. | خذ فانوسي يا مولاي. الكهف يلتهم الضوء. |
| npc.marla.1 | The temple switches go: moon, wave, star. So my grandmother said. | مفاتيح المعبد بالترتيب: القمر، ثم الموجة، ثم النجمة. هكذا قالت جدتي. |

## Hero dialogue (2 to 5 lines each)

**Hero 1 — Captain Brannic (2 lines)**

| Key | Speaker | English | Arabic |
|---|---|---|---|
| hero1.1 | Brannic | Majesty, the villagers are afraid. Please, stop this. | مولاي، الناس خائفون. أرجوك، أوقف هذا. |
| hero1.2 | King | Stand aside, Captain. Death took my queen. It will not take my daughter. | ابتعد يا قائد. الموت أخذ ملكتي، ولن يأخذ ابنتي. |

**Hero 2 — Sylwen (4 lines)**

| Key | Speaker | English | Arabic |
|---|---|---|---|
| hero2.1 | Sylwen | The trees wither wherever your star touches the earth. | الأشجار تذبل حيثما تلمس نجمتك الأرض. |
| hero2.2 | King | Let them. I will not bury another person I love. | فلتذبل. لن أدفن شخصًا آخر أحبه. |
| hero2.3 | Sylwen | Then you will bury a whole kingdom. | إذن ستدفن مملكة بأكملها. |
| hero2.4 | King | Then I will mourn it forever. | إذن سأبكيها إلى الأبد. |

**Hero 3 — Grum (3 lines)**

| Key | Speaker | English | Arabic |
|---|---|---|---|
| hero3.1 | Grum | I have... guarded this cave... a thousand winters. | لقد حرستُ... هذا الكهف... ألف شتاء. |
| hero3.2 | King | Then rest, old friend. Your watch is over. | إذن استرح يا صديقي القديم. انتهت مناوبتك. |
| hero3.3 | Grum | A watch... is never over... while someone still breathes behind you. | المناوبة... لا تنتهي... ما دام أحدهم يتنفس خلفك. |

**Hero 4 — Nerith (4 lines)**

| Key | Speaker | English | Arabic |
|---|---|---|---|
| hero4.1 | Nerith | The lake has gone silent, my king. Even the fish know what you plan. | صمتت البحيرة يا مولاي. حتى الأسماك تعرف ما تخطط له. |
| hero4.2 | King | And what do I plan? | وماذا أخطط؟ |
| hero4.3 | Nerith | To trade every living soul for one more year. And then another. | أن تبيع كل روح حية مقابل عام إضافي. ثم عامًا آخر. |
| hero4.4 | King | Whatever it costs. My daughter will not die. | مهما كان الثمن. ابنتي لن تموت. |

**Hero 5 — Sir Cassian (5 lines)**

| Key | Speaker | English | Arabic |
|---|---|---|---|
| hero5.1 | Cassian | I held you the day you were born, Veyron. | حملتك يوم وُلدت يا فيرون. |
| hero5.2 | Cassian | I walked behind you at your mother's funeral. I will not watch you build a bigger one. | مشيتُ خلفك في جنازة أمك. ولن أقف أشاهدك تبني جنازة أكبر منها. |
| hero5.3 | King | Cassian, please. Stand down. | كاسيان، أرجوك. تراجع. |
| hero5.4 | Cassian | No one lives forever, my boy. That is why we love. | لا أحد يعيش للأبد يا بني. ولهذا نحب. |
| hero5.5 | King | Then forgive me, old friend. | إذن سامحني يا صديقي القديم. |

## Ending

| Key | English | Arabic |
|---|---|---|
| end.hold | Hold E to drink. | اضغط مطولًا على E لتشرب. |
| end.immortal | You are immortal. | أنت خالد. |
| end.alone | Forever is a long time to be alone. | الأبد وقت طويل حين تكون وحيدًا. |

## Notes for the team

- Have a native Arabic speaker on the team read the Arabic lines once and fix any line that sounds unnatural. Changing a line means changing one cell here, then the JSON.
- Keep every line short. Dialogue boxes show at most two visual lines at a time.
