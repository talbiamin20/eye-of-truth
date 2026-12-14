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

## Adventure update: HUD and flow (phase 5)

| Key | English | Arabic |
|---|---|---|
| ui.tagline | A king. A star. A very bad idea. | ملك. نجمة. وفكرة سيئة جدًا. |
| ui.menu_hint | Arrows to choose  ·  Enter to confirm | الأسهم للاختيار  ·  Enter للتأكيد |
| tut.dash | Dash: Shift (you can't be hit while dashing) | اندفاع: Shift (لا يصيبك شيء أثناء الاندفاع) |
| tut.aim | Bolts fly where you face. Aim close and they find the target | تنطلق الطلقات حيث تنظر. صوّب قريبًا وستجد هدفها |
| ui.wave | Wave {n} / {total} | الموجة {n} / {total} |
| ui.wave_clear | Wave cleared! | صُدّت الموجة! |
| ui.mob_clear | The mob ran home for dinner. | عاد الغاضبون إلى بيوتهم لتناول العشاء. |
| ui.level | Lv {n} | مستوى {n} |
| ui.level_up | LEVEL UP! The crown demands a new power | مستوى جديد! التاج يطلب قوة جديدة |
| ui.pick_hint | Press 1, 2 or 3  ·  or arrows + Enter | اضغط 1 أو 2 أو 3  ·  أو الأسهم ثم Enter |
| ui.combo | Combo x{n} | سلسلة x{n} |
| ui.thief | Pip stole the key! Catch that fox! | بيب سرق المفتاح! أمسك بذلك الثعلب! |
| ui.thief_caught | Got you, Pip! The key is yours. | أمسكتك يا بيب! المفتاح لك. |
| ui.seal | Rune seal! Watch the order, then shoot the runes. | ختم الرموز! راقب الترتيب ثم أطلق على الرموز. |
| ui.seal_wrong | Wrong rune! The gate giggles and calls for help. | رمز خاطئ! البوابة تضحك وتستدعي المساعدة. |
| ui.seal_open | The seal breaks! | انكسر الختم! |
| ui.guards | Brannic: Guards! Protect the... uh... me! | برانيك: أيها الحراس! احموا... أمم... احموني! |

## Powers (pick one of three)

| Key | English | Arabic |
|---|---|---|
| power.multishot.name | Royal Decree | مرسوم ملكي |
| power.multishot.desc | +1 bolt per shot | +1 سهم في كل طلقة |
| power.rapid.name | Too Much Coffee | قهوة أكثر من اللازم |
| power.rapid.desc | Shoot 22% faster | إطلاق أسرع بنسبة 22% |
| power.damage.name | Heavy Crown | تاج ثقيل |
| power.damage.desc | +1 damage per bolt | +1 ضرر لكل سهم |
| power.speed.name | Velvet Slippers | خُفّ مخملي |
| power.speed.desc | Walk 15% faster | مشي أسرع بنسبة 15% |
| power.pierce.name | Divine Right | الحق الإلهي |
| power.pierce.desc | Bolts fly through one more enemy | السهام تخترق عدوًا إضافيًا |
| power.heal.name | Royal Snack | وجبة ملكية خفيفة |
| power.heal.desc | Heal 2 hearts. Crumbs everywhere. | استعد قلبين. والفتات في كل مكان. |
| power.orbit.name | Spinning Courtiers | حاشية دوّارة |
| power.orbit.desc | +1 soul circles you and hurts enemies | +1 روح تدور حولك وتؤذي الأعداء |
| power.magnet.name | Greedy Hands | أيدٍ طمّاعة |
| power.magnet.desc | Coins fly to you from far away | العملات تطير إليك من بعيد |
| power.size.name | Big Ego | غرور كبير |
| power.size.desc | Bigger bolts, easier hits | سهام أكبر وإصابة أسهل |
| power.dash.name | Hasty Exit | انسحاب سريع |
| power.dash.desc | Dash cooldown 35% shorter | وقت انتظار الاندفاع أقصر بنسبة 35% |

## Enemy shouts (random, while they spawn)

| Key | English | Arabic |
|---|---|---|
| bark.1 | For the turnips! | من أجل اللفت! |
| bark.2 | Down with taxes! | فلتسقط الضرائب! |
| bark.3 | I left the stove on for this! | تركتُ الفرن مشتعلًا من أجل هذا! |
| bark.4 | My cat is braver than you! | قطتي أشجع منك! |
| bark.5 | Sorry, Majesty! (not sorry) | آسف يا مولاي! (لستُ آسفًا) |
| bark.6 | Is that a crown or a hat? | هل هذا تاج أم قبعة؟ |
| bark.7 | ROAR! (it means hello) | زئيييير! (يعني مرحبًا) |
| bark.8 | Fire is my love language! | النار هي لغة حبي! |
| bark.9 | My pitchfork is new! | مذراتي جديدة! |
| bark.10 | Mom said I could fight the king! | أمي قالت إنني أستطيع قتال الملك! |

## Enemy shouts, stages 2-5

| Key | English | Arabic |
|---|---|---|
| bark.11 | The trees told on you! | الأشجار وشت بك! |
| bark.12 | Boo! ...was that scary? | بوو! ...هل كان ذلك مخيفًا؟ |
| bark.13 | I traded my fish for this spear! | بادلتُ سمكي بهذا الرمح! |
| bark.14 | I'm only here for the pension! | أنا هنا من أجل التقاعد فقط! |
| bark.15 | Halt! ...please? | قف! ...من فضلك؟ |
| bark.16 | I am large and I am angry! | أنا ضخم وأنا غاضب! |

## Encounters, stages 2-5 (start line, end line, the hero calls for help)

| Key | English | Arabic |
|---|---|---|
| enc.wood | Ambush! The elves were hiding in the bushes. Badly. | كمين! الجان كانوا مختبئين بين الشجيرات. بشكل سيئ. |
| enc.cave | Something moves in the dark... | شيء ما يتحرك في الظلام... |
| enc.lake | The temple keepers are wet and angry! | حرّاس المعبد مبللون وغاضبون! |
| enc.castle | Castle guards! All of them. Even the cook. | حرس القلعة! كلهم. حتى الطباخ. |
| enc.ambush | Bandits on the road! They want your crown. And your lunch. | قطّاع طرق! يريدون تاجك. وغداءك أيضًا. |
| clear.ambush | The bandits ran off. Keep going, the village is near! | هرب قطّاع الطرق. تابع، القرية قريبة! |
| clear.wood | The elves went back to hugging trees. | عاد الجان إلى معانقة الأشجار. |
| clear.cave | The cave is quiet. Too quiet. | الكهف هادئ. هادئ أكثر من اللازم. |
| clear.lake | The fishers went fishing. | ذهب الصيادون للصيد. |
| clear.castle | The guards remembered their lunch break. | تذكّر الحراس استراحة الغداء. |
| guards.sylwen | Sylwen: Cousins! Now! | سيلوين: يا أبناء العم! الآن! |
| guards.grum | Grum: Little... flames... help... | غروم: يا لهيبي... الصغير... ساعدني... |
| guards.nerith | Nerith: Rise, my damp friends! | نيريث: انهضوا يا أصدقائي المبللين! |
| guards.cassian | Cassian: Guards! For the kingdom! | كاسيان: أيها الحراس! من أجل المملكة! |

## Mini-boss and boss special attacks (phase 5)

| Key | English | Arabic |
|---|---|---|
| bark.stomp | STOMP TIME! | وقت الدوس! |
| bark.volley | Catch, Your Majesty! | التقطها يا جلالة الملك! |
| bark.summon | Kids! Help daddy! | يا أولاد! ساعدوا أباكم! |
| rage.brannic | Brannic is FURIOUS! Watch his stomp! | برانيك غاضب جدًا! احذر من دوسته! |

## Phase 6: sword and new powers

| Key | English | Arabic |
|---|---|---|
| tut.sword | Left click: swing your sword at the mouse | النقر الأيسر: لوّح بسيفك نحو مؤشر الفأرة |
| power.thunder.name | Royal Thunder | رعد ملكي |
| power.thunder.desc | Lightning strikes the nearest enemy. More picks, more strikes | صاعقة تضرب أقرب عدو. كل اختيار يضيف صاعقة |
| power.spirits.name | Loyal Spirits | أرواح وفيّة |
| power.spirits.desc | Two spirits fly beside you and fight for you | روحان تطيران بجانبك وتقاتلان معك |
| power.spinner.name | Blade Whirl | دوّامة النصال |
| power.spinner.desc | Blades spin around you and cut everyone close | نصال تدور حولك وتجرح كل من يقترب |
| power.shield.name | Royal Shield | درع ملكي |
| power.shield.desc | A bubble blocks one hit, then grows back | فقاعة تصدّ ضربة واحدة ثم تعود من جديد |

## Phase 6: the long road (stage 1)

| Key | English | Arabic |
|---|---|---|
| tut.walk_on | Done talking? Follow the road east | انتهيت من الحديث؟ اتبع الطريق شرقًا |
| wave.1 | Wave 1: The Farm Road | الموجة 1: طريق المزارع |
| wave.2 | Wave 2: The Old Fields | الموجة 2: الحقول القديمة |
| wave.3 | Wave 3: The Market Square | الموجة 3: ساحة السوق |
| enc.area1 | Farmers with pitchforks! Lots of them. | مزارعون يحملون المذاري! كثيرون جدًا. |
| enc.area2 | More of them! And they brought their pets. | المزيد منهم! وقد أحضروا حيواناتهم الأليفة. |
| enc.area3 | The whole market came to say hello. Angrily. | جاء السوق كله ليلقي التحية. بغضب. |
| clear.area1 | The farmers went back to their turnips. Keep walking! | عاد المزارعون إلى لفتهم. تابع المشي! |
| clear.area2 | The fields are quiet. The market is ahead! | الحقول هادئة. السوق أمامك! |

## Phase 6: training ground

`{up}`, `{dash}`, `{attack}`, `{interact}`... are replaced by the player's own keys (Settings, Controls).

| Key | English | Arabic |
|---|---|---|
| train.title | TRAINING GROUND | ساحة التدريب |
| train.lesson | Lesson {n} / {total} | الدرس {n} / {total} |
| train.skip | Enter: skip training | Enter: تخطَّ التدريب |
| train.good | Well done! | أحسنت! |
| train.move | Walk around with {up} {left} {down} {right} or the arrow keys | تجوّل باستخدام {up} {left} {down} {right} أو الأسهم |
| train.dash | Dash with {dash}. Nothing can hit you while you dash | اندفع بالزر {dash}. لا شيء يصيبك أثناء الاندفاع |
| train.shoot | Shoot soul bolts with {attack}. Break the 3 straw dummies | أطلق سهام الروح بالزر {attack}. حطّم دمى القش الثلاث |
| train.sword | Left click swings your sword toward the mouse. Break 3 more | النقر الأيسر يلوّح بسيفك نحو الفأرة. حطّم ثلاثًا أخرى |
| train.talk | Walk to Oswin and press {interact} to talk | امشِ إلى أوزوين واضغط {interact} للتحدث |
| train.pause | Press Esc to pause, then choose Resume | اضغط Esc للإيقاف المؤقت، ثم اختر متابعة |
| train.done | Training complete! Press {interact} to begin the journey | انتهى التدريب! اضغط {interact} لتبدأ الرحلة |
| train.oswin.1 | Practice on the straw, Majesty. Not on my roses. | تدرّب على القش يا مولاي. لا على ورودي. |
| train.oswin.2 | No promises, Oswin. | لا أعدك بشيء يا أوزوين. |
| key.mouse | Left click | النقر الأيسر |
| key.arrows | Arrows | الأسهم |

## Phase 6: settings, controls and difficulty

| Key | English | Arabic |
|---|---|---|
| ui.difficulty | Difficulty | الصعوبة |
| diff.easy | Easy | سهل |
| diff.normal | Normal | عادي |
| diff.hard | Hard | صعب |
| ui.controls | Controls | التحكم |
| ctl.up | Move up | تحرك للأعلى |
| ctl.down | Move down | تحرك للأسفل |
| ctl.left | Move left | تحرك لليسار |
| ctl.right | Move right | تحرك لليمين |
| ctl.dash | Dash | اندفاع |
| ctl.attack | Soul bolt | سهم الروح |
| ctl.interact | Talk / use | تحدث / استخدم |
| ctl.map | Kingdom map | خريطة المملكة |
| ctl.reset | Reset to default keys | استعادة الأزرار الافتراضية |
| ctl.fixed | Left click: sword · Esc: pause · M: mute · Arrows: move | النقر الأيسر: السيف · Esc: إيقاف مؤقت · M: كتم الصوت · الأسهم: الحركة |
| ctl.hint | Choose a row and press the new key | اختر سطرًا ثم اضغط الزر الجديد |
| ctl.press | Press a key for "{action}" (Esc cancels) | اضغط زرًا لـ "{action}" (Esc للإلغاء) |
| ctl.taken | That key is fixed. Try another one | هذا الزر ثابت. جرّب زرًا آخر |

## Phase 6: kingdom map and places

| Key | English | Arabic |
|---|---|---|
| place.stage1 | Ashvale Village | قرية آشفيل |
| place.stage2 | Whispering Wood | الغابة الهامسة |
| place.stage3 | Hollow Cave | الكهف الأجوف |
| place.stage4 | Lake Temple | معبد البحيرة |
| place.stage5 | The Castle | القلعة |
| kmap.title | The Kingdom | المملكة |
| kmap.here | You are here | أنت هنا |
| kmap.close | {map} or Esc: close the map | {map} أو Esc: أغلق الخريطة |
| train.map | Press {map} to open the kingdom map, then {map} again to close it | اضغط {map} لفتح خريطة المملكة، ثم {map} مرة أخرى لإغلاقها |

## Phase 6: side quest, the farmhouse cave

| Key | English | Arabic |
|---|---|---|
| npc.oswin.cave | Psst. The old farmhouse on the road has a cave under it. Treasure, they say. | همم. للمزرعة القديمة على الطريق كهفٌ تحتها. يقولون إن فيه كنزًا. |
| wave.cave | Secret: The Farmhouse Cave | سرّ: كهف المزرعة |
| enc.cave_side | Ghosts in the cellar! The farmer never mentioned this. | أشباح في القبو! لم يذكر المزارع هذا قط. |
| clear.cave_side | The cave is quiet. Open the chest! | الكهف هادئ. افتح الصندوق! |
| side.chest_locked | Locked tight. Clear the cave first. | مقفل بإحكام. نظّف الكهف أولًا. |
| side.chest_open | Treasure! Gold and a free power. | كنز! ذهب وقوة مجانية. |

## Notes for the team

- Have a native Arabic speaker on the team read the Arabic lines once and fix any line that sounds unnatural. Changing a line means changing one cell here, then the JSON.
- Keep every line short. Dialogue boxes show at most two visual lines at a time.
