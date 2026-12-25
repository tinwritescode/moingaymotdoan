import type { MoodDefinition } from "../../types";

/** Expansion for Group 1: Joy & Gratitude (+8) · Group 2: Sorrow, Loss & Loneliness (+7). */
export const JOY_AND_SORROW_EXT: readonly MoodDefinition[] = [
  // === 1. Joy & Gratitude (+8) ===
  {
    slug: "lunar-new-year-gratitude",
    title: "Lunar New Year & Fresh Gratitude",
    groupId: "joy",
    prompt: "When a year closes, family gathers, and you want to place the new year in God’s hands.",
    intro:
      "The turn of a new year holds both gratitude and quiet wonder. Before rushing into resolutions and fresh plans, pause to trace God’s faithfulness through the year behind you and entrust every coming season into His steady care.",
    keywords: ["lunar new year", "new year", "tet", "fresh start", "gratitude", "family gathering"],
    passages: [
      {
        ref: "Psalms 65:11",
        note: "The psalmist views the turning calendar as a gift from heaven: “You crown the year with Your bounty” and leave quiet traces of abundance along every path.",
      },
      {
        ref: "Deuteronomy 11:12",
        note: "Stepping into an unknown year feels lighter when you remember “the eyes of the LORD your God are always on it, from the beginning to the end of the year”.",
      },
      {
        ref: "1 Samuel 7:12",
        note: "Samuel raised a stone of remembrance so Israel would not forget past deliverance; New Year’s is the right moment to say, “Thus far the LORD has helped us.”",
      },
      {
        ref: "Isaiah 43:18–19",
        note: "If last year held unfinished grief or closed doors, God opens a bright horizon: “I am about to do something new”, carving paths through wilderness places.",
      },
      {
        ref: "Philippians 1:3–6",
        note: "Reunion seasons invite thankful prayers for those we love and quiet confidence that “He who began a good work in you” will faithfully carry it forward.",
      },
      {
        ref: "Revelation 21:5",
        note: "Beneath the joy of spring blossoms and fresh starts lies the deepest promise of all: “Behold, I make all things new” — words both faithful and true.",
      },
    ],
    prayer:
      "Gracious Father, thank You for carrying me and my loved ones safely through the year that has passed. As this new year begins, I place my home, my work, and every unseen tomorrow in Your care; keep Your eyes on us in every season ahead. Amen.",
  },
  {
    slug: "christmas-wonder",
    title: "Christmas Wonder & Immanuel",
    groupId: "joy",
    prompt: "When you want to slow down amid holiday noise and marvel at God coming near.",
    intro:
      "The deepest wonder of Christmas is not found in bright lights or crowded calendars, but in a quiet manger where the eternal Son stepped into our fragile world. Slow your pace and welcome Immanuel—God right here with you.",
    keywords: ["christmas", "immanuel", "manger", "incarnation", "advent", "bethlehem"],
    passages: [
      {
        ref: "Isaiah 9:6",
        note: "Centuries before Bethlehem, Isaiah named this child “Wonderful Counselor, Mighty God, Everlasting Father, Prince of Peace”—the One strong enough to carry our world.",
      },
      {
        ref: "Micah 5:2",
        note: "God chose humble, overlooked Bethlehem to launch His greatest rescue, reminding us that He loves stepping into the small and ordinary corners of life.",
      },
      {
        ref: "Matthew 1:21–23",
        note: "Two names hold the whole miracle of Christmas: Jesus comes to “save His people from their sins”, and Immanuel declares forever that God is “God with us”.",
      },
      {
        ref: "Luke 2:10–14",
        note: "Heaven’s announcement came first to ordinary night-shift shepherds, proving that this “good news of great joy” belongs to every heart willing to receive it.",
      },
      {
        ref: "John 1:14",
        note: "At Christmas “The Word became flesh and made His dwelling among us”—God did not love us from a safe distance, but moved straight into our neighborhood.",
      },
      {
        ref: "Galatians 4:4–5",
        note: "At just the right moment in history, God sent His Son into human frailty so that we would no longer live as outsiders, but “receive our adoption as sons”.",
      },
    ],
    prayer:
      "Lord Jesus, Immanuel, I stand in quiet wonder at the humble love that brought You from heaven’s throne to a simple manger for me. Amid the rush of the Christmas season, quiet my heart to adore You and share Your peace with others. Amen.",
  },
  {
    slug: "easter-hope",
    title: "Easter Joy & Resurrection Hope",
    groupId: "joy",
    prompt: "When celebrating Easter or anchoring your soul in the risen life of Jesus.",
    intro:
      "The empty tomb is God’s unshakable declaration that darkness, failure, and even death never get the final word. Resurrection hope is not only for one Sunday a year—it lights up every ordinary morning you wake into.",
    keywords: ["easter", "resurrection", "empty tomb", "risen", "living hope", "victory"],
    passages: [
      {
        ref: "Job 19:25–26",
        note: "Even in the middle of deep suffering, Job clung to a conviction stronger than the grave: “I know that my Redeemer lives” and my eyes will one day see God.",
      },
      {
        ref: "Psalms 16:9–10",
        note: "Joy in God reaches body and soul alike, resting on His faithful promise that “You will not abandon my soul to Sheol” or hand His loved ones over to decay.",
      },
      {
        ref: "Luke 24:5–6",
        note: "The angels’ words at the open tomb lift every downcast gaze: “He is not here; He has risen!”—the living Christ already walks ahead of you into tomorrow.",
      },
      {
        ref: "John 11:25–26",
        note: "Jesus does not merely promise resurrection as a distant event; He declares “I am the resurrection and the life”, bringing living power into your heart right now.",
      },
      {
        ref: "1 Corinthians 15:54–57",
        note: "Because Christ rose from the dead, “Death has been swallowed up in victory”, turning humanity’s oldest fear into a song of joyful thanksgiving.",
      },
      {
        ref: "1 Peter 1:3–4",
        note: "Through the resurrection of Jesus Christ, God has given us “new birth into a living hope” and an unfading inheritance kept safe beyond the reach of loss.",
      },
    ],
    prayer:
      "Risen Lord Jesus, I praise You that the stone is rolled away and death could not hold the Author of life. Breathe Your resurrection power into my spirit today, that I may walk forward in a living hope that no shadow can extinguish. Amen.",
  },
  {
    slug: "welcoming-a-new-child",
    title: "Welcoming a New Child",
    groupId: "joy",
    prompt: "When rejoicing over pregnancy, welcoming a newborn, or bringing an adopted child home.",
    intro:
      "A tiny new life rearranges an entire household and awakens the purest awe before our Creator. In the sweet blend of joy, exhaustion, and tender responsibility, place this precious child into the blessing hands of God.",
    keywords: ["newborn", "baby", "pregnancy", "childbirth", "adoption", "new life"],
    passages: [
      {
        ref: "Psalms 127:3–5",
        note: "Scripture teaches parents to see a little one not as an interruption, but as “a heritage from the LORD” and a treasured gift placed lovingly in your care.",
      },
      {
        ref: "Psalms 139:13–14",
        note: "Long before you held those tiny fingers, God Himself gently formed every detail—each child is “fearfully and wonderfully made” by a loving Creator.",
      },
      {
        ref: "1 Samuel 1:27–28",
        note: "Like Hannah offering Samuel back to the Lord in joyful gratitude, the wisest love parents can give is dedicating their child’s life to the One who loves them most.",
      },
      {
        ref: "Proverbs 17:6",
        note: "A new child weaves generations together in fresh gladness, reminding grandparents and parents alike of love passed down from one home to the next.",
      },
      {
        ref: "Mark 10:13–16",
        note: "Jesus never treated small children as an inconvenience; He warmly “took the children in His arms, placed His hands on them, and blessed them” with delight.",
      },
      {
        ref: "John 16:21",
        note: "Jesus tenderly honors both the pain of labor and the sudden wonder when a mother holds her newborn, swept up in “her joy that a child has been born into the world”.",
      },
    ],
    prayer:
      "Creator of life, our hearts overflow with awe and gratitude for this precious child You have entrusted to our home. Watch over mother and baby in health and peace, and fill us with patient wisdom to raise this little one in the warmth of Your love. Amen.",
  },
  {
    slug: "humility-in-success",
    title: "Humility & Gratitude in Success",
    groupId: "joy",
    prompt: "When celebrating a milestone, promotion, or breakthrough while wanting to stay grounded.",
    intro:
      "Hard-won fruit is truly worth celebrating with gladness. Yet high seasons are also when the heart most easily forgets where its gifts began; pausing to give thanks keeps success clean, joyful, and generous.",
    keywords: ["success", "promotion", "achievement", "milestone", "humility", "grounded"],
    passages: [
      {
        ref: "Deuteronomy 8:17–18",
        note: "When prosperity arrives, Moses warns against quiet pride and invites us to remember “it is the LORD your God who gives you the power to gain wealth”.",
      },
      {
        ref: "1 Chronicles 29:11–12",
        note: "At the height of his reign, King David knelt in gratitude and confessed that “Both riches and honor come from You”—every open door traces back to God.",
      },
      {
        ref: "Psalms 115:1",
        note: "One short sentence keeps applause from clouding the soul: “Not to us, O LORD, not to us, but to Your name be the glory” for Your steady kindness.",
      },
      {
        ref: "Jeremiah 9:23–24",
        note: "Wisdom, strength, and wealth can rise and fade quickly; our deepest joy and boasting belong in knowing the Lord and reflecting His justice and mercy.",
      },
      {
        ref: "1 Corinthians 4:7",
        note: "Paul’s gentle question brings a healthy smile to the proudest heart: “What do you have that you did not receive?”—every talent began as pure grace.",
      },
      {
        ref: "2 Corinthians 3:5",
        note: "Knowing that “our competence comes from God” does not shrink your effort; it frees you from pretending to be self-made and turns achievement into worship.",
      },
    ],
    prayer:
      "Lord, thank You for this sweet milestone after months of steady work. Keep my heart humble and grateful, mindful that every skill, opportunity, and ounce of strength comes from Your hand, and use this success to bless many others. Amen.",
  },
  {
    slug: "joy-of-generosity",
    title: "The Joy of Generosity",
    groupId: "joy",
    prompt: "When you want to open your hands freely and taste the gladness of cheerful giving.",
    intro:
      "The world whispers that safety comes from clutching everything tightly, yet Scripture reveals a brighter freedom: open hands carry the fullest joy. Giving cheerfully turns ordinary resources into living proof of God’s abundance.",
    keywords: ["generosity", "giving", "sharing", "cheerful giver", "openhanded", "stewardship"],
    passages: [
      {
        ref: "Deuteronomy 15:10",
        note: "God cares as much about the spirit behind the gift as the gift itself: “Give generously to him, and do not let your heart be grieved” when you share.",
      },
      {
        ref: "Proverbs 11:24–25",
        note: "Proverbs highlights grace’s joyful paradox: “A generous soul will prosper, and he who refreshes others will himself be refreshed” in ways money cannot measure.",
      },
      {
        ref: "Proverbs 22:9",
        note: "A generous eye notices quiet need right next door, and “A generous man will be blessed, for he shares his bread with the poor” without keeping score.",
      },
      {
        ref: "Acts 20:35",
        note: "Paul preserves a cherished saying straight from Jesus Himself: “It is more blessed to give than to receive”, because generosity shapes our hearts like our Father’s.",
      },
      {
        ref: "2 Corinthians 9:6–8",
        note: "True giving never flows from guilt or pressure; “God loves a cheerful giver” and supplies fresh grace so you always have enough to keep doing good.",
      },
      {
        ref: "1 Timothy 6:18–19",
        note: "Choosing to be “generous and ready to share” trades fragile possessions for lasting treasure and helps you take hold of what is truly life.",
      },
    ],
    prayer:
      "Generous Father, You held nothing back when You gave Your Son for me. Free my heart from the quiet fear of not having enough, and let me discover the bright joy of sharing my time, kindness, and resources freely with those in need. Amen.",
  },
  {
    slug: "sabbath-rest-and-delight",
    title: "Sabbath Rest & Delight",
    groupId: "joy",
    prompt: "When you choose to step off the treadmill, breathe deeply, and delight in God’s presence.",
    intro:
      "Rest is not laziness or a prize earned only after every task is finished—it is a sacred rhythm woven into creation itself. Pausing for a day is a peaceful way of confessing that God keeps the world turning while you breathe.",
    keywords: ["sabbath", "rest", "unplug", "stillness", "delight", "slow down"],
    passages: [
      {
        ref: "Genesis 2:2–3",
        note: "The God who never grows tired chose to stop on the seventh day, and “God blessed the seventh day and sanctified it”—setting rest as a gift right from the beginning.",
      },
      {
        ref: "Exodus 33:14",
        note: "Deep rest is far more than an empty calendar; it begins when you hear God’s tender promise: “My Presence will go with you, and I will give you rest.”",
      },
      {
        ref: "Psalms 127:2",
        note: "Burning the candle at both ends in anxious toil cannot secure peace; this verse gently reminds you that “He gives sleep to His beloved” when you let go.",
      },
      {
        ref: "Isaiah 58:13–14",
        note: "God never designed Sabbath as a heavy list of restrictions, but as an unhurried day to “call the Sabbath a delight” and savor joy in the Lord Himself.",
      },
      {
        ref: "Mark 6:31",
        note: "Right in the thick of crowds and urgent needs, Jesus Himself drew His disciples aside: “Come with Me privately to a solitary place, and let us rest for a while.”",
      },
      {
        ref: "Hebrews 4:9–10",
        note: "Entering God’s rest frees your soul from endless self-proving, inviting you to lean back into the finished work Christ has already accomplished for you.",
      },
    ],
    prayer:
      "Lord of Sabbath rest, today I lay down unfinished to-do lists and the pressure to keep proving myself. Let me breathe deeply in Your presence, restore my body and mind, and simply delight in Your goodness without hurry. Amen.",
  },
  {
    slug: "answered-prayer",
    title: "Celebrating Answered Prayer",
    groupId: "joy",
    prompt: "When a long-held prayer has just been answered and your heart overflows with awe.",
    intro:
      "Some prayers are carried in hope through long, quiet seasons until a door finally swings open beyond what we imagined. Do not rush past the miracle—linger to mark God’s faithfulness so today’s praise strengthens tomorrow’s trust.",
    keywords: ["answered prayer", "miracle", "testimony", "thanksgiving", "faithfulness", "breakthrough"],
    passages: [
      {
        ref: "Psalms 66:19–20",
        note: "The joyful witness of someone emerging from a season of waiting: “God has surely heard” and has never withheld His faithful loving devotion.",
      },
      {
        ref: "Psalms 116:1–2",
        note: "Every answered prayer does more than solve a need—it draws the heart closer in affection: “I love the LORD, for He has heard my voice” and leaned down to listen.",
      },
      {
        ref: "1 Samuel 2:1–2",
        note: "When her plea was answered, Hannah celebrated not just the gift but the Giver Himself: “My heart rejoices in the LORD” and “there is no Rock like our God”.",
      },
      {
        ref: "Daniel 2:23",
        note: "The moment clarity arrived, Daniel’s first instinct was worship—pausing immediately to thank the God who had “made known to me what we have requested”.",
      },
      {
        ref: "Luke 17:15–16",
        note: "Out of ten healed lepers, only one turned back and “fell facedown at Jesus’ feet in thanksgiving”—the sweetest joy of a blessing is returning to the Blesser.",
      },
      {
        ref: "Ephesians 3:20–21",
        note: "Today’s answer is a bright glimpse of the God “who is able to do so much more than all we ask or imagine” across every chapter of your life.",
      },
    ],
    prayer:
      "Faithful God, my eyes are full of grateful tears at what You have done. Thank You for hearing my quiet cries and answering in Your good time and wisdom. Help me never forget this mercy, and let my praise encourage others to trust You too. Amen.",
  },

  // === 2. Sorrow, Loss & Loneliness (+7) ===
  {
    slug: "depression-and-dark-seasons",
    title: "Depression & Dark Seasons",
    groupId: "sorrow",
    prompt: "When a heavy fog settles over mind and heart, and getting through one day feels too hard.",
    intro:
      "Walking through depression is not a sign of weak faith, and you never have to force a smile before God. Scripture holds honest room for nights without quick fixes, where Jesus sits quietly beside you in the dark.",
    keywords: ["depression", "darkness", "heavy fog", "mental health", "downcast", "numb"],
    passages: [
      {
        ref: "Psalms 88:1–2",
        note: "This psalm ends without easy sunshine, yet its writer still addresses “O LORD, the God of my salvation”—simply whispering to God in the dark is already real faith.",
      },
      {
        ref: "Lamentations 3:19–21",
        note: "The prophet never hides the bitterness weighing down his soul; right inside that heaviness, he gently reaches for one quiet anchor so that “therefore I have hope”.",
      },
      {
        ref: "Psalms 139:11–12",
        note: "When depression makes you feel swallowed by shadow, Scripture whispers an unshakable truth: “even the darkness is not dark to You”—God never loses sight of you.",
      },
      {
        ref: "Isaiah 50:10",
        note: "The Bible admits that even faithful believers can walk through a season where someone “walks in darkness and has no light”; when you cannot see, lean wholly on God.",
      },
      {
        ref: "Matthew 26:37–38",
        note: "In Gethsemane, Jesus Himself confessed, “My soul is consumed with sorrow to the point of death”—He does not scold your heaviness; He knows its weight firsthand.",
      },
      {
        ref: "2 Corinthians 7:5–6",
        note: "Even Paul knew seasons of “fears within” and zero rest; “God, who comforts the downcast”, often brings steady help through a loyal friend or caring counselor.",
      },
    ],
    prayer:
      "Lord, everything feels heavy and foggy today, and I barely have words to pray. Please just stay close beside me in this dark season, hold me through one breath at a time, and surround me with patient, wise hands that know how to help. Amen.",
  },
  {
    slug: "infertility-and-miscarriage",
    title: "Infertility & Miscarriage",
    groupId: "sorrow",
    prompt: "When carrying the quiet grief of unanswered longing for a child or pregnancy loss.",
    intro:
      "The ache of infertility or miscarriage often feels deeply hidden because few around you know what to say. Before God, your silent tears and every precious little life you grieve are held with tender honor and never forgotten.",
    keywords: ["infertility", "miscarriage", "pregnancy loss", "childless", "empty arms", "grief"],
    passages: [
      {
        ref: "1 Samuel 1:10–11",
        note: "Hannah carried years of silent ache and “prayed to the LORD and wept with many tears”; God never brushes aside an honest, tear-stained prayer for a child.",
      },
      {
        ref: "2 Samuel 12:22–23",
        note: "David fasted and pleaded yet still lost his infant son; through unbearable sorrow, he rested in the quiet hope of one day going to be with his child again.",
      },
      {
        ref: "Psalms 56:8",
        note: "Not one tear cried behind closed doors vanishes unnoticed; God tenderly gathers them—“Put my tears in Your bottle”—and remembers every chapter of your longing.",
      },
      {
        ref: "Isaiah 56:4–5",
        note: "To those bearing the ache of having no children, God speaks deep dignity: He promises a treasured place in His house and “a name better than that of sons and daughters”.",
      },
      {
        ref: "Luke 1:6–7",
        note: "Zechariah and Elizabeth were “righteous in the sight of God” and still childless for decades—erasing any cruel whisper that infertility is a punishment from heaven.",
      },
      {
        ref: "Romans 8:26",
        note: "When grief runs too deep for spoken sentences, “the Spirit Himself intercedes for us with groans too deep for words”, carrying your unspoken ache straight to the Father.",
      },
    ],
    prayer:
      "Compassionate Father, my heart aches with a sorrow few people see—the longing of empty arms and the grief of what was lost. I place every tear and every tender memory in Your hands; hold us close, heal our deep wounds, and surround us with Your gentle love. Amen.",
  },
  {
    slug: "good-friday-reflection",
    title: "Good Friday & the Cross",
    groupId: "sorrow",
    prompt: "When sitting quietly beneath the cross to remember the suffering and love of Jesus.",
    intro:
      "Before Easter morning dawns comes the solemn hush of Good Friday. Pausing at the foot of the cross lets us face the real weight of human suffering honestly—while gazing at a love willing to carry our deepest wounds as its own.",
    keywords: ["good friday", "cross", "crucifixion", "passion", "sacrifice", "holy week"],
    passages: [
      {
        ref: "Isaiah 53:4–5",
        note: "Jesus did not stand safely outside human pain; “Surely He took on our infirmities and carried our sorrows”, bearing the wounds that open our path to peace.",
      },
      {
        ref: "Psalms 22:1–2",
        note: "From the cross, Jesus prayed this psalm’s piercing cry of abandonment so that no suffering soul would ever have to walk through forsaken darkness alone again.",
      },
      {
        ref: "Zechariah 12:10",
        note: "Gazing upon “the One they have pierced” softens numb hearts into tender repentance and opens the door to a fresh outpouring of grace and prayer.",
      },
      {
        ref: "John 19:28–30",
        note: "Jesus’ final cry, “It is finished”, was not the sigh of defeat—it was the triumphant seal declaring that our debt of sin has been paid in full forever.",
      },
      {
        ref: "Romans 5:8",
        note: "The cross settles every doubt about whether you are loved: God did not wait for us to clean up first—“While we were still sinners, Christ died for us.”",
      },
      {
        ref: "1 Peter 2:24",
        note: "Christ “bore our sins in His body on the tree” to lift the crushing weight of our past and invite us into a healed, righteous new life with Him.",
      },
    ],
    prayer:
      "Lord Jesus, I sit quietly beneath Your cross today, both humbled and deeply moved. Thank You for refusing to abandon me and for carrying my sins and sorrows in Your own body. Teach me to live every day in grateful wonder at such costly love. Amen.",
  },
  {
    slug: "loneliness-in-a-crowd",
    title: "Loneliness in a Crowd",
    groupId: "sorrow",
    prompt: "When surrounded by people, messages, or noise yet feeling deeply unseen and misunderstood.",
    intro:
      "There is a quiet ache sharper than being alone: sitting in a crowded room, office, or busy group chat and still feeling completely unseen. Even in the loudest crowd, there is One who notices every silent movement of your heart.",
    keywords: ["lonely in a crowd", "unseen", "misunderstood", "disconnected", "isolated", "invisible"],
    passages: [
      {
        ref: "Genesis 16:13",
        note: "Pushed to the margins where no one cared, Hagar met the Lord in the desert and named Him “the God who sees me”—nothing about your hidden life escapes His gaze.",
      },
      {
        ref: "Psalms 142:4–5",
        note: "David captures the sting of feeling invisible when “no one cares for my soul”; right in that isolation, he turns to the Lord as his sure refuge and portion.",
      },
      {
        ref: "Proverbs 14:10",
        note: "Scripture gently acknowledges that “The heart knows its own bitterness”—there are quiet rooms inside the soul that only the God who made you fully understands.",
      },
      {
        ref: "Mark 5:30–32",
        note: "Pressed on every side by a noisy crowd, Jesus stopped everything to look for one trembling woman who reached for His cloak—you are never lost in the crowd to Him.",
      },
      {
        ref: "John 1:48",
        note: "Jesus told Nathanael, “I saw you under the fig tree”—in the quiet, unremarkable moments when you think no one notices, He already sees and values you deeply.",
      },
      {
        ref: "2 Timothy 4:16–17",
        note: "Paul knew the sting of standing in a full room where “everyone deserted me”, yet discovered an unshakable companionship: “the Lord stood by me and strengthened me.”",
      },
    ],
    prayer:
      "God who sees me, even with people and voices all around today, my heart feels unseen and strangely distant. Thank You that I am never invisible to You; fill the quiet places no one else can reach, and lead me into honest, caring friendships. Amen.",
  },
  {
    slug: "regret-and-missed-chances",
    title: "Regret & Missed Chances",
    groupId: "sorrow",
    prompt: "When looking back with heartache over closed doors, wrong turns, or years that feel lost.",
    intro:
      "“If only I had chosen differently” can quietly drain the life out of today if we camp in yesterday’s shadows. Yet the God of Scripture is never boxed in by closed doors—He delights in redeeming time we thought was gone forever.",
    keywords: ["regret", "missed chances", "wasted years", "what if", "past choices", "redemption"],
    passages: [
      {
        ref: "Joel 2:25–26",
        note: "God speaks a breathtaking promise over seasons hollowed out by loss or mistake: “I will repay you for the years eaten by locusts”—in His hands, no chapter is beyond rescue.",
      },
      {
        ref: "Ecclesiastes 3:11",
        note: "Even when your story still feels scattered, “He has made everything beautiful in its time”—God is quietly weaving mercy through pieces you cannot yet fit together.",
      },
      {
        ref: "Psalms 90:14–15",
        note: "Moses does not ask to rewind the clock; instead he asks God to “Satisfy us in the morning with Your loving devotion” and match past sorrow with fresh gladness.",
      },
      {
        ref: "Isaiah 46:10",
        note: "Your past detours never caught God off guard or ruined His design; the One who declares the end from the beginning assures us, “My purpose will stand.”",
      },
      {
        ref: "Philippians 3:13–14",
        note: "Paul carried a painful history yet chose one steady posture: “Forgetting what is behind and straining toward what is ahead”, fixing his eyes on God’s calling today.",
      },
      {
        ref: "2 Corinthians 7:10",
        note: "Healthy sorrow before God does not trap you in endless self-reproach; it leads to real renewal and “salvation without regret”, freeing you to walk lightly forward.",
      },
    ],
    prayer:
      "Lord of all my years, my heart aches with regret over chances missed and seasons I wish I could redo. I place my yesterday into Your redeeming hands; heal the sting of what might have been, and give me courage to live today fully with You. Amen.",
  },
  {
    slug: "drifting-friendships",
    title: "Grieving Drifting Friendships",
    groupId: "sorrow",
    prompt: "When once-close friends slowly grow apart through changing seasons, distance, or quiet shifts.",
    intro:
      "Not every friendship ends in a sharp fallout; sometimes life simply carries two people down different roads until messages fade. That quiet loss still hurts, and Scripture helps you honor what was good while releasing it with grace.",
    keywords: ["drifting friends", "growing apart", "old friends", "friendship loss", "distance", "letting go"],
    passages: [
      {
        ref: "Psalms 55:12–14",
        note: "David speaks honestly about the ache of losing “my companion and close friend” with whom he once shared sweet fellowship—God welcomes your grief over changing bonds.",
      },
      {
        ref: "Proverbs 17:17",
        note: "Because “A friend loves at all times”, even when one season closes, this proverb keeps your heart open to give and receive steady, faithful friendship again.",
      },
      {
        ref: "Ecclesiastes 3:1–6",
        note: "Life under heaven moves in chapters—“a time to embrace and a time to refrain from embracing”; recognizing seasonal friendships lets gratitude outlast bitterness.",
      },
      {
        ref: "Acts 15:39–40",
        note: "Even devoted partners like Paul and Barnabas once “parted company” and walked different routes, yet God’s grace continued working fruitfully through both of their lives.",
      },
      {
        ref: "John 15:15",
        note: "When human circles shift with the years, Jesus’ tender words—“I have called you friends”—anchor you in the one friendship that never cools or drifts away.",
      },
      {
        ref: "Romans 12:18",
        note: "You cannot force closeness single-handedly, yet you can release an old friend with peace and blessing, doing your part to “live at peace with everyone”.",
      },
    ],
    prayer:
      "Lord Jesus, my truest Friend, I feel a quiet sadness as a friendship I treasured has slowly drifted apart. Thank You for every good memory we shared; bless my friend on the road they are walking now, and keep my heart gentle, grateful, and open to new community. Amen.",
  },
  {
    slug: "living-and-studying-abroad",
    title: "Living & Studying Abroad",
    groupId: "sorrow",
    prompt: "When navigating a foreign country, language barriers, and the lonely weight of starting over.",
    intro:
      "Studying or building a career far from home asks for far more quiet courage than photos ever show. Through unfamiliar streets, visa stress, and solo evenings, you have never crossed a border beyond God’s faithful presence.",
    keywords: ["studying abroad", "living abroad", "expat", "immigrant", "foreign land", "overseas"],
    passages: [
      {
        ref: "Genesis 28:15",
        note: "On Jacob’s first lonely night far from home, God met him with an unbreakable promise: “I am with you, and I will watch over you wherever you go.”",
      },
      {
        ref: "Jeremiah 29:4–7",
        note: "God invites those living far from home not merely to endure life on pause, but to put down roots, “Seek the prosperity of the city” around them, and pray for it.",
      },
      {
        ref: "Daniel 1:8–9",
        note: "Surrounded by a foreign culture in Babylon, Daniel held fast to his convictions with quiet grace, and “God had granted Daniel favor and compassion” among strangers.",
      },
      {
        ref: "Psalms 139:9–10",
        note: "No time zone or ocean ever puts you out of reach; even “by the farthest sea”, God promises that “Your right hand will hold me fast” every single day.",
      },
      {
        ref: "Acts 17:26–27",
        note: "Your presence in this city at this hour is no accident; God Himself “determined their appointed times and the boundaries of their lands” so you might find Him near.",
      },
      {
        ref: "Hebrews 11:13–16",
        note: "Feeling slightly out of place abroad echoes a deeper truth: all God’s people live as “strangers and exiles on the earth”, journeying toward a lasting heavenly home.",
      },
    ],
    prayer:
      "Father who fills every corner of the earth, living far from home feels heavy and unsteady tonight. Hold my hand in this unfamiliar place, keep my family back home safe in Your care, and bring warm community and quiet strength as I put down roots here. Amen.",
  },
];
