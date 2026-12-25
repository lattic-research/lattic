/**
 * All site copy and survey numbers live here.
 *
 * Survey rules (from the team's brief): percentages only, worded as "students we surveyed". Never publish how many
 * students answered, and never call it a national survey.
 */

/* ---------- Survey headline numbers ---------- */

export const KEY_NUMBERS = [
  { value: "80%", text: "do not know who to contact or what to ask when they want a research mentor" },
  { value: "65%", text: "are not doing, and have not done, a research project" },
  { value: "55%", text: "have never started a research project" },
  { value: "57%", text: "say academic pressure holds them back" },
  { value: "70%", text: "learn best with hands-on tasks and feedback" },
  { value: "13%", text: "said a mentor never replied" },
];

/* ---------- Home: the problem, in three numbers ---------- */

export const PROBLEM_NUMBERS = [KEY_NUMBERS[0], KEY_NUMBERS[2], KEY_NUMBERS[3]];

/* ---------- Survey dot picture: about one dot for every 1% of the students surveyed ---------- */

export type DotGroup = { tone: "mint" | "sand" | "apricot" | "terracotta" | "apricotDim" | "faint"; dots: number; pct: number; label: string };

export const LATTICE_VIEWS: {
  id: string;
  tab: string;
  headline: string;
  groups: DotGroup[];
  answer: string;
  note: string;
}[] = [
  {
    id: "stand",
    tab: "Where they stand",
    headline: "A third had done research. Another third thought about it and never started.",
    groups: [
      { tone: "mint", dots: 35, pct: 35, label: "done or doing a project" },
      { tone: "sand", dots: 10, pct: 10, label: "started and stopped" },
      { tone: "apricot", dots: 33, pct: 33, label: "considered it, never started" },
      { tone: "faint", dots: 22, pct: 22, label: "never thought it was for them" },
    ],
    answer: "One clear step a week replaces a big, vague goal. Week 1 starts with something you've noticed.",
    note: "Survey question: where are you with research projects?",
  },
  {
    id: "blocks",
    tab: "What blocks them",
    headline: "Most don't know who to write to, or what to ask.",
    groups: [
      { tone: "apricot", dots: 40, pct: 40, label: "don't know who to contact" },
      { tone: "terracotta", dots: 40, pct: 40, label: "don't know what to ask" },
      { tone: "sand", dots: 13, pct: 13, label: "a mentor never replied" },
      { tone: "faint", dots: 7, pct: 6, label: "no problem, or no answer" },
    ],
    answer: "You don't have to find a mentor. Your pod has one, and by week 3 you've turned a topic into a question worth asking.",
    note: "Survey question: what is your biggest challenge in connecting with a mentor? Rounded, so it may not add up to exactly 100%.",
  },
  {
    id: "contact",
    tab: "Does contacting a mentor help?",
    headline: "Students who had contacted a mentor were 2.4 times as likely to have done research.",
    groups: [
      { tone: "mint", dots: 25, pct: 25, label: "contacted a mentor, did research" },
      { tone: "apricotDim", dots: 24, pct: 24, label: "contacted a mentor, no research yet" },
      { tone: "sand", dots: 11, pct: 11, label: "never contacted one, did research" },
      { tone: "faint", dots: 40, pct: 41, label: "never contacted one, no research yet" },
    ],
    answer: "Every pod has a mentor who gives written feedback on your work, all 8 weeks.",
    note: "This shows a link, not proof of cause. Students already doing research also have more reason to write to mentors. Rounded, so it may not add up to exactly 100%.",
  },
];

/* ---------- Home: "Sound familiar?" (word for word survey answers) ---------- */

export const FAMILIAR = [
  { text: "i don't know where to start", who: "Grade 10 student" },
  { text: "Don't know how to start and who to ask and how to write", who: "Grade 11 student" },
  { text: "Access to mentor who can challenge my question and actually identify the flaws.", who: "Grade 10 student" },
];

/* ---------- Home: what makes it different ---------- */

export const DIFFERENT = [
  { title: "No lab needed", text: "A survey, a public dataset, a short literature review or simple code. All from your desk." },
  { title: "A mentor in your corner", text: "You work in a small pod. Your pod's mentor gives you written feedback all 8 weeks." },
  { title: "Learn it by doing it", text: "Every session has a hands-on activity. You try each step instead of just hearing about it." },
];

/* ---------- Quotes: word for word survey answers ---------- */

export const QUOTES = [
  {
    text: "I didn't even know high school students can do research before I found out through a summer program from my peers.",
    who: "Grade 11 student, considered research but never started",
  },
  {
    text: "Access to mentor who can challenge my question and actually identify the flaws.",
    who: "Grade 10 student, has done research",
  },
  {
    text: "I don't know the format and would really like some guidance on what the basic structure in a research project are.",
    who: "Grade 11 student, considered research but never started",
  },
  {
    text: "Not able to figure out where to start from and how to start from and where to show these.",
    who: "Grade 10 student, research had never occurred to them",
  },
  {
    text: "Did not have someone or a platform which could guide and due to lack of resources.",
    who: "Grade 12 student, considered research but never started",
  },
];

/* ---------- Barriers and Lattic's answer ---------- */

export const BARRIERS = [
  {
    id: "mentor",
    tab: "Mentor access",
    stat: "80%",
    statText: "of students we surveyed don't know who to contact or what to ask",
    detail:
      "Only 13% said a mentor never replied. Even among those who had contacted a mentor, 41% still didn't know what to ask.",
    answerTitle: "A mentor, and a small pod",
    answer: "You don't have to email strangers and hope. You join a small pod with a mentor who stays with you for all 8 weeks.",
    change: "You get written feedback every week, and your mentor signs off on your question in week 3.",
  },
  {
    id: "time",
    tab: "Time and structure",
    stat: "57%",
    statText: "of students we surveyed say academic pressure holds them back",
    detail: "87% have no regular research teaching at school, and 42% lose motivation without structure.",
    answerTitle: "One clear step a week",
    answer: "Each week has a live session with the whole cohort, then time with your pod and mentor on your own project.",
    change: "You always know what to do next: eight fixed steps, from finding a problem to Demo Day.",
  },
  {
    id: "lab",
    tab: "No lab needed",
    stat: "12%",
    statText: "of the students we surveyed who had done research used a lab",
    detail: "Building things, data, literature reviews, surveys and theory were all more common than lab work.",
    answerTitle: "Four no-lab project types",
    answer: "Run a survey, analyze a public dataset, write a short literature review or do simple computational work.",
    change: "You collect real data and make real figures from home.",
  },
  {
    id: "feedback",
    tab: "Feedback, not lectures",
    stat: "70%",
    statText: "of students we surveyed learn best with hands-on tasks and feedback",
    detail: "82% prefer learning while doing a project, or a mix of doing and learning first. 52% want help reading papers.",
    answerTitle: "Learn it by doing it",
    answer: "Every session has a hands-on activity, and week 2 is all about reading one real paper properly.",
    change: "You try every step yourself, and someone tells you what to fix.",
  },
];

/* ---------- Program weeks ---------- */

export const WEEKS = [
  { title: "Find a problem", task: "Turn a topic into sharp questions, and find real papers on each one.", mentor: "Gives written feedback on your questions.", output: "Three candidate questions, five papers each" },
  { title: "Read a paper", task: "Read one paper in three passes, until you can explain it.", mentor: "Gives written feedback on your summary.", output: "An annotated paper and a one-page summary" },
  { title: "Lock your question", task: "Find the gap, then lock a question and a hypothesis.", mentor: "Signs off on your question, so nobody starts a project they can't finish.", output: "A locked question and hypothesis" },
  { title: "Design your study", task: "Plan a survey, public data, a short review or simple code. Learn consent, anonymity and keeping personal data out.", mentor: "Gives written feedback on your plan.", output: "A study proposal and timeline" },
  { title: "Collect data", task: "Pilot it first, then run your survey or pull your dataset. Doing a review? Sort papers instead.", mentor: "Gives written feedback on your data.", output: "A real dataset, or screened papers" },
  { title: "Clean and analyze", task: "Tidy your data, pick the test that fits it with our guide, and be honest about what it says.", mentor: "Gives written feedback on your analysis.", output: "A clean dataset and first results" },
  { title: "Visualize and write", task: "Turn your results into figures and a written draft, with your sources cited.", mentor: "Gives written feedback on your draft.", output: "Figures and a written draft" },
  { title: "Demo Day", task: "Give a 5-minute talk on what you found.", mentor: "Mentors and peers score the talks. Standout talks win awards, and everyone who completes Lattic gets a certificate.", output: "A 5-minute talk" },
];

/* ---------- What students leave with ---------- */

export const OUTPUTS = ["A locked question", "A study proposal", "A real dataset", "Figures", "A written draft", "A 5-minute talk"];

/* ---------- Home FAQ. An empty `a` means the short answer is the whole answer. ---------- */

export type FaqArtKind = "who" | "lab" | "week" | "time" | "mentors" | "free" | "seats" | "when" | "finish" | "independent";

export const FAQS: { q: string; short: string; art: FaqArtKind; a: string[]; cta: { label: string; href: string } }[] = [
  {
    q: "Who is it for?",
    short: "Grades 9 to 12.",
    art: "who",
    a: [
      "Any student in Grades 9 to 12 with a question they can't stop thinking about. You don't need experience, contacts or a perfect topic.",
      "Bring the question. We'll help you shape it into something you can actually test.",
    ],
    cta: { label: "Join", href: "/waitlist" },
  },
  {
    q: "Do I need a lab?",
    short: "No. A laptop is plenty.",
    art: "lab",
    a: [
      "Real research doesn't have to happen in a test tube.",
      "Your project will be one of four kinds, all doable from your desk: a survey, an analysis of a public dataset, a short literature review or simple computational work.",
    ],
    cta: { label: "See the weeks", href: "/#program" },
  },
  {
    q: "How does a week work?",
    short: "One live session, then pod time.",
    art: "week",
    a: [
      "Each week has a live session with the whole cohort, then time with your pod and a mentor on your own project.",
      "Every session has something hands-on, and ends with a Paper of the Week: a study that sounds silly but is completely real.",
    ],
    cta: { label: "See the weeks", href: "/#program" },
  },
  {
    q: "How much time does it take?",
    short: "3 to 4 hours a week.",
    art: "time",
    a: [
      "Plan for about 3 to 4 hours a week for 8 weeks. That covers the live session, your pod time and work on your own project.",
      "We know you have school and exams, so the program moves one clear step at a time. We'll share the session day once it's set.",
    ],
    cta: { label: "See the weeks", href: "/#program" },
  },
  {
    q: "Who are the mentors?",
    short: "Undergrad and master's students.",
    art: "mentors",
    a: [
      "Your pod has a mentor who gives you written feedback all 8 weeks and signs off on your question in week 3.",
      "Each week's session is taught by a mentor who knows that topic best, so you'll learn from different people.",
    ],
    cta: { label: "What mentors do", href: "/mentors" },
  },
  {
    q: "Is it free?",
    short: "Yes.",
    art: "free",
    a: [],
    cta: { label: "Join", href: "/waitlist" },
  },
  {
    q: "How many seats are there?",
    short: "Limited.",
    art: "seats",
    a: [],
    cta: { label: "Join", href: "/waitlist" },
  },
  {
    q: "When does it start?",
    short: "April 2027.",
    art: "when",
    a: [
      "The first cohort starts in April 2027 and runs for 8 weeks. Week 8 is Demo Day.",
      "Applications open in January. We'll share the exact start date once it's set.",
    ],
    cta: { label: "Join", href: "/waitlist" },
  },
  {
    q: "What do I have at the end?",
    short: "Real work you made yourself.",
    art: "finish",
    a: [
      "A locked question and proposal, a real dataset, figures, a written draft and a 5-minute talk. Everyone who completes Lattic gets a certificate, and we're still writing down exactly what counts as completing.",
      "We don't promise a published paper or a perfectly finished project. Nobody honest can.",
    ],
    cta: { label: "See the weeks", href: "/#program" },
  },
  {
    q: "Is Lattic part of a university?",
    short: "No. It's student-run.",
    art: "independent",
    a: ["Lattic is independent. It was started by a student, it's run by students, and it isn't affiliated with any university."],
    cta: { label: "Meet the founder", href: "/founder" },
  },
];

/* ---------- Team ---------- */

/** Naman's photo, used on the founder and team pages. Put a portrait in public/ and write its name here, such as "/naman.jpg". */
export const NAMAN_PHOTO = "";

/** Set to false to hide the team page and its links. */
export const TEAM_READY = true;

/** `photo` (a file in public/, about 600 x 750) and `linkedin` are optional. Without a photo the card shows initials. */
export type Person = { name: string; role: string; line: string; photo?: string; linkedin?: string };
export const TEAM: Person[] = [
  { name: "Naman Pareek", role: "Founder", line: "Started Lattic and leads the team.", photo: NAMAN_PHOTO, linkedin: "https://www.linkedin.com/in/naman-pareek-894252331/" },
  { name: "Manas Gakkar", role: "Vice President", line: "Works with Naman to lead Lattic.", linkedin: "https://www.linkedin.com/in/manas-gakkar-366a47309/" },
  { name: "Rayyan", role: "COO", line: "Keeps everything running on time." },
  { name: "Deepanshu Gupta", role: "CTO", line: "Builds and runs the website.", linkedin: "https://www.linkedin.com/in/deepanshugupta30/" },
  { name: "Manan Bhambhani", role: "Head of Marketing", line: "Helps more students hear about Lattic.", linkedin: "https://www.linkedin.com/in/manan-bhambhani-102i29042/" },
  { name: "Ayaan Chawla", role: "Head of Curriculum Design", line: "Shapes what you learn in the 8 weeks.", linkedin: "https://www.linkedin.com/in/ayaan-chawla-428353361/" },
  { name: "Anya Aggarwal", role: "Head of Design", line: "Shapes how Lattic looks.", linkedin: "https://www.linkedin.com/in/anyaaggarwal301009/" },
  { name: "Amika Mittal", role: "Head of Mentor Relations", line: "Finds our mentors and supports them.", linkedin: "https://www.linkedin.com/in/amika-mittal/" },
];

/* ---------- Mentors ---------- */

export const MENTOR_JOBS = [
  ["Every week: give feedback", "Read what your pod made that week, and write back with notes they can use."],
  ["Week 3: sign off", "Approve each question and hypothesis, so nobody starts a project they can't finish."],
  ["Once: teach a session you choose", "Pick the topic you know best. A session kit is ready for every lesson, and each session has a different teacher."],
  ["Week 8: score the talks", "Watch the 5-minute talks at Demo Day and help pick the standouts."],
];

export const MENTOR_GETS = [
  "A LinkedIn recommendation from the founder.",
  "Written confirmation of your mentorship.",
  "If the pilot goes well, a spot as a paid mentor in the next cohort.",
];

/* ---------- Survey page charts (percent of the students we surveyed unless noted) ---------- */

export type Bar = { label: string; value: number; display?: string; tone?: "apricot" | "sand" | "mint" | "muted" };

export const CHARTS = {
  segments: [
    { label: "Done or doing a project", value: 35, tone: "mint" },
    { label: "Started and stopped", value: 10, tone: "apricot" },
    { label: "Considered, never started", value: 33, tone: "apricot" },
    { label: "Never occurred to them", value: 22, tone: "apricot" },
  ] as Bar[],
  improveBarriers: [
    { label: "Academic pressure", value: 57, tone: "apricot" },
    { label: "No good resources", value: 52, tone: "apricot" },
    { label: "Lose motivation without structure", value: 42, tone: "apricot" },
    { label: "Prefer teacher-led learning", value: 31, tone: "muted" },
    { label: "No feedback", value: 24, tone: "muted" },
    { label: "Never tried", value: 20, tone: "muted" },
  ] as Bar[],
  challenge: [
    { label: "Don't know who to contact", value: 40, tone: "apricot" },
    { label: "Don't know what to ask", value: 40, tone: "apricot" },
    { label: "A mentor never replied", value: 13, tone: "sand" },
    { label: "Never faced a problem", value: 4, tone: "muted" },
    { label: "Blank or other", value: 2, tone: "muted" },
  ] as Bar[],
  outreach: [
    { label: "Contacted mentors several times", value: 24, tone: "mint" },
    { label: "Once or twice", value: 25, tone: "mint" },
    { label: "Thought about it, never did", value: 35, tone: "apricot" },
    { label: "Never considered it", value: 17, tone: "apricot" },
  ] as Bar[],
  didResearch: [
    { label: "Contacted a mentor", value: 51, tone: "muted" },
    { label: "Never contacted one", value: 21, tone: "apricot" },
  ] as Bar[],
  methodology: [
    { label: "Not taught at all", value: 49, tone: "apricot" },
    { label: "Occasionally", value: 20, tone: "apricot" },
    { label: "Only through a club", value: 18, tone: "apricot" },
    { label: "In the curriculum", value: 12, tone: "mint" },
    { label: "Not sure", value: 1, tone: "muted" },
  ] as Bar[],
  projectTypes: [
    { label: "Engineering or building", value: 35, tone: "sand" },
    { label: "Data or computational", value: 27, tone: "apricot" },
    { label: "Literature review", value: 26, tone: "apricot" },
    { label: "Survey or social science", value: 26, tone: "apricot" },
    { label: "Theoretical", value: 24, tone: "sand" },
    { label: "Lab or experiment", value: 12, tone: "muted" },
  ] as Bar[],
  features: [
    { label: "Step-by-step start guide", value: 88.8, display: "4.44", tone: "apricot" },
    { label: "Public mentor directory", value: 83.6, display: "4.18", tone: "sand" },
    { label: "Verified mentor reviews", value: 83.2, display: "4.16", tone: "sand" },
    { label: "Starter tasks before contacting", value: 81.6, display: "4.08", tone: "sand" },
    { label: "Peer group", value: 75.6, display: "3.78", tone: "apricot" },
  ] as Bar[],
  formats: [
    { label: "Hands-on tasks with feedback", value: 70, tone: "apricot" },
    { label: "Live mentor sessions", value: 48, tone: "sand" },
    { label: "Short video lessons", value: 47, tone: "muted" },
    { label: "A real project to figure out", value: 43, tone: "muted" },
    { label: "Learning alongside peers", value: 41, tone: "apricot" },
    { label: "Reading guides", value: 30, tone: "muted" },
  ] as Bar[],
  skills: [
    { label: "Reading papers", value: 52, tone: "apricot" },
    { label: "Framing a research question", value: 49, tone: "apricot" },
    { label: "Scientific writing", value: 49, tone: "apricot" },
    { label: "Designing a study", value: 46, tone: "muted" },
    { label: "Presenting", value: 46, tone: "apricot" },
    { label: "Research tools", value: 41, tone: "apricot" },
    { label: "Statistics", value: 36, tone: "muted" },
  ] as Bar[],
  methods: [
    { label: "YouTube or online search", value: 57, tone: "sand" },
    { label: "Trial and error", value: 40, tone: "muted" },
    { label: "Guides or blogs", value: 35, tone: "muted" },
    { label: "Ask seniors or peers", value: 31, tone: "muted" },
    { label: "Ask teachers", value: 25, tone: "muted" },
    { label: "Don't actively try to improve", value: 22, tone: "muted" },
  ] as Bar[],
};
