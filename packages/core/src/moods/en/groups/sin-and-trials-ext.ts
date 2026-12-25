import type { MoodDefinition } from "../../types";

/** Group 5 extension: Sin, Temptation & Repentance (8) · Group 6 extension: Exhaustion, Illness & Trials (7). */
export const SIN_AND_TRIALS_EXT: readonly MoodDefinition[] = [
  // === 5. Sin, Temptation & Repentance — extension (8) ===
  {
    slug: "phone-and-social-media-addiction",
    title: "Phone and social media addiction",
    groupId: "temptation-and-repentance",
    prompt: "When your hand reaches for your screen on autopilot and endless scrolling leaves your mind hollow.",
    intro:
      "A phone is only a tool, yet algorithms and mindless scrolling can quietly turn it into the master of your hours and attention. Scripture invites you to reclaim your gaze, recover inner stillness, and set your mind on what truly nourishes your soul.",
    keywords: ["phone addiction", "social media", "doomscrolling", "screen time", "distraction", "self-control"],
    passages: [
      {
        ref: "1 Corinthians 6:12",
        note: "Not every permitted app or feed actually builds your life up; Paul draws a clear, liberating line by resolving to “not be mastered by anything” that steals his freedom.",
      },
      {
        ref: "Ecclesiastes 1:8",
        note: "Long before infinite feeds existed, Scripture diagnosed restless scrolling: “the eye is not satisfied with seeing, nor the ear content with hearing”—more content only deepens the ache.",
      },
      {
        ref: "Psalms 119:37",
        note: "A brief prayer for the exact moment your thumb hovers over the screen: ask God to “Turn my eyes away from worthless things” and wake your heart up through His word.",
      },
      {
        ref: "Proverbs 4:25–27",
        note: "With hundreds of notifications pulling your attention sideways, wisdom practices fixing your eyes straight ahead on what matters most and stepping away from habits that drain your soul.",
      },
      {
        ref: "Colossians 3:1–2",
        note: "Breaking free from screens is more than putting the phone down; it is deliberately lifting your mind toward things above instead of letting the daily feed dictate your mood.",
      },
      {
        ref: "1 Thessalonians 4:11",
        note: "In a noisy online culture driven by outrage and constant commentary, Paul commends a quieter ambition: living peacefully, minding your own affairs, and working faithfully with your hands.",
      },
    ],
    prayer:
      "Lord, I confess that I have let my phone and social media steal far too much of my time, sleep, and peace of mind. Teach me steady self-control, turn my eyes away from empty noise, and help me live fully present before You today. Amen.",
  },
  {
    slug: "breaking-addiction",
    title: "Breaking free from addiction",
    groupId: "temptation-and-repentance",
    prompt: "When a compulsive habit has tightened its grip and you long to break its chains for good.",
    intro:
      "Addiction always promises brief relief while quietly stripping away your freedom and peace. You are not doomed to carry the label of defeat forever; the rescuing power of Jesus is stronger than any chain, and real recovery begins with one honest step into His light today.",
    keywords: ["addiction", "recovery", "freedom", "compulsive habits", "sobriety", "breaking chains"],
    passages: [
      {
        ref: "John 8:34–36",
        note: "Jesus names the painful reality of addiction plainly as slavery, yet follows it with an unshakable promise: when the Son breaks your chains, you are “free indeed” and welcomed as family.",
      },
      {
        ref: "Romans 6:12–14",
        note: "Because you live under grace rather than mere willpower, sin no longer holds legal authority over your body; each day you can actively offer yourself back to God as alive in Him.",
      },
      {
        ref: "Psalms 107:13–16",
        note: "When a cry for help rises from the darkest, most trapped place, the Lord Himself steps in—He “broke away their chains” and shattered iron bars that felt impossible to escape.",
      },
      {
        ref: "Proverbs 4:14–15",
        note: "Real recovery requires practical boundaries, not just good intentions: steer completely clear of the paths and triggers that feed the habit instead of testing how close you can walk.",
      },
      {
        ref: "Titus 2:11–14",
        note: "God's grace never excuses destructive patterns; instead, it patiently trains you to renounce enslaving cravings, grow in self-control, and live clean as someone redeemed for His own.",
      },
      {
        ref: "Ephesians 4:22–24",
        note: "Lasting change happens from the inside out: not merely white-knuckling behavior, but laying aside the old way of life, letting God renew your mind, and stepping into the new self.",
      },
    ],
    prayer:
      "Lord Jesus, my Deliverer, I admit I cannot break the chains of this addiction on my own strength. Step into my weakness, renew my mind day by day, give me wisdom to avoid old triggers, and lead me into the real freedom You purchased for me. Amen.",
  },
  {
    slug: "perfectionism",
    title: "Letting go of perfectionism",
    groupId: "temptation-and-repentance",
    prompt: "When you punish yourself over every flaw and feel like nothing you do is ever enough.",
    intro:
      "Perfectionism often disguises itself as high standards, yet underneath it drains your joy and turns you into your own harshest judge. God's grace releases you from the crushing demand to be flawless so you can breathe, grow humbly, and rest in His unconditional love.",
    keywords: ["perfectionism", "self-criticism", "never enough", "grace", "pressure", "high expectations"],
    passages: [
      {
        ref: "Psalms 103:13–14",
        note: "God looks at your limits with the tenderness of a compassionate father; He never demands superhuman performance from you because He is always mindful that “we are dust” and fragile.",
      },
      {
        ref: "Galatians 3:2–3",
        note: "If your whole walk with God began as a pure gift of the Spirit, why slip back into exhausting self-effort—trying to earn through flawless performance what grace already gave?",
      },
      {
        ref: "Ephesians 2:8–9",
        note: "God's acceptance is a gift, never a trophy won by an unblemished record; receiving salvation by grace frees you from both anxious striving and crushing self-condemnation.",
      },
      {
        ref: "2 Corinthians 4:7",
        note: "God intentionally places His treasure inside fragile “jars of clay” so that your cracks and limits become the very places where His surpassing power shines most clearly.",
      },
      {
        ref: "Ecclesiastes 7:20",
        note: "Scripture offers a deeply grounding realism for perfectionists: not a single righteous person on earth does good without ever stumbling—you are allowed to be human and still growing.",
      },
      {
        ref: "Isaiah 42:3",
        note: "While you may feel ready to snap at yourself over one mistake, the Savior is remarkably gentle: “A bruised reed He will not break” and He will never snuff out your flickering hope.",
      },
    ],
    prayer:
      "Father, I am worn out from holding myself to merciless standards and tearing myself down over every flaw. Teach me to rest in Your grace, remember I am only a fragile jar of clay, and receive Your gentle love without trying to earn it. Amen.",
  },
  {
    slug: "judgmental-spirit",
    title: "Overcoming a judgmental spirit",
    groupId: "temptation-and-repentance",
    prompt: "When you catch yourself criticizing others harshly and realizing your heart lacks grace.",
    intro:
      "It is effortless to spot every flaw in the people around us while overlooking the blind spots inside our own hearts. Recognizing a critical spirit is already a quiet work of God's grace—inviting you off the judge's bench and back into humility and mercy.",
    keywords: ["judgmental", "critical spirit", "harshness", "pride", "mercy", "compassion"],
    passages: [
      {
        ref: "Matthew 7:1–5",
        note: "Jesus holds up an honest mirror: before rushing to fix the tiny speck in someone else's eye, pause and deal squarely with the heavy beam clouding your own vision.",
      },
      {
        ref: "Romans 14:10–13",
        note: "Every one of us will stand before God to answer for our own life; remembering you are not your neighbor's judge quiets contempt and redirects your energy toward helping others flourish.",
      },
      {
        ref: "James 2:12–13",
        note: "Since you rely on God's generous mercy every single day, extend that same measure to the people around you, holding fast to the liberating truth that “Mercy triumphs over judgment” every time.",
      },
      {
        ref: "Luke 18:9–14",
        note: "The Pharisee's self-congratulating prayer exposes how measuring ourselves against someone else's faults quietly breeds pride—while humble honesty before God brings true peace.",
      },
      {
        ref: "Proverbs 21:2",
        note: "Our own viewpoint almost always looks right from where we stand, yet only the Lord sees the full story and weighs the hidden motives inside every human heart.",
      },
      {
        ref: "Zechariah 7:9–10",
        note: "Rather than nursing harsh assumptions or cold resentment toward others, God calls His people to pair true fairness with genuine loving devotion and everyday compassion.",
      },
    ],
    prayer:
      "Lord, forgive me for how quickly I judge, criticize, and hold others to a harsher standard than I want for myself. Soften my proud heart, keep me mindful of the mercy You have shown me, and teach me to look at people with Your compassion. Amen.",
  },
  {
    slug: "people-pleasing",
    title: "Breaking free from people-pleasing",
    groupId: "temptation-and-repentance",
    prompt: "When every decision revolves around avoiding disapproval and chasing human applause.",
    intro:
      "Living to keep everyone impressed is an exhausting race with no finish line: one compliment lifts you high, and one cold glance ruins your entire day. Scripture calls you off the stage of performance into the deep freedom of living for an audience of One.",
    keywords: ["people-pleasing", "approval", "fear of man", "validation", "insecurity", "authenticity"],
    passages: [
      {
        ref: "Matthew 6:1–4",
        note: "Doing good to be noticed earns only fleeting applause; genuine freedom begins when you are deeply content knowing your Father sees every quiet act done in secret.",
      },
      {
        ref: "1 Thessalonians 2:4",
        note: "Paul kept his integrity steady by settling one question first: his life and words were aimed not at winning human applause, but at pleasing the God who examines the heart.",
      },
      {
        ref: "John 12:42–43",
        note: "Even leaders who truly believed in Jesus stayed silent out of fear of social rejection; craving human approval more than God's approval quietly suffocates courage and faith.",
      },
      {
        ref: "2 Corinthians 10:17–18",
        note: "Polishing your image or chasing self-promotion can never settle your soul; the only approval that truly endures is the commendation that comes from the Lord Himself.",
      },
      {
        ref: "Isaiah 51:12–13",
        note: "God asks a clarifying question that breaks the spell of fear: why tremble over the shifting opinions of mortal people who wither like grass when the Creator Himself comforts you?",
      },
      {
        ref: "Proverbs 27:21",
        note: "Just as fire tests silver and gold, “a man is tested by the praise accorded him”—how you handle flattery reveals whether your heart is anchored in God or hooked on applause.",
      },
    ],
    prayer:
      "Father who sees in secret, I am exhausted from shaping my life around other people's reactions and approval. Free me from the fear of disapproval, anchor my identity in Your love, and give me quiet courage to live sincerely for You alone. Amen.",
  },
  {
    slug: "materialism-and-overspending",
    title: "Materialism and compulsive spending",
    groupId: "temptation-and-repentance",
    prompt: "When impulse buying tries to fill an inner emptiness and what you own never feels enough.",
    intro:
      "The thrill of a new purchase fades fast, leaving behind heavier bills and the same restless void underneath. Scripture does not despise earthly goods, yet it exposes the mirage of materialism so your heart can recover simple contentment and lasting richness toward God.",
    keywords: ["materialism", "overspending", "impulse buying", "greed", "contentment", "shopping"],
    passages: [
      {
        ref: "Luke 12:16–21",
        note: "The wealthy landowner kept building bigger barns to secure his comfort, yet Jesus warns that piling up possessions while growing poor toward God is the deepest kind of folly.",
      },
      {
        ref: "Haggai 1:5–6",
        note: "The prophet captures compulsive consumption with startling clarity: eating without satisfaction, wearing more without warmth, and earning wages only to drop them into “a bag pierced through” that never holds.",
      },
      {
        ref: "Proverbs 23:4–5",
        note: "Do not burn out your health and peace chasing wealth; material riches are famously fleeting, sprouting wings and vanishing before your eyes just when you think you hold them.",
      },
      {
        ref: "1 John 2:15–17",
        note: "Every craving of the eyes and pride in what we own is already fading like yesterday's trend, while a life rooted in God's will remains steady and meaningful forever.",
      },
      {
        ref: "Mark 4:18–19",
        note: "Jesus compares the deceitfulness of wealth and craving for more things to thorns that slowly wrap around God's word and choke the life and fruitfulness out of your heart.",
      },
      {
        ref: "Psalms 49:16–17",
        note: "Do not feel small or envious when others display lavish lifestyles; nobody carries a single possession out of this world, so your worth can never be measured by what you buy.",
      },
    ],
    prayer:
      "Lord, I confess I often reach for shopping and new things hoping they will quiet my restlessness, yet they only leave me emptier. Teach me wise stewardship, heal my craving for more, and satisfy my heart with simple contentment in You. Amen.",
  },
  {
    slug: "keeping-commitments",
    title: "Repenting of broken promises",
    groupId: "temptation-and-repentance",
    prompt: "When you have failed to keep your word and want to rebuild honesty and reliability.",
    intro:
      "Keeping promises is easy when nothing gets in the way, yet real integrity is forged when honoring your word costs you something. If you have broken a commitment to God or to someone counting on you, do not hide in embarrassment—own it honestly, make what amends you can, and rebuild trust one faithful step at a time.",
    keywords: ["broken promises", "keeping commitments", "integrity", "trustworthiness", "honesty", "reliability"],
    passages: [
      {
        ref: "Psalms 15:1–5",
        note: "One unmistakable mark of someone walking closely with God is speech backed by action: honoring a costly oath even when circumstances shift, and standing steady in quiet integrity.",
      },
      {
        ref: "Ecclesiastes 5:4–5",
        note: "Scripture warns against making impulsive promises in an emotional moment and then dragging your feet; pausing to weigh your words is far wiser than pledging what you fail to deliver.",
      },
      {
        ref: "Deuteronomy 23:21–23",
        note: "A commitment freely spoken carries real weight before God, inviting you to treat every promise seriously and promptly follow through on what you still owe.",
      },
      {
        ref: "Proverbs 25:14",
        note: "A vivid picture of empty promises: someone who talks big about generosity yet never delivers is like “clouds and wind without rain” over dry ground, leaving others disappointed.",
      },
      {
        ref: "James 5:12",
        note: "Trustworthiness never needs dramatic oaths to sound convincing; build a simple, honest rhythm where your yes truly means yes and your no truly means no.",
      },
      {
        ref: "2 Corinthians 1:17–20",
        note: "We learn reliability by looking at the faithful God we follow; because every promise of God is steady in Christ, His people are called to leave fickle, half-hearted words behind.",
      },
    ],
    prayer:
      "Faithful God, I am sorry for the times I spoke too quickly and failed to keep my commitments to You and to others. Give me the humility to own my failures honestly, repair what I can, and become a person whose word can be trusted. Amen.",
  },
  {
    slug: "grumbling-and-complaining",
    title: "Overcoming a complaining heart",
    groupId: "temptation-and-repentance",
    prompt: "When irritation slips easily into grumbling and discontent blinds you to daily grace.",
    intro:
      "Complaining often starts as harmless venting, yet left unchecked it turns into a gray lens that dims every good gift right in front of you. Noticing that restless habit is a gracious turning point—an invitation to pause, retrain your eyes on gratitude, and let peace reshape your words.",
    keywords: ["complaining", "grumbling", "ingratitude", "discontent", "thankfulness", "attitude"],
    passages: [
      {
        ref: "Philippians 2:14–16",
        note: "In a culture fueled by constant griping and cynicism, doing your daily work without complaining or arguing makes your life shine unmistakably bright like a star in the dark.",
      },
      {
        ref: "1 Corinthians 10:10–11",
        note: "Paul recalls Israel's grumbling in the wilderness as a sobering reminder: chronic complaining is never neutral—it quietly erodes trust in the God who has already carried us this far.",
      },
      {
        ref: "Luke 17:15–19",
        note: "Ten lepers were healed on the same road, yet only one turned back to fall at Jesus' feet in thanks; it is startlingly easy to enjoy God's gifts while forgetting to thank the Giver.",
      },
      {
        ref: "Deuteronomy 8:10–14",
        note: "Ingratitude does not only appear in hard times—it sneaks in during comfort too, which is why Moses urges God's people to pause and bless Him so familiarity never breeds amnesia.",
      },
      {
        ref: "Ecclesiastes 7:10",
        note: "Nostalgia that sighs, “Why were the old days better than these?” only feeds present discontent; true wisdom stays awake to the grace God is placing in your hands right now.",
      },
      {
        ref: "Lamentations 3:39–40",
        note: "Instead of endlessly faulting circumstances or nursing quiet bitterness, the prophet invites us to pause, honestly examine our own hearts, and turn freshly back toward the Lord.",
      },
    ],
    prayer:
      "Gracious Father, I realize how quickly frustration turns into complaining on my lips while gratitude fades into the background. Forgive my forgetful heart, open my eyes to the quiet mercies around me today, and teach me to speak with thankfulness. Amen.",
  },

  // === 6. Exhaustion, Illness & Trials — extension (7) ===
  {
    slug: "workplace-burnout",
    title: "Workplace burnout and relentless overwork",
    groupId: "trials",
    prompt: "When deadlines, overtime, and hustle pressure have left your mind and body running on fumes.",
    intro:
      "Hustle culture whispers that your worth rises and falls with your inbox and output. Yet God never designed you to be a machine grinding nonstop; the rhythm of rest He built into creation is a liberating reminder that you are a beloved child, not a slave to your job.",
    keywords: ["workplace burnout", "overwork", "hustle culture", "work stress", "Sabbath", "rest"],
    passages: [
      {
        ref: "Deuteronomy 5:12–15",
        note: "God ties Sabbath rest directly to freedom from slavery in Egypt: slaves are forced to produce without stopping, while God's freed people are commanded to lay their work down and breathe.",
      },
      {
        ref: "Ecclesiastes 2:22–24",
        note: "Working so anxiously that your mind still spins through the night empties life of joy; Scripture invites you to step back and receive simple meals and daily work as God's gift.",
      },
      {
        ref: "Exodus 23:12",
        note: "Six days for faithful labor and one full day to cease and be refreshed—God built this boundary into the week to protect your body, relationships, and spirit from burning out.",
      },
      {
        ref: "Mark 2:27",
        note: "Jesus reminds us that “The Sabbath was made for man, not man for the Sabbath”—true rest is not a prize you have to earn by finishing every task, but a gift created for your good.",
      },
      {
        ref: "Matthew 14:22–23",
        note: "Even with urgent crowds still pressing in, Jesus deliberately dismissed everyone and climbed the mountainside alone to pray; stepping away from endless demands is wise, not selfish.",
      },
      {
        ref: "Hebrews 4:9–11",
        note: "Deep recovery takes more than a free weekend; it comes from entering God's rest—releasing the exhausting pressure to prove your value through nonstop productivity.",
      },
    ],
    prayer:
      "Lord, the nonstop cycle of deadlines and pressure at work leaves my mind racing even after hours. Remind me that my worth rests in Your love rather than my productivity, and give me courage to guard the healthy rhythm of rest You designed for me. Amen.",
  },
  {
    slug: "chronic-illness-and-pain",
    title: "Living with chronic illness and lingering pain",
    groupId: "trials",
    prompt: "When an ongoing condition or quiet daily pain wears down your body and endurance.",
    intro:
      "Unlike a brief illness that resolves in a week, chronic pain drains your energy and patience quietly day after day, often in ways others cannot see. Scripture never minimizes bodily suffering, yet it places beside you a Savior acquainted with pain who sustains you through every long stretch.",
    keywords: ["chronic illness", "chronic pain", "ongoing sickness", "endurance", "invisible illness", "hope"],
    passages: [
      {
        ref: "Mark 5:25–29",
        note: "Twelve years of bleeding, exhausting treatments, and growing worse—the story of this woman shows Jesus understands the quiet weariness of long, stubborn suffering and meets you with compassion.",
      },
      {
        ref: "Psalms 6:2–4",
        note: "When frailty and aching bones leave his soul deeply shaken, David does not pretend to be fine; he brings his raw cry straight to the Lord and leans on His loving devotion.",
      },
      {
        ref: "Psalms 119:50",
        note: "Even while pain has not lifted yet, the psalmist holds onto a quiet anchor inside affliction: “Your promise has given me life” and keeps his weary spirit breathing each day.",
      },
      {
        ref: "Isaiah 53:3–5",
        note: "The Savior does not watch your bodily suffering from a comfortable distance; acquainted with grief and infirmity Himself, He enters deeply into the ache you carry.",
      },
      {
        ref: "Job 19:25–27",
        note: "At the lowest point of his wasting body, Job lifts his eyes beyond physical decay to a sturdy hope: his Redeemer lives, and one day his own eyes will behold God.",
      },
      {
        ref: "2 Corinthians 5:1–5",
        note: "Paul speaks honestly about groaning under the burdens of our fragile earthly tent, while pointing ahead to the eternal dwelling God is preparing where pain will never enter.",
      },
    ],
    prayer:
      "Lord, living with lingering illness and daily pain wears down both my body and my spirit. Stay close to me on the long, unseen days, comfort me with Your life-giving promises, and anchor my heart in the hope that my Redeemer lives. Amen.",
  },
  {
    slug: "business-failure-and-debt",
    title: "Business failure and financial collapse",
    groupId: "trials",
    prompt: "When a venture collapses, hard-earned capital is gone, and crushing debt feels overwhelming.",
    intro:
      "Watching years of effort unravel while debts pile up brings a painful mix of grief, fear, and shame. Yet losing a business does not mean losing your dignity or your future; God specializes in starting fresh from the very little that remains in your hands.",
    keywords: ["business failure", "bankruptcy", "financial collapse", "debt", "rebuilding", "starting over"],
    passages: [
      {
        ref: "2 Kings 4:1–7",
        note: "When creditors threatened to take everything and only a single small jar of oil remained, God began right there—multiplying what little was left to settle the debt and sustain the home.",
      },
      {
        ref: "Job 1:20–22",
        note: "Losing his livelihood in a single devastating day, Job grieved openly without putting on a brave mask—yet even amid total financial ruin, he refused to let go of God.",
      },
      {
        ref: "Nehemiah 2:17–18",
        note: "Nehemiah faced the burned ruins honestly instead of hiding in despair, then leaned on God's gracious hand and rallied weary hearts with a simple resolve: “Let us start rebuilding” together.",
      },
      {
        ref: "Luke 5:4–6",
        note: "After toiling through an entire night with empty nets, Simon was exhausted and discouraged; daring to launch out again at Jesus' word turned a fruitless failure into an unexpected new chapter.",
      },
      {
        ref: "Hebrews 10:32–34",
        note: "Early believers endured the painful loss of their property without losing heart, because they knew their most valuable and permanent possession could never be wiped out by crisis.",
      },
      {
        ref: "Philippians 3:7–9",
        note: "Financial loss stings deeply, yet Paul steadies your perspective: no balance sheet of gains and losses can ever outweigh the unshakable worth of knowing and belonging to Christ.",
      },
    ],
    prayer:
      "Lord, watching my business collapse and facing this heavy debt leaves me anxious, humbled, and unsure where to turn. Guard me from despair, grant me clear wisdom and integrity to face every obligation honestly, and walk with me as I rebuild. Amen.",
  },
  {
    slug: "spiritual-dryness",
    title: "Seasons of spiritual dryness",
    groupId: "trials",
    prompt: "When you keep showing up in prayer and Scripture, yet your heart feels parched and numb.",
    intro:
      "There are seasons when you have not wandered from God—you still read, pray, and gather faithfully—yet inside feels like cracked earth devoid of warm emotion. Dryness does not mean your faith is dying; often it is the quiet winter where your roots grow deeper into God's faithfulness than feelings alone could reach.",
    keywords: ["spiritual dryness", "dry season", "numb faith", "dark night", "perseverance", "walking by faith"],
    passages: [
      {
        ref: "Isaiah 50:10",
        note: "Spoken directly to faithful believers walking in darkness with no felt light: do not manufacture fake sparks—simply trust in the name of the Lord and lean steadily on your God.",
      },
      {
        ref: "Psalms 143:6–8",
        note: "David refuses to fake enthusiasm; he stretches out honest hands admitting his soul thirsts “like a parched land” while waiting quietly for fresh reminders of God's love in the morning.",
      },
      {
        ref: "Hosea 6:1–3",
        note: "Pressing on to know the Lord through dry stretches is never wasted; Scripture promises His coming is as certain as sunrise and refreshing as spring showers soaking dry soil.",
      },
      {
        ref: "Ezekiel 37:1–6",
        note: "Even when your inner life feels as lifeless as a valley of very dry bones, one breath from the Spirit of God is enough to awaken fresh vitality where nothing seemed able to grow.",
      },
      {
        ref: "2 Corinthians 5:7",
        note: "Warm emotions are a lovely gift, yet they were never meant to be the foundation of faith; this season trains you to “walk by faith, not by sight” or shifting feelings.",
      },
      {
        ref: "Jude 1:20–21",
        note: "When spiritual feelings run low, stay anchored in simple, steady rhythms: keep building up your faith, praying in the Spirit, and remaining quietly inside God's unchanging love.",
      },
    ],
    prayer:
      "Lord, my soul feels dry and numb right now even though I still want to follow You faithfully. Keep me from mistaking quiet feelings for Your absence; deepen my roots in Your faithfulness, and refresh my parched heart in Your good time. Amen.",
  },
  {
    slug: "unanswered-prayer",
    title: "Walking through unanswered prayer",
    groupId: "trials",
    prompt: "When your earnest, heartfelt prayer receives a no, a closed door, or a different answer than hoped.",
    intro:
      "Few things test trust more deeply than praying with all your heart for something good and receiving a painful no or an unexpected turn. Jesus Himself and some of Scripture's most faithful people stood in that exact place—and discovered that God's love never shrinks when His answer differs from ours.",
    keywords: ["unanswered prayer", "God said no", "closed doors", "surrender", "God's will", "trusting God"],
    passages: [
      {
        ref: "Luke 22:41–44",
        note: "In Gethsemane, Jesus Himself pleaded for the cup to pass before surrendering, “not My will, but Yours be done”—and though the cup stayed, heaven sent an angel to strengthen Him.",
      },
      {
        ref: "Deuteronomy 3:23–28",
        note: "Moses begged to cross into the Promised Land and heard a firm no, yet God still let him see the beauty from the mountain and gave him purposeful work strengthening Joshua.",
      },
      {
        ref: "Daniel 3:17–18",
        note: "Facing the furnace, three faithful friends trusted God's power to rescue them while anchoring their devotion even deeper: “even if He does not” answer as hoped, they would stay loyal.",
      },
      {
        ref: "2 Samuel 12:16–23",
        note: "David fasted and wept with all his heart, yet when the answer came back no, he refused to collapse into bitterness; he rose, worshiped in God's house, and stepped forward.",
      },
      {
        ref: "Acts 16:6–10",
        note: "The Spirit twice closed good ministry doors Paul prayed to walk through—not because God ignored him, but to redirect his steps toward a wider calling in Macedonia.",
      },
      {
        ref: "John 13:7",
        note: "A gentle word from Jesus to carry when a prayer's outcome makes no sense today: “You do not realize now what I am doing, but later you will understand” as the full picture unfolds.",
      },
    ],
    prayer:
      "Loving Father, I confess my heart aches when the prayer I poured myself into has been met with a no or a closed door. Strengthen me as You strengthened Your Son, help me surrender into Your wiser will, and keep my trust steady until I understand. Amen.",
  },
  {
    slug: "retirement-and-new-seasons",
    title: "Retirement and finding purpose in later years",
    groupId: "trials",
    prompt: "When you step away from decades of work and wonder what meaning this next chapter holds.",
    intro:
      "Leaving a career that shaped your days for decades can feel unexpectedly disorienting, as if your usefulness has ended. In God's kingdom, retirement is never being put on a shelf—it is a shift into a rich new season of wisdom, mentoring, prayer, and blessing the generations coming behind you.",
    keywords: ["retirement", "new season", "purpose", "mentoring", "later years", "legacy"],
    passages: [
      {
        ref: "Numbers 8:24–26",
        note: "Even in ancient Israel, God set an age for Levites to retire from heavy physical duty while remaining deeply needed to assist and guide their brothers—changing roles never means becoming irrelevant.",
      },
      {
        ref: "Joshua 14:10–12",
        note: "At eighty-five, Caleb refused to live only in old memories; he stepped forward with fresh vision asking to “give me this hill country” and showing faith still welcomes bold new chapters.",
      },
      {
        ref: "Luke 2:36–38",
        note: "At eighty-four, Anna lived a vibrant, deeply purposeful life of worship, steady prayer, and sharing hope about the Savior with everyone longing for redemption.",
      },
      {
        ref: "Titus 2:2–3",
        note: "Paul places high value on older men and women: your hard-won steadiness, dignity, faith, and practical wisdom make you an irreplaceable teacher of what is good for younger generations.",
      },
      {
        ref: "Psalms 71:14–16",
        note: "A slower pace in later years opens precious space to cultivate lasting hope and tell the story of God's faithfulness across all the decades He has carried you.",
      },
      {
        ref: "2 Timothy 2:2",
        note: "The skills, lessons, and quiet faith you gathered over a lifetime are not meant to sit idle; this season lets you invest them into faithful people who will carry the torch forward.",
      },
    ],
    prayer:
      "Lord, thank You for walking beside me through all my working years. As I step into retirement and a new rhythm of life, show me fresh ways to serve, keep my spirit hopeful and fruitful, and use my life to bless the generations coming after me. Amen.",
  },
  {
    slug: "facing-surgery-or-diagnosis",
    title: "Before surgery or a scary diagnosis",
    groupId: "trials",
    prompt: "When you are waiting on daunting test results or preparing to be wheeled into an operating room.",
    intro:
      "The hours spent awaiting a biopsy result or preparing for surgery can stretch endlessly while fear sketches worst-case scenarios. Right when you feel most vulnerable in a hospital gown, the Maker who wove your body together is right beside you, holding every heartbeat and tomorrow in His steady hands.",
    keywords: ["surgery", "diagnosis", "medical test", "hospital", "fear of illness", "peace"],
    passages: [
      {
        ref: "Isaiah 38:1–5",
        note: "After hearing a frightening medical verdict, King Hezekiah turned to the wall and wept honestly in prayer—and the Lord responded tenderly that He had heard his prayer and seen every tear.",
      },
      {
        ref: "Psalms 31:14–16",
        note: "When doctors and tests cannot yet answer every question, declaring “My times are in Your hands” places each scan, procedure, and tomorrow safely inside God's sovereign care.",
      },
      {
        ref: "Deuteronomy 33:27",
        note: "As you lie down for anesthesia or feel your heart racing with dread, remember the eternal God is your shelter and “underneath are the everlasting arms” holding you fast.",
      },
      {
        ref: "Psalms 139:15–16",
        note: "Nothing inside your body is a surprise to your Creator; He wove your frame together in secret and knew every single one of your days before the first one began.",
      },
      {
        ref: "Mark 5:35–36",
        note: "Right as dreaded news arrived and threatened to crush a father's hope, Jesus turned immediately and spoke a steady anchor into the panic: “Do not be afraid; just believe” in Me.",
      },
      {
        ref: "1 Peter 4:19",
        note: "In the uncertainty of waiting rooms and hospital halls, the calmest step you can take is entrusting both your body and your soul to your faithful Creator who never abandons His own.",
      },
    ],
    prayer:
      "Creator God, You hold my very breath and every day of my life. My heart feels anxious facing this diagnosis and procedure; please hold me in Your everlasting arms, guide the doctors with steady wisdom, and quiet my spirit with Your deep peace. Amen.",
  },
];
