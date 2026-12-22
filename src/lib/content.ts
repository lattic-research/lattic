/**
 * All site copy and survey numbers live here.
 * Survey source: Lattic student research survey,
 * 16 Aug to 16 Sep 2026 (full analysis report, sections 2 to 12).
 */

export const KEY_NUMBERS = [
  { value: "55%", text: "have never started a research project" },
  { value: "80%", text: "are stuck before a mentor can say yes: they don't know who to contact or what to ask" },
  { value: "87%", text: "have no regular research teaching at school" },
  { value: "70%", text: "want hands-on tasks with feedback" },
];

/* ---------- Survey lattice views (dot counts per group; shown as percentages) ---------- */

export type DotGroup = { tone: "mint" | "lilac" | "apricot" | "apricotLight" | "apricotDim" | "faint"; n: number; label: string };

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
    headline: "A third have done research. The biggest group wanted to, and never started.",
    groups: [
      { tone: "mint", n: 66, label: "done or doing a project" },
      { tone: "lilac", n: 18, label: "started and stopped" },
      { tone: "apricot", n: 62, label: "considered it, never started" },
      { tone: "faint", n: 41, label: "never thought it was for them" },
    ],
    answer: "One page a week replaces a big, vague goal, starting with a worked example.",
    note: "Survey question: where are you with research projects?",
  },
  {
    id: "blocks",
    tab: "What blocks them",
    headline: "Four in five don't know who to write to, or what to ask.",
    groups: [
      { tone: "apricot", n: 75, label: "don't know who to contact" },
      { tone: "apricotLight", n: 75, label: "don't know what to ask" },
      { tone: "lilac", n: 25, label: "wrote, and got no response" },
      { tone: "faint", n: 12, label: "no problem, or no answer" },
    ],
    answer: "You're matched with a mentor, and a six-field brief makes your first question specific.",
    note: "Survey question: what is your biggest challenge in connecting with a mentor?",
  },
  {
    id: "contact",
    tab: "Does contacting a mentor help?",
    headline: "Students who had contacted a mentor were 2.4 times as likely to have done research.",
    groups: [
      { tone: "mint", n: 46, label: "contacted a mentor, did research" },
      { tone: "apricotDim", n: 45, label: "contacted a mentor, no research yet" },
      { tone: "mint", n: 20, label: "never contacted one, did research" },
      { tone: "faint", n: 76, label: "never contacted one, no research yet" },
    ],
    answer: "In Week 3 you write your first email to a researcher, and your mentor edits it with you.",
    note: "About half of students who contacted a mentor had done research, against one in five who never did. This shows a link, not proof of cause.",
  },
];

/* ---------- Home: "Sound familiar?" (verbatim survey answers) ---------- */

export const FAMILIAR = [
  { text: "i don't know where to start", who: "Grade 10 student" },
  { text: "Don't know how to start and who to ask and how to write", who: "Grade 11 student" },
  { text: "Access to mentor who can challenge my question and actually identify the flaws.", who: "Grade 10 student" },
];

/* ---------- Home: what makes it different ---------- */

export const DIFFERENT = [
  { title: "No lab needed", text: "Surveys, public datasets, short literature reviews or simple code. All from your desk." },
  { title: "A mentor in your corner", text: "A small pod, matched where possible to a mentor in your field, for all 8 weeks." },
  { title: "Learn it by doing it", text: "Every session has a game, a challenge or a critique. Plus a Paper of the Week: silly, but real." },
];

/* ---------- Quotes: verbatim free-text answers ---------- */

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
    statText: "are stuck before a mentor can say yes",
    detail:
      "Students don't know who to contact (40%) or what to ask (40%). Even among students who have contacted a mentor, 41% still don't know what to ask.",
    answerTitle: "A mentor, and a small pod",
    answer:
      "You don't cold-email strangers from zero. You're placed in a small pod, matched where possible to a mentor in your field, and you stay with them for all 8 weeks.",
    change: "Written feedback on your work, and a mentor who signs off on your question before you start.",
  },
  {
    id: "time",
    tab: "Time and structure",
    stat: "57%",
    statText: "say academic pressure stops them improving",
    detail:
      "87% have no regular research teaching at school, and 42% lose motivation without structure.",
    answerTitle: "One clear step a week",
    answer:
      "Each week starts with a short lesson for the whole cohort, then time with your pod on your own project. Eight fixed steps, from finding a problem to Demo Day.",
    change: "A fixed 8-week rhythm built for Grades 9 to 12.",
  },
  {
    id: "lab",
    tab: "No lab needed",
    stat: "12%",
    statText: "of projects by students who did research used a lab",
    detail:
      "60% report a working school lab, yet engineering, data, literature reviews, surveys and theory made up most real student projects.",
    answerTitle: "Four no-lab project types",
    answer:
      "Run a survey, analyse a public dataset, write a short literature review or do simple computational work. All of them work from home.",
    change: "A real dataset and real figures, no lab required.",
  },
  {
    id: "feedback",
    tab: "Feedback, not lectures",
    stat: "70%",
    statText: "want hands-on tasks with feedback",
    detail:
      "82% prefer learning while doing a project, or a mix of doing and learning first. 52% want help reading papers.",
    answerTitle: "Learn it by doing it",
    answer:
      "Every session has a hands-on activity: games, challenges and critiques.",
    change: "You try every step yourself instead of just watching it.",
  },
];

/* ---------- Program weeks ---------- */

export const WEEKS = [
  { title: "Find a problem", task: "Pick something you've actually noticed, and find a few papers on it.", mentor: "Gives written feedback on whether it can be researched.", output: "A problem and a few papers" },
  { title: "Read a paper", task: "Read one paper properly and pull out what it claims and how it tested it.", mentor: "Gives written feedback on what you caught and what you missed.", output: "Notes on one real paper" },
  { title: "Lock your question", task: "Find the gap, then lock a question and a hypothesis.", mentor: "Signs off on your question, so nobody starts a project they can't finish.", output: "A locked question and hypothesis" },
  { title: "Design your study", task: "Plan how you'll test it: a survey, public data, a short review or simple code.", mentor: "Teaches the session and checks your plan is doable.", output: "A study proposal" },
  { title: "Collect data", task: "Run your survey or pull your dataset.", mentor: "Teaches the session and helps when things get messy.", output: "A real dataset" },
  { title: "Clean and analyze", task: "Tidy your data and find out what it actually says.", mentor: "Checks your analysis and your conclusions.", output: "Results" },
  { title: "Visualize and write", task: "Turn your results into figures and a written draft.", mentor: "Gives written feedback on your draft.", output: "Figures and a written draft" },
  { title: "Demo Day", task: "Give a 5-minute talk on what you found.", mentor: "Mentors and peers score the talks. Everyone who completes Lattic gets a certificate of completion, and only the winners get a certificate of achievement.", output: "A 5-minute talk" },
];

/* ---------- One-page brief examples ---------- */

export const BRIEF_FIELDS = [
  "Question",
  "Why it matters",
  "Two things I already know",
  "How I would test it",
  "What I need",
  "What I would ask a mentor",
];

export const BRIEFS = [
  {
    id: "observe",
    tab: "Observational study, Grade 10",
    fields: [
      "How do afternoon temperatures differ between ground-floor and top-floor classrooms, and how do students rate their focus in each?",
      "Many schools run without cooling in summer, yet timetables rarely account for differences in room heat.",
      "Studies link indoor heat to slower recall, and top-floor concrete roofs absorb more sun.",
      "Log temperature and humidity twice a day in two paired rooms for ten school days, with a short focus check.",
      "One thermometer-hygrometer, a teacher's permission and a spreadsheet.",
      "Is ten days enough to see a pattern, and how should I control for different subjects taught in each room?",
    ],
  },
  {
    id: "data",
    tab: "Open data project, Grade 11",
    fields: [
      "Do Indian cities with more tree cover record lower peak summer temperatures?",
      "Heatwaves are getting longer, and city tree planting is a cheap measure that councils can act on.",
      "Shade and evaporation cool streets, and dense concrete holds heat into the night.",
      "Match public tree-cover estimates with five years of weather station highs for 20 cities and compare.",
      "Two public datasets, a spreadsheet and a free charting tool.",
      "How do I account for cities that are near the coast, since the sea also lowers temperatures?",
    ],
  },
];

/* ---------- Outputs ---------- */

export const OUTPUTS = [
  { title: "A locked question", text: "" },
  { title: "A study proposal", text: "" },
  { title: "A real dataset", text: "" },
  { title: "Figures", text: "" },
  { title: "A written draft", text: "" },
  { title: "A 5-minute talk", text: "" },
];

/* ---------- Mentors ---------- */

export const MENTOR_DOES =
  "About 1 to 1.5 hours a week. In weeks 1 to 3 you give written feedback and sign off on your pod's questions; in weeks 4 to 8 you teach, with a session kit for every lesson.";

export const MENTOR_GETS = [
  "A LinkedIn recommendation.",
  "Written confirmation of your mentorship.",
  "If the pilot goes well, a paid mentor spot in the next cohort.",
];

/* ---------- FAQ ---------- */

export const FAQ = [
  { q: "Who is it for?", a: "Students in Grades 9 to 12, anywhere in India. No experience or contacts needed, just a question you're curious about." },
  { q: "Do I need a lab?", a: "No. Projects are surveys, public datasets, short literature reviews or simple computational work." },
  { q: "How does a week work?", a: "A short lesson for the whole cohort, then time with your pod on your own project, ending with a Paper of the Week." },
  { q: "Who are the mentors?", a: "Undergrad and master's students, matched to your field where possible." },
  { q: "Is it free?", a: "Free to apply. We're working to keep the cohort free or close to it." },
  { q: "Is Lattic part of a university?", a: "No. It's student-run and independent." },
  { q: "Do my parents need to agree?", a: "If you're under 18, yes. We ask for a parent or guardian's email when you sign up, and we only use your details for admissions." },
];

/* ---------- Survey page charts (percent of all respondents unless noted) ---------- */

export type Bar = { label: string; value: number; display?: string; tone?: "apricot" | "lilac" | "mint" | "muted" };

export const CHARTS = {
  segments: [
    { label: "Done or doing a project", value: 35.3, tone: "mint" },
    { label: "Started and stopped", value: 9.6, tone: "lilac" },
    { label: "Considered, never started", value: 33.2, tone: "apricot" },
    { label: "Never occurred to them", value: 21.9, tone: "muted" },
  ] as Bar[],
  improveBarriers: [
    { label: "Academic pressure", value: 56.7, tone: "apricot" },
    { label: "No good resources", value: 52.4, tone: "apricot" },
    { label: "Lose motivation without structure", value: 42.2, tone: "apricot" },
    { label: "Prefer teacher-led learning", value: 30.5, tone: "muted" },
    { label: "No feedback", value: 24.1, tone: "muted" },
    { label: "Never tried", value: 19.8, tone: "muted" },
  ] as Bar[],
  challenge: [
    { label: "Don't know who to contact", value: 40.1, tone: "apricot" },
    { label: "Don't know what to ask", value: 40.1, tone: "apricot" },
    { label: "No response from mentors", value: 13.4, tone: "lilac" },
    { label: "Never faced a problem", value: 4.3, tone: "muted" },
    { label: "Blank or other", value: 2.1, tone: "muted" },
  ] as Bar[],
  outreach: [
    { label: "Contacted mentors several times", value: 23.5, tone: "mint" },
    { label: "Once or twice", value: 25.1, tone: "mint" },
    { label: "Thought about it, never did", value: 34.8, tone: "apricot" },
    { label: "Never considered it", value: 16.6, tone: "muted" },
  ] as Bar[],
  didResearch: [
    { label: "Contacted a mentor", value: 50.5, display: "51%", tone: "apricot" },
    { label: "Never contacted one", value: 20.8, display: "21%", tone: "muted" },
  ] as Bar[],
  methodology: [
    { label: "Not taught at all", value: 48.7, tone: "apricot" },
    { label: "Occasionally", value: 20.3, tone: "apricot" },
    { label: "Only through a club", value: 18.2, tone: "apricot" },
    { label: "In the curriculum", value: 11.8, tone: "mint" },
    { label: "Not sure", value: 1.1, tone: "muted" },
  ] as Bar[],
  projectTypes: [
    { label: "Engineering or building", value: 34.8, tone: "lilac" },
    { label: "Data or computational", value: 27.3, tone: "apricot" },
    { label: "Literature review", value: 25.8, tone: "apricot" },
    { label: "Survey or social science", value: 25.8, tone: "apricot" },
    { label: "Theoretical", value: 24.2, tone: "lilac" },
    { label: "Lab or experiment", value: 12.1, tone: "muted" },
  ] as Bar[],
  features: [
    { label: "Step-by-step start guide", value: 88.8, display: "4.44", tone: "apricot" },
    { label: "Public mentor directory", value: 83.6, display: "4.18", tone: "lilac" },
    { label: "Verified mentor reviews", value: 83.2, display: "4.16", tone: "lilac" },
    { label: "Starter tasks before contacting", value: 81.6, display: "4.08", tone: "lilac" },
    { label: "Peer group", value: 75.6, display: "3.78", tone: "muted" },
  ] as Bar[],
  formats: [
    { label: "Hands-on tasks with feedback", value: 70.1, tone: "apricot" },
    { label: "Live mentor sessions", value: 47.6, tone: "lilac" },
    { label: "Short video lessons", value: 47.1, tone: "muted" },
    { label: "A real project to figure out", value: 42.8, tone: "muted" },
    { label: "Learning alongside peers", value: 40.6, tone: "muted" },
    { label: "Reading guides", value: 29.9, tone: "muted" },
  ] as Bar[],
  skills: [
    { label: "Reading papers", value: 51.9, tone: "apricot" },
    { label: "Framing a research question", value: 49.2, tone: "apricot" },
    { label: "Scientific writing", value: 49.2, tone: "apricot" },
    { label: "Designing a study", value: 46.0, tone: "muted" },
    { label: "Presenting", value: 46.0, tone: "muted" },
    { label: "Research tools", value: 40.6, tone: "muted" },
    { label: "Statistics", value: 35.8, tone: "muted" },
  ] as Bar[],
  methods: [
    { label: "YouTube or online search", value: 57.2, tone: "lilac" },
    { label: "Trial and error", value: 39.6, tone: "muted" },
    { label: "Guides or blogs", value: 35.3, tone: "muted" },
    { label: "Ask seniors or peers", value: 30.5, tone: "muted" },
    { label: "Ask teachers", value: 24.6, tone: "muted" },
    { label: "Don't actively try to improve", value: 21.9, tone: "muted" },
  ] as Bar[],
};
