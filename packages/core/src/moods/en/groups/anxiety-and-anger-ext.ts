import type { MoodDefinition } from "../../types";

/** Extended Group 3: Anxiety, Fear & Pressure (+8) · Group 4: Anger, Conflict & Forgiveness (+7). */
export const ANXIETY_AND_ANGER_EXT: readonly MoodDefinition[] = [
  // === 3. Anxiety, Fear & Pressure (+8) ===
  {
    slug: "exam-and-academic-pressure",
    title: "Exam and Academic Pressure",
    groupId: "anxiety",
    prompt: "When exams loom close, grades weigh heavily, and the fear of falling short clouds your mind.",
    intro:
      "Exam season can quietly convince you that your entire worth fits inside a single score or ranking. Take a slow breath, prepare with honest diligence, and place the outcome in the hands of the God who gives wisdom and loves you far beyond any grade.",
    keywords: ["exams", "studying", "grades", "academic pressure", "test anxiety", "school stress"],
    passages: [
      {
        ref: "Daniel 1:17–20",
        note: "Before a high-stakes royal examination, God Himself gave Daniel and his friends “knowledge and understanding in every kind of literature and wisdom”—invite Him into every hour of study.",
      },
      {
        ref: "Proverbs 2:6–8",
        note: "Clear thinking does not come from sleepless cramming alone; the Lord is the true source of wisdom, guarding the minds and steps of those who walk with integrity.",
      },
      {
        ref: "Psalms 119:97–100",
        note: "When towering study material leaves you feeling overwhelmed, anchoring your heart in God's truth steadies your thoughts and brings deeper clarity than panic ever can.",
      },
      {
        ref: "Luke 12:25–26",
        note: "Jesus asks a grounding question: worrying cannot “add a single hour to his life” or help you recall a single page—lay down anxious spirals and focus calmly on the task right in front of you.",
      },
      {
        ref: "Philippians 1:9–10",
        note: "Paul prays for believers to grow in knowledge and depth of insight to discern what matters most; your studying today shapes far more than a test score—it forms a wise mind.",
      },
      {
        ref: "2 Timothy 2:15",
        note: "God calls you to steady, unashamed diligence offered to Him rather than perfectionism driven by fear of letting people down.",
      },
    ],
    prayer:
      "Lord, the source of all true wisdom, upcoming exams and expectations have left my mind tense and afraid of falling short. Quiet my anxious thoughts, grant me clear focus and recall as I study faithfully, and give me peace to trust You with the results. Amen.",
  },
  {
    slug: "fear-of-missing-out",
    title: "Fear of Missing Out (FOMO)",
    groupId: "anxiety",
    prompt: "When everyone else seems to be moving faster and experiencing more while you fear falling behind.",
    intro:
      "A hurried culture and endless feeds can leave you perpetually restless, as if real life is always happening somewhere else. Slow down for a moment: you do not have to be everywhere or chase every trend to live a full, meaningful life in God.",
    keywords: ["fomo", "fear of missing out", "restless", "hurried", "falling behind", "contentment"],
    passages: [
      {
        ref: "Ecclesiastes 6:9",
        note: "A remarkably modern word of wisdom: “Better what the eye can see than the wandering of desire”—receiving what is actually in your hands brings more joy than chasing endless possibilities.",
      },
      {
        ref: "Psalms 16:5–6",
        note: "When you can truthfully say, “The LORD is my chosen portion and my cup,” the ache of missing out softens because you realize the life God has allotted you is already rich.",
      },
      {
        ref: "Proverbs 27:20",
        note: "The more you scroll and chase the next thing, the hungrier human eyes become; recognizing that bottomless appetite is the first step toward stepping off the treadmill.",
      },
      {
        ref: "Matthew 16:26",
        note: "Jesus cuts straight to the heart of a frantic life: what good does it do to collect every experience the world offers if you lose the quiet peace of your own soul?",
      },
      {
        ref: "John 6:35",
        note: "Every new trend and gathering only eases the restlessness for an hour; deep satisfaction begins when you come to Jesus, who promises, “I am the bread of life.”",
      },
      {
        ref: "1 Corinthians 7:17",
        note: "Rather than nervously tracking everyone else's calendar, Paul invites you to walk faithfully and wholeheartedly in the specific season and assignment the Lord has placed before you today.",
      },
    ],
    prayer:
      "Lord, I keep feeling restless and afraid of missing out, as if everyone else is living a fuller life than mine. Free me from this exhausting rush, open my eyes to the good gifts already in front of me today, and satisfy my hungry heart in You alone. Amen.",
  },
  {
    slug: "quarter-life-and-peer-pressure",
    title: "Peer and Family Expectations",
    groupId: "anxiety",
    prompt: "When peers seem settled and ahead while you feel weighed down by unspoken timelines and family expectations.",
    intro:
      "It is heavy watching friends hit milestones in careers, homes, or marriage while you are still sorting out your next step under the watchful expectations of family. Your life is not running on someone else's clock; your timing rests safely in God's hands.",
    keywords: ["peer pressure", "quarter-life crisis", "family expectations", "timelines", "falling behind", "young adulthood"],
    passages: [
      {
        ref: "Jeremiah 1:6–8",
        note: "Jeremiah hesitated because he felt too young and unprepared, yet God refused to let him hide behind “I am only a child”—your calling is not limited by your age or others' doubts.",
      },
      {
        ref: "Psalms 31:14–15",
        note: "When your timeline looks nothing like your peers', declaring “My times are in Your hands” quiets the panic and reminds you that God has not overlooked your season.",
      },
      {
        ref: "Psalms 139:16",
        note: "Every day of your story was lovingly written in God's book before you even took a breath—you do not need to force yourself into a script designed for someone else.",
      },
      {
        ref: "1 Thessalonians 2:4",
        note: "Trying to satisfy every relative's blueprint and social expectation will drain you dry; genuine freedom begins when your deepest aim is pleasing the God who knows your heart.",
      },
      {
        ref: "1 Corinthians 12:14–18",
        note: "In one body, a foot is never meant to imitate a hand, and God arranges every member by His own wise design—walking a different path from your peers does not make you behind.",
      },
      {
        ref: "Romans 12:6–8",
        note: "Each of us receives different gifts and paces of growth; instead of apologizing for not matching someone else's resume, steward the exact grace God has entrusted to you right now.",
      },
    ],
    prayer:
      "Father, watching my peers move ahead and feeling the weight of family expectations leaves me anxious and discouraged. Release me from the pressure to live by someone else's timeline, anchor me in the truth that my times are in Your hands, and guide my next faithful step. Amen.",
  },
  {
    slug: "imposter-syndrome",
    title: "Imposter Syndrome",
    groupId: "anxiety",
    prompt: "When you secretly doubt your abilities and fear others will discover you are not as capable as they think.",
    intro:
      "Even when real accomplishments sit right in front of you, an inner voice can whisper that you just got lucky and are about to be found out. Many of the people God used most deeply in Scripture felt completely unqualified—true steadiness comes from grace, not pretending.",
    keywords: ["imposter syndrome", "self-doubt", "feeling unqualified", "inadequate", "fraud", "insecurity"],
    passages: [
      {
        ref: "Exodus 4:10–12",
        note: "Moses protested that he was slow of speech and completely unsuited for the role, yet God did not wait for him to feel polished; He promised to walk with him and teach him what to say.",
      },
      {
        ref: "Judges 6:14–16",
        note: "Gideon saw himself as the least member of the weakest clan, and God's reassurance was not flattery about Gideon's resume—it was the unshakable promise, “Surely I will be with you.”",
      },
      {
        ref: "Psalms 18:32–34",
        note: "You do not have to strain to prove you belong in the room; it is God Himself who arms you with strength, steadies your footing on high places, and trains your hands for the work.",
      },
      {
        ref: "2 Corinthians 3:4–6",
        note: "Paul lifts the exhausting burden of self-sufficiency with one liberating truth: “our competence comes from God”—grounded confidence rests in His Spirit, not flawless self-assurance.",
      },
      {
        ref: "1 Corinthians 15:10",
        note: "When you can honestly say, “by the grace of God I am what I am,” you no longer have to fear being exposed, and you are free to work hard with humble courage.",
      },
      {
        ref: "Acts 4:13",
        note: "Peter and John were ordinary, unschooled fishermen, yet their quiet boldness astonished the room for one simple reason: people could tell they had been with Jesus.",
      },
    ],
    prayer:
      "Lord, self-doubt keeps whispering that I do not belong here and that others will soon see through my weaknesses. Free me from the fear of being exposed, remind me that my true competence comes from Your grace, and help me step into today's work with humble confidence. Amen.",
  },
  {
    slug: "anxious-about-the-world",
    title: "Anxious About World News",
    groupId: "anxiety",
    prompt: "When breaking news of wars, economic turmoil, and global crises leaves your spirit heavy with dread.",
    intro:
      "Every glance at the headlines can flood your mind with conflict, disaster, and uncertainty far beyond your reach. Caring deeply about a hurting world does not require letting the news cycle rule your soul—God's throne has never once been shaken.",
    keywords: ["world news", "doomscrolling", "bad news", "global crisis", "turmoil", "war anxiety"],
    passages: [
      {
        ref: "Psalms 112:6–8",
        note: "Scripture paints a steady portrait of a heart anchored in God amid unsettling times: “He does not fear bad news” because his confidence rests securely in the Lord.",
      },
      {
        ref: "Psalms 29:10–11",
        note: "Even above the surging floodwaters of global chaos, the Lord sits enthroned as King forever—and from that unshakable throne He gives His people strength and peace.",
      },
      {
        ref: "Isaiah 40:15–17",
        note: "Empires and crises that look overwhelming on a news screen are no larger than a drop in a bucket before the sovereign greatness of God.",
      },
      {
        ref: "Matthew 24:6–8",
        note: "Jesus told His followers ahead of time about wars, rumors of wars, and upheavals—not to fuel panic, but to steady your heart so you are not alarmed when turmoil strikes.",
      },
      {
        ref: "John 16:33",
        note: "Jesus never pretends the world is safe or calm, yet He gives you a promise stronger than every headline: “take courage; I have overcome the world”!",
      },
      {
        ref: "1 Timothy 2:1–2",
        note: "Instead of spiraling into helpless doomscrolling, Paul shows how to turn headline anxiety into purposeful prayer for leaders and for peaceful, dignified lives across the earth.",
      },
    ],
    prayer:
      "Sovereign Lord, the steady stream of bad news and turmoil around the world has left my heart heavy and unsettled. Guard my mind from fear, teach me when to put down the headlines, and turn my worry into faithful prayer for a hurting world while I rest in Your peace. Amen.",
  },
  {
    slug: "fear-of-change-and-transition",
    title: "Fear of Major Life Transitions",
    groupId: "anxiety",
    prompt: "When leaving familiar places, moving homes, or stepping into an unfamiliar season makes you uneasy.",
    intro:
      "Packing up familiar streets, routines, and friendships naturally stirs a mix of grief and nervous anticipation. Even when the map ahead still feels blank and uncertain, the God who walked faithfully with you in your last chapter is already waiting in the next one.",
    keywords: ["life transitions", "moving", "relocating", "big change", "new chapter", "unknown future"],
    passages: [
      {
        ref: "Genesis 26:2–3",
        note: "When Isaac had to settle as a newcomer in unfamiliar territory, God met him with a simple, sufficient promise: stay where I lead you, and I will be with you and bless you.",
      },
      {
        ref: "Deuteronomy 1:29–31",
        note: "Before stepping into uncharted ground, remember how far God has already carried you—going ahead of you and holding you along the entire road like a father carrying his child.",
      },
      {
        ref: "Isaiah 42:16",
        note: "God understands how disorienting an unfamiliar season feels; He promises to “guide them on unfamiliar paths,” gradually turning dark stretches into light and rough ground into level road.",
      },
      {
        ref: "Psalms 107:4–7",
        note: "When a move or transition leaves you feeling unsettled and uprooted, cry out to the Lord—He delights in guiding wandering feet along a straight path to a place of belonging.",
      },
      {
        ref: "Acts 17:26–27",
        note: "Your new address, season, and borders are never outside God's care; He appoints the times and places where we live so that wherever you unpack, He is right beside you.",
      },
      {
        ref: "Hebrews 11:9–10",
        note: "Abraham lived in tents as a stranger in a new land without losing his footing, because his deepest sense of home rested in the lasting city built by God Himself.",
      },
    ],
    prayer:
      "Faithful God, stepping into this major transition and unfamiliar place fills me with both nerves and longing for what is familiar. Walk ahead of me along paths I have never traveled before, help me settle with courage, and let me sense Your nearness in this new season. Amen.",
  },
  {
    slug: "body-image-and-insecurity",
    title: "Body Image and Insecurity",
    groupId: "anxiety",
    prompt: "When looking in the mirror highlights only flaws and beauty standards leave you uneasy in your own skin.",
    intro:
      "It is painfully easy to grow harsh toward your own body when daily images are endlessly filtered and casual remarks linger for years. Today, step back from the mirror's criticism and look at yourself through the tender eyes of the Creator who formed you on purpose.",
    keywords: ["body image", "appearance", "insecurity", "beauty standards", "self-image", "looks"],
    passages: [
      {
        ref: "Genesis 1:31",
        note: "Right after forming humanity, God looked upon everything He had made and declared it “very good”—your body is not a mistake to despise, but part of His intentional creation.",
      },
      {
        ref: "Isaiah 64:8",
        note: "You were not pieced together carelessly or by accident; every line of who you are bears the thoughtful handiwork of a loving Potter who is also your Father.",
      },
      {
        ref: "Proverbs 31:30",
        note: "Every era's beauty standards shift and fade quickly; the kind of beauty that endures and commands true honor grows from a heart that reveres the Lord.",
      },
      {
        ref: "1 Peter 3:3–4",
        note: "Peter gently lifts your eyes beyond fragile outward styling toward something far more enduring: “the unfading beauty of a gentle and quiet spirit,” which God Himself calls precious.",
      },
      {
        ref: "2 Corinthians 4:7",
        note: "Human bodies are fragile jars of clay marked by imperfections and time, yet God deliberately chooses ordinary vessels like ours to hold His priceless treasure.",
      },
      {
        ref: "Luke 12:22–24",
        note: "Amid relentless worry over appearance and clothing, Jesus gently resets your value: your life and body mean far more than outward packaging, and you are deeply precious to God.",
      },
    ],
    prayer:
      "Creator Father, when I look in the mirror I am often my own harshest critic, weighed down by impossible standards of appearance. Heal the way I see the body You gave me, silence the voice of shame, and grow in me the quiet, unfading beauty that delights Your heart. Amen.",
  },
  {
    slug: "worrying-about-loved-ones",
    title: "Worrying About Loved Ones",
    groupId: "anxiety",
    prompt: "When you ache with worry over the safety and well-being of family or loved ones far from your reach.",
    intro:
      "Loving someone deeply from a distance can make every unanswered call, storm, or health scare feel overwhelming. Your own arms cannot stretch across miles to shield them, yet every prayer reaches the faithful God who is already standing right beside them right now.",
    keywords: ["worrying about family", "loved ones", "safety", "long distance", "parents", "children"],
    passages: [
      {
        ref: "Ezra 8:21–23",
        note: "Facing a dangerous journey with children and families exposed along the road, Ezra humbled himself and prayed for safe passage—and God's gracious hand answered and protected them.",
      },
      {
        ref: "Job 1:5",
        note: "Job could not hover over his grown children every hour, so he rose early and lifted each of them before God by name—turning restless parental worry into steady intercession.",
      },
      {
        ref: "Psalms 121:5–6",
        note: "Distance limits what your hands can do, but it never limits the Lord; He stands as a constant keeper and protective shade beside the people you love day and night.",
      },
      {
        ref: "2 Thessalonians 3:3–5",
        note: "When you cannot shield your loved ones from every hidden danger, rest in this faithful assurance: the Lord Himself will strengthen them, guard them from harm, and steady their hearts.",
      },
      {
        ref: "3 John 1:2–4",
        note: "John's warm blessing to a cherished friend far away gives you simple, tender words to pray over your own family today—asking God for both physical health and a thriving soul.",
      },
      {
        ref: "Colossians 2:5",
        note: "Paul knew the ache of being separated from people he loved deeply: though “absent from you in body, I am present with you in spirit”—love anchored in Christ bridges every mile.",
      },
    ],
    prayer:
      "Merciful Father, my heart feels restless worrying over the safety, health, and peace of the loved ones I cannot physically protect today. I place each of them by name into Your faithful hands; watch over them day and night, and calm my anxious heart as I entrust them to You. Amen.",
  },

  // === 4. Anger, Conflict & Forgiveness (+7) ===
  {
    slug: "toxic-workplace",
    title: "Navigating a Toxic Workplace",
    groupId: "anger-and-forgiveness",
    prompt: "When unfair leadership, office politics, or a hostile work culture leaves you drained and resentful.",
    intro:
      "Walking each day into an environment marked by favoritism, blame-shifting, or harsh management can leave you both angry and exhausted. God sees every quiet act of integrity you offer; He can give you wisdom to guard your heart, hold healthy boundaries, and discern your next step.",
    keywords: ["toxic workplace", "bad boss", "office politics", "hostile coworkers", "work conflict", "unfair work"],
    passages: [
      {
        ref: "Daniel 6:3–5",
        note: "Daniel worked alongside jealous colleagues actively hunting for dirt to ruin him, yet his consistent integrity and trustworthiness left their schemes without a single valid accusation.",
      },
      {
        ref: "Genesis 31:41–42",
        note: "Jacob labored under a manipulative employer who changed his wages ten times, yet God had “seen my affliction and the toil of my hands” and stepped in to defend him and lead him out.",
      },
      {
        ref: "Proverbs 22:24–25",
        note: "Inside a culture fueled by anger and hostility, keeping wise relational boundaries protects you from absorbing the same bitterness and becoming entangled in its habits.",
      },
      {
        ref: "1 Peter 2:18",
        note: "Choosing steady respect and integrity even under unreasonable leadership is never passive weakness—it means refusing to let someone else's harshness dictate your character.",
      },
      {
        ref: "Ephesians 6:6–8",
        note: "When hard work goes overlooked or credit gets taken unfairly, remember you ultimately serve the Lord—and He never misses or forgets a single faithful deed.",
      },
      {
        ref: "Matthew 5:44",
        note: "Praying for difficult coworkers or bosses does not excuse toxic behavior, yet it is Jesus's way of keeping your own heart from being poisoned by daily resentment.",
      },
    ],
    prayer:
      "Lord, the tension and unfairness in my workplace have worn me down and stirred up anger inside me. Guard my heart from turning cynical or absorbing the hostility around me; give me integrity for today, wisdom to set healthy boundaries, and clarity if it is time to move on. Amen.",
  },
  {
    slug: "church-hurt",
    title: "Healing from Church Hurt",
    groupId: "anger-and-forgiveness",
    prompt: "When judgment, hypocrisy, or mistreatment from fellow believers or church leaders has deeply wounded you.",
    intro:
      "Few wounds cut more deeply than being hurt inside the very community meant to feel safe and loving. If church leaders or fellow Christians have failed or wounded you, remember that their brokenness never reflects the tender heart of Jesus toward you.",
    keywords: ["church hurt", "spiritual abuse", "hypocrisy", "wounded by Christians", "pastor hurt", "healing"],
    passages: [
      {
        ref: "Ezekiel 34:11–16",
        note: "When human shepherds wound, neglect, or scatter the flock, God Himself steps forward with a personal promise to seek the hurting, bind up the broken, and strengthen the weak.",
      },
      {
        ref: "Isaiah 42:3",
        note: "If harsh religious judgment has left your faith bruised and barely flickering, hold onto this promise: “A bruised reed He will not break”—Jesus handles tender hearts with unmatched gentleness.",
      },
      {
        ref: "Psalms 146:3–5",
        note: "Even admired human leaders are fragile and capable of failing us; separating your trust in the faithful God from the flaws of mortal people is a vital step toward deep healing.",
      },
      {
        ref: "Matthew 23:2–4",
        note: "Jesus never defended religious hypocrisy or leaders who heap crushing expectations onto others without lifting a finger; He names that pain clearly and stands beside the weary.",
      },
      {
        ref: "John 10:11–14",
        note: "Unlike hired hands who neglect or abandon the flock when things get hard, Jesus declares, “I am the good shepherd”—the One who knows you personally and laid down His life for you.",
      },
      {
        ref: "3 John 1:9–11",
        note: "Even the earliest church had controlling figures like Diotrephes who gossiped and pushed people out; Scripture faces that reality honestly while urging you not to let evil steal what is good.",
      },
    ],
    prayer:
      "Jesus, Good Shepherd, being wounded by people who carry Your name has left me hurting and hesitant to trust again. Come close to bind up this tender place in my heart, help me separate human failure from Your unfailing love, and gently restore my peace in You. Amen.",
  },
  {
    slug: "social-media-comparison",
    title: "Social Media Comparison",
    groupId: "anger-and-forgiveness",
    prompt: "When scrolling through everyone else's highlight reel leaves you feeling envious, small, or discontent.",
    intro:
      "Social feeds stack hundreds of curated highlights side by side, quietly tempting us to measure our messy behind-the-scenes against everyone else's polished stage. Set the screen down for a few minutes and let your eyes and heart rest in the steady gaze of God.",
    keywords: ["social media", "comparison", "scrolling", "envy", "highlight reel", "discontent"],
    passages: [
      {
        ref: "Psalms 119:36–37",
        note: "A timely prayer before unlocking your phone: “Turn my eyes away from worthless things,” keeping your heart anchored in God's life-giving truth instead of restless craving.",
      },
      {
        ref: "Proverbs 13:7",
        note: "Centuries before social media filters existed, Scripture noted an enduring truth: someone can put on a convincing show of wealth while quietly carrying emptiness underneath.",
      },
      {
        ref: "Proverbs 23:17–18",
        note: "Refuse to let envy steal your peace over appearances that flash across your screen; walking faithfully with the Lord secures a future and hope that never disappoints.",
      },
      {
        ref: "2 Corinthians 10:12",
        note: "Paul calls out the quiet trap of measuring ourselves against one another as foolish—every life follows a distinct assignment, and only God's assessment truly counts.",
      },
      {
        ref: "Matthew 6:1–4",
        note: "Jesus invites you off the exhausting stage of public performance and applause into the quiet freedom of living for a Father who sees and delights in what happens in secret.",
      },
      {
        ref: "1 John 2:15–17",
        note: "The cravings of the eyes and the boastful pride of life fade as quickly as yesterday's trending post; what lasts forever is a grounded life devoted to God's will.",
      },
    ],
    prayer:
      "Lord, too much scrolling has left me comparing my life to curated screens and forgetting the real blessings right in front of me. Turn my eyes away from empty appearances, quiet envy in my heart, and help me live freely for Your approval rather than public applause. Amen.",
  },
  {
    slug: "dealing-with-criticism-and-gossip",
    title: "Facing Criticism and Gossip",
    groupId: "anger-and-forgiveness",
    prompt: "When harsh judgment, unfair remarks, or whispers behind your back sting your heart.",
    intro:
      "Learning that people are criticizing you or talking behind your back can both bruise your heart and make you eager to defend yourself at every turn. Pause before chasing every rumor down: your dignity and peace do not belong to the court of human opinion.",
    keywords: ["criticism", "gossip", "rumors", "judged", "backbiting", "unfair talk"],
    passages: [
      {
        ref: "Ecclesiastes 7:21–22",
        note: "Surprisingly honest, liberating counsel: stop straining to weigh every casual remark spoken about you, remembering in humility that we too have spoken carelessly about others.",
      },
      {
        ref: "Proverbs 26:20–22",
        note: "Gossip burns only as long as fresh wood keeps feeding it; refusing to retaliate or pass along biting remarks starves the fire until the conflict finally dies down.",
      },
      {
        ref: "Nehemiah 6:6–9",
        note: "Opponents spread invented rumors to frighten Nehemiah into quitting his calling; he calmly dismissed the lie without taking the bait and prayed, “my God, strengthen my hands.”",
      },
      {
        ref: "1 Corinthians 4:3–5",
        note: "No whisper network or human court holds the final verdict over your life; Paul points you to the Lord, who sees hidden motives clearly and will bring the truth into the light.",
      },
      {
        ref: "Titus 2:7–8",
        note: "The most persuasive response to unfair criticism is rarely a sharp comeback—it is steady integrity and wholesome speech that leave critics with nothing credible to attack.",
      },
      {
        ref: "1 Peter 2:15",
        note: "Continuing to do good while being misjudged takes quiet courage, yet God uses consistent character to silence foolish and uninformed talk far better than defensiveness ever can.",
      },
    ],
    prayer:
      "Lord who knows my heart completely, unfair criticism and whispers behind my back have stung deeply and tempted me to lash back. Strengthen my hands to keep walking in quiet integrity, guard my tongue from fueling gossip, and let me rest securely in Your just verdict. Amen.",
  },
  {
    slug: "impatience-and-daily-irritation",
    title: "Daily Frustration and Short Temper",
    groupId: "anger-and-forgiveness",
    prompt: "When traffic, delays, minor setbacks, and everyday annoyances make you snap over small things.",
    intro:
      "Anger does not always wait for major crises; often it is a slow line, a spilled cup, or a minor delay that makes us snap at the people closest to us. One unhurried breath right now can keep a small inconvenience from hijacking your whole day.",
    keywords: ["impatience", "irritation", "short temper", "annoyed", "frustrated", "daily stress"],
    passages: [
      {
        ref: "Proverbs 25:28",
        note: "Letting every minor delay breach your peace leaves your spirit exposed like a city without walls; small daily acts of self-control guard the tranquility of your soul.",
      },
      {
        ref: "Proverbs 29:11",
        note: "Venting every spark of annoyance feels momentarily relieving yet leaves a trail of regret; wisdom pauses, cools down, and holds back the sharp reply.",
      },
      {
        ref: "Psalms 145:8–9",
        note: "Whenever someone else's slowness or mistake frays your nerves, remember how remarkably patient, gracious, and slow to anger God has been with your own daily stumbles.",
      },
      {
        ref: "Philippians 4:5",
        note: "A crisp reminder in the middle of an aggravating day: let gentle forbearance shine through your tone with everyone, because “The Lord is near”—present right here in this delay.",
      },
      {
        ref: "James 1:26",
        note: "Mature faith shows up less in polished prayers than in whether we can bridle our tongue when small plans fall apart.",
      },
      {
        ref: "2 Peter 1:5–7",
        note: "Self-control and perseverance rarely grow in comfort; every minor delay and daily inconvenience becomes quiet training ground where God shapes kindness in your character.",
      },
    ],
    prayer:
      "Lord, my patience feels paper-thin today, and even tiny delays and frustrations make me quick to snap. Remind me how endlessly patient You are with me, slow down my racing temper, and fill my tone with calm self-control and gentleness in the middle of ordinary friction. Amen.",
  },
  {
    slug: "sharp-disagreements",
    title: "Sharp Disagreements and Polarization",
    groupId: "anger-and-forgiveness",
    prompt: "When debates over beliefs, politics, or choices grow heated, divisive, and hard to listen through.",
    intro:
      "In a deeply polarized world, honest differences quickly escalate into battles where everyone raises their voice and nobody feels heard. You can hold thoughtful convictions without losing respect, humility, or love for the person sitting across from you.",
    keywords: ["disagreements", "polarization", "debates", "division", "arguments", "listening"],
    passages: [
      {
        ref: "Proverbs 18:13",
        note: "The first rule for cooling a heated disagreement: whoever “answers a matter before he hears it” speaks out of haste—truly listening honors the person before you even agree.",
      },
      {
        ref: "Proverbs 20:3",
        note: "Winning an argument at the cost of a relationship is no real victory; genuine honor belongs to the person with enough strength to cool down strife instead of taking every bait.",
      },
      {
        ref: "Romans 14:1–4",
        note: "Paul urges believers to welcome one another across secondary disagreements without contempt or quick judgment, remembering that each person answers first to the Lord.",
      },
      {
        ref: "1 Corinthians 1:10",
        note: "When taking sides threatens to fracture a family or community, Paul calls us back to a deeper bond than any opinion: unity of heart and mind rooted in Christ.",
      },
      {
        ref: "Titus 3:1–2",
        note: "Even amid sharp public or community tensions, followers of Jesus are called to a striking posture: malign no one, refuse quarreling, and extend peaceable gentleness to everyone.",
      },
      {
        ref: "2 Timothy 2:23",
        note: "Not every heated debate deserves your energy; recognizing when an argument only breeds quarreling and choosing to step back is a mark of quiet wisdom.",
      },
    ],
    prayer:
      "God of peace, sharp disagreements around me make it tempting to argue to win, label others, and stop listening. Give me ears eager to understand before I speak, discernment to walk away from needless quarrels, and a gentle spirit that values people above winning a debate. Amen.",
  },
  {
    slug: "releasing-old-grudges",
    title: "Releasing Long-Held Grudges",
    groupId: "anger-and-forgiveness",
    prompt: "When an offense happened years ago yet the anger and ache still weigh heavily on your memory.",
    intro:
      "Carrying a grudge for years is like strapping a pack of stones to your back: the person who hurt you may have moved on long ago while resentment keeps you tethered to the past. Letting go does not minimize what happened; it hands justice to God so your soul can finally walk free.",
    keywords: ["old grudges", "letting go", "long-held anger", "forgiving the past", "unforgiveness", "freedom"],
    passages: [
      {
        ref: "Genesis 41:51–52",
        note: "After years of betrayal and unjust imprisonment, Joseph named his firstborn to mark how God “made me forget all my hardship”—past pain does not have to define the rest of your story.",
      },
      {
        ref: "Proverbs 17:9",
        note: "Replaying an old offense over and over keeps reopening the same wound and driving wedges between hearts; choosing not to keep dredging it up clears room for love and peace.",
      },
      {
        ref: "Psalms 103:10–12",
        note: "God has never repaid us as our sins deserve, removing them as far as the east is from the west—resting in His vast mercy gradually loosens our grip on old debts we still hold.",
      },
      {
        ref: "Matthew 6:14–15",
        note: "Jesus speaks plainly and lovingly: clinging tightly to unforgiveness closes our own hearts to the Father's grace, whereas releasing someone else opens the door to our own healing.",
      },
      {
        ref: "Luke 6:37",
        note: "Stepping down from the judge's bench after years of keeping score feels hard, yet Jesus promises a liberating rhythm: as you forgive and release, your own soul finds release too.",
      },
      {
        ref: "Philemon 1:15–18",
        note: "Paul did not pretend Philemon's past loss was imaginary—he offered to absorb the debt himself so grace could write a new chapter, just as Christ has absorbed our debt so we can let go.",
      },
    ],
    prayer:
      "Merciful Father, I have carried this old grudge for far too many years, and I am tired of letting past hurt hold my heart captive. On my own I struggle to loosen my grip; let the depth of Your forgiveness heal my memory, help me place this debt in Your hands, and let me walk forward free. Amen.",
  },
];
