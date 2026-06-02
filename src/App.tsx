import { useEffect, useMemo, useState, type CSSProperties, type ReactNode } from "react";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BarChart3,
  Bell,
  BookOpen,
  CalendarDays,
  Calculator,
  Camera,
  Check,
  CheckCircle2,
  ChevronRight,
  CircleUserRound,
  ClipboardCheck,
  CloudOff,
  Download,
  Eye,
  EyeOff,
  FileText,
  GraduationCap,
  Headphones,
  HelpCircle,
  Home,
  Languages,
  Leaf,
  Lightbulb,
  LockKeyhole,
  LogIn,
  Mic,
  MoreHorizontal,
  Pencil,
  Plus,
  Printer,
  RefreshCw,
  RotateCcw,
  School,
  Send,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  UserRoundCheck,
  Wifi,
  X,
} from "lucide-react";

type Locale = "en" | "mr" | "hi";
type Role = "teacher" | "student" | "headmaster";
type Scenario = "fractions" | "reading";
type SubjectId = "marathi" | "english" | "hindi" | "mathematics" | "evs-1" | "evs-2";
type LearningQuestion = {
  id: string;
  dimension: string;
  text: string;
  type: string;
  color: string;
};
type WorkflowScreen = "capture" | "lesson-map" | "assessment" | "questions";
type SubjectDraft = {
  evidence: { voice: boolean; board: boolean; type: boolean };
  typedNote: string;
  resumeAt: WorkflowScreen;
};
type PreparedCheck = {
  id: string;
  subjectId: SubjectId;
  subject: string;
  lesson: string;
  scenario: Scenario;
  issued: string;
  delivery: string;
  questionCount: number;
  responseCount: number;
};
type SupportTask = {
  id: string;
  subjectId: SubjectId;
  subject: string;
  lesson: string;
  scenario: Scenario;
  insight: string;
};
type GroupActionStatus = "planned" | "completed";
type ReviewSample = {
  id: string;
  roll: string;
  name: string;
  studentId: string;
  question: string;
  dimension: string;
  answer: string;
  confidence: string;
};
type DiagnosisGroup = {
  id: string;
  title: string;
  count: number;
  color: string;
  detail: string;
  evidence: string;
  action: string;
  learners: string[];
  level?: string;
  handled?: boolean;
  peerTeacher?: boolean;
};
type DiagnosisProfile = {
  title: string;
  needSupport: number;
  assessed: number;
  takeaway: string;
  note: string;
  priorityGroupId: string;
  groups: DiagnosisGroup[];
  longitudinal: string;
};
type LearnerHistoryRequest = {
  key: string;
  label: string;
  subjectId: SubjectId;
  groupId?: string;
  backScreen: string;
};
type LearnerHistoryProfile = {
  key: string;
  name: string;
  roll: string;
  studentId: string;
  subjectId: SubjectId;
  groupId: string;
  groupTitle: string;
  lesson: string;
  privateNote: string;
  currentSignal: string;
  timeline: Array<{ date: string; check: string; issue: string; action: string; tone: string }>;
  evidence: Array<{ question: string; answer: string; note: string; tone: string }>;
  strengths: string[];
  supportNeed: string;
  recommendedMove: string;
  recentChecks?: Array<{ date: string; subject: string; score: number; outOf: number; note: string; tone: string }>;
  longitudinal?: string;
  attendance?: { rate: string; missed: string; insight: string };
};
type MarathiActionOption = {
  id: string;
  title: string;
  mode: string;
  summary: string;
  why: string;
  deliverable: string;
  kind?: "activity" | "reteach" | "resource" | "peer" | "independent";
  materials?: string[];
  previewTitle?: string;
  resourceDescription?: string;
  timeline: Array<{ time: string; title: string; text: string; color: string }>;
};
type RecheckGroupPlan = {
  groupId: string;
  question: string;
  format: string;
  checkFor: string;
};
type LocalizedText = Record<Locale, string>;
type RemediationReminder = {
  id: string;
  subjectId: SubjectId;
  groupId: string;
  subject: LocalizedText | string;
  lesson: LocalizedText | string;
  groupTitle: LocalizedText | string;
  actionTitle: LocalizedText | string;
  slot: LocalizedText | string;
  learners: number;
  tone: string;
  status: "upcoming" | "done";
};

const seededRemediationReminders: RemediationReminder[] = [
  {
    id: "reminder-marathi-inference",
    subjectId: "marathi",
    groupId: "mr-inference",
    subject: { en: "Marathi · Sulabhbharati", mr: "मराठी · सुलभभारती", hi: "मराठी · सुलभभारती" },
    lesson: "पाठ · आंब्याचे रोप",
    groupTitle: { en: "Needs proof from the story", mr: "गोष्टीतील पुरावा जोडायला मदत हवी", hi: "कहानी से प्रमाण जोड़ने में सहायता" },
    actionTitle: { en: "15-minute evidence-prompt routine", mr: "१५ मिनिटांचा पुरावा-संकेत सराव", hi: "१५ मिनट का प्रमाण-संकेत अभ्यास" },
    slot: { en: "Tomorrow · 10:30 AM", mr: "उद्या · १०:३०", hi: "कल · १०:३०" },
    learners: 11,
    tone: "rose",
    status: "upcoming",
  },
  {
    id: "reminder-math-misconception",
    subjectId: "mathematics",
    groupId: "math-misconception",
    subject: { en: "Mathematics", mr: "गणित", hi: "गणित" },
    lesson: { en: "Lesson · Comparing unit fractions", mr: "धडा · एकक अपूर्णांक तुलना", hi: "पाठ · इकाई भिन्नों की तुलना" },
    groupTitle: { en: "The larger denominator misconception", mr: "मोठा हर म्हणजे मोठा भाग असा गैरसमज", hi: "बड़ा हर यानी बड़ा भाग वाली गलतफहमी" },
    actionTitle: { en: "10-minute same-whole paper-circle activity", mr: "१० मिनिटांची समान पूर्ण कागदी वर्तुळ कृती", hi: "१० मिनट की समान पूर्ण कागजी गोला गतिविधि" },
    slot: { en: "Tomorrow · after lunch", mr: "उद्या · जेवणानंतर", hi: "कल · भोजन के बाद" },
    learners: 8,
    tone: "amber",
    status: "upcoming",
  },
  {
    id: "reminder-marathi-sequence",
    subjectId: "marathi",
    groupId: "mr-sequence",
    subject: { en: "Marathi · Sulabhbharati", mr: "मराठी · सुलभभारती", hi: "मराठी · सुलभभारती" },
    lesson: "पाठ · आंब्याचे रोप",
    groupTitle: { en: "Events are in the wrong order", mr: "घटना योग्य क्रमात लावायला मदत हवी", hi: "घटनाओं का क्रम गड़बड़ है" },
    actionTitle: { en: "5-minute event-card catch-up", mr: "५ मिनिटांची घटना-कार्ड उजळणी", hi: "५ मिनट का घटना-कार्ड दोहराव" },
    slot: { en: "Friday · next Marathi period", mr: "शुक्रवार · पुढचा मराठी तास", hi: "शुक्रवार · अगला मराठी पीरियड" },
    learners: 9,
    tone: "indigo",
    status: "upcoming",
  },
];

const copy = {
  en: {
    teacher: "Teacher",
    student: "Student",
    headmaster: "Headmaster",
    synced: "Synced",
    offline: "Offline mode",
    queued: "Queued for sync",
    back: "Back",
    continue: "Continue",
    confirm: "Confirm & save",
    edit: "Edit",
    delete: "Delete",
    approve: "Approve questions",
    print: "Print answer sheets",
    board: "Read or write questions",
    scan: "Scan notebooks",
    review: "Review uncertain reads",
    diagnose: "View diagnosis",
    generate: "Generate a 5-minute check",
    ownQuestions: "Use my own questions",
    assign: "Assign practice",
    explain: "Explain this",
    listen: "Listen",
    done: "Mark complete",
    needsHelp: "Need help",
    parentMode: "Parent companion",
    dashboard: "Learning pulse",
    intervention: "Early intervention",
    assessment: "Assessment balance",
    home: "Home",
    diary: "Teaching Diary",
    privateInsights: "Private insights",
    insights: "Insights",
    reminders: "Reminders",
    classLabel: "Class 5 · Mathematics",
    schoolName: "Z P School Bhor",
  },
  mr: {
    teacher: "शिक्षक",
    student: "विद्यार्थी",
    headmaster: "मुख्याध्यापक",
    synced: "सिंक झाले",
    offline: "ऑफलाइन मोड",
    queued: "सिंकसाठी जतन केले",
    back: "मागे",
    continue: "पुढे",
    confirm: "पुष्टी करा व जतन करा",
    edit: "बदला",
    delete: "हटवा",
    approve: "प्रश्न मंजूर करा",
    print: "उत्तरपत्रिका प्रिंट करा",
    board: "प्रश्न वाचा किंवा फळ्यावर लिहा",
    scan: "वह्या स्कॅन करा",
    review: "अस्पष्ट उत्तरे तपासा",
    diagnose: "निदान पहा",
    generate: "५ मिनिटांची चाचणी तयार करा",
    ownQuestions: "माझे प्रश्न वापरा",
    assign: "सराव पाठवा",
    explain: "समजावून सांगा",
    listen: "ऐका",
    done: "पूर्ण झाले",
    needsHelp: "मदत हवी आहे",
    parentMode: "पालक साथी",
    dashboard: "शिक्षणाचा आढावा",
    intervention: "लवकर मदत",
    assessment: "मूल्यमापन संतुलन",
    home: "मुख्यपृष्ठ",
    diary: "अध्यापन दैनंदिनी",
    privateInsights: "खाजगी निरीक्षणे",
    insights: "निरीक्षणे",
    reminders: "स्मरणपत्रे",
    classLabel: "इयत्ता ५ वी · गणित",
    schoolName: "जि. प. शाळा भोर",
  },
  hi: {
    teacher: "शिक्षक",
    student: "विद्यार्थी",
    headmaster: "प्रधानाध्यापक",
    synced: "सिंक हो गया",
    offline: "ऑफलाइन मोड",
    queued: "सिंक के लिए सहेजा",
    back: "पीछे",
    continue: "आगे",
    confirm: "पुष्टि करें और सहेजें",
    edit: "बदलें",
    delete: "हटाएं",
    approve: "प्रश्न मंजूर करें",
    print: "उत्तर पत्रक प्रिंट करें",
    board: "प्रश्न पढ़ें या बोर्ड पर लिखें",
    scan: "कॉपी स्कैन करें",
    review: "अस्पष्ट उत्तर जांचें",
    diagnose: "विश्लेषण देखें",
    generate: "५ मिनट की जांच बनाएं",
    ownQuestions: "अपने प्रश्न उपयोग करें",
    assign: "अभ्यास भेजें",
    explain: "समझाएं",
    listen: "सुनें",
    done: "पूरा हुआ",
    needsHelp: "मदद चाहिए",
    parentMode: "अभिभावक साथी",
    dashboard: "सीखने का सार",
    intervention: "समय पर सहायता",
    assessment: "मूल्यांकन संतुलन",
    home: "होम",
    diary: "शिक्षण डायरी",
    privateInsights: "निजी संकेत",
    insights: "जानकारी",
    reminders: "रिमाइंडर",
    classLabel: "कक्षा ५ · गणित",
    schoolName: "जि. प. विद्यालय भोर",
  },
} as const;

const roleNarratives: Record<Role, { eyebrow: string; title: string; text: string; points: string[] }> = {
  teacher: {
    eyebrow: "Introducing MARG",
    title: "Know who needs help, why, and what to do next.",
    text: "Misconception Analysis and Remediation Guide helps teachers turn everyday classroom evidence into targeted, teacher-approved support.",
    points: ["Capture the lesson", "Check understanding", "Diagnose patterns", "Plan support"],
  },
  student: {
    eyebrow: "Aditi's learning path",
    title: "No extra noise. Just the help you need today.",
    text: "MARG turns the teacher's diagnosis into focused practice a child can actually finish: one resource, one short check, one home activity when needed.",
    points: ["APAAR-linked login", "Teacher-assigned actions", "DIKSHA plus paper fallback", "Parent companion mode"],
  },
  headmaster: {
    eyebrow: "School support layer",
    title: "Spot learning risks early. Support teachers better.",
    text: "MARG gives school leaders a calm view of learning gaps, teacher action status, assessment balance and verified barriers, while keeping sensitive detail guarded.",
    points: ["Learning pulse by class", "Teacher action tracker", "Assessment balance nudges", "Guarded learner cases"],
  },
};

const roleIntroCards: Record<Role, { label: string; title: string; text: string }> = {
  teacher: {
    label: "MARG · MISCONCEPTION ANALYSIS AND REMEDIATION GUIDE",
    title: "Classroom evidence → targeted remediation",
    text: "Built for large, multilingual, paper-first classrooms where every answer should lead to a useful next step.",
  },
  student: {
    label: "STUDENT MODULE · APAAR-LINKED",
    title: "Teacher support, continued at home",
    text: "Aditi sees only the actions meant for her: visual recap, quick practice, homework and parent help.",
  },
  headmaster: {
    label: "HEADMASTER MODULE · SCHOOL-LEVEL VIEW",
    title: "Patterns first. Names only when needed.",
    text: "Leaders coordinate support without exposing private teacher notes or making unsupported inferences.",
  },
};

const teacherFeatureFlow = [
  "Capture lesson evidence from board, voice or text",
  "Generate balanced, editable learning checks",
  "Scan notebooks with teacher review",
  "Find misconceptions, prerequisite gaps and attendance signals",
  "Assign activities, peer help, DIKSHA or parent companion tasks",
  "Keep RAI guardrails: approval, privacy and no unsupported labels",
];

const subjectIds: SubjectId[] = ["marathi", "english", "hindi", "mathematics", "evs-1", "evs-2"];

const questionDimensions: Record<SubjectId, Array<{ label: string; color: string }>> = {
  marathi: [
    { label: "Recall", color: "indigo" },
    { label: "Vocabulary", color: "amber" },
    { label: "Sequence", color: "teal" },
    { label: "Inference", color: "rose" },
    { label: "Expression", color: "violet" },
  ],
  english: [
    { label: "Comprehension", color: "indigo" },
    { label: "Vocabulary", color: "amber" },
    { label: "Sequence", color: "teal" },
    { label: "Language use", color: "rose" },
    { label: "Expression", color: "violet" },
  ],
  hindi: [
    { label: "Comprehension", color: "indigo" },
    { label: "Vocabulary", color: "amber" },
    { label: "Sequence", color: "teal" },
    { label: "Inference", color: "rose" },
    { label: "Expression", color: "violet" },
  ],
  mathematics: [
    { label: "Recall", color: "indigo" },
    { label: "Representation", color: "amber" },
    { label: "Conceptual", color: "teal" },
    { label: "Application", color: "rose" },
    { label: "Reasoning", color: "violet" },
  ],
  "evs-1": [
    { label: "Recall", color: "indigo" },
    { label: "Classification", color: "amber" },
    { label: "Cause-effect", color: "teal" },
    { label: "Application", color: "rose" },
    { label: "Reflection", color: "violet" },
  ],
  "evs-2": [
    { label: "Recall", color: "indigo" },
    { label: "Map reading", color: "amber" },
    { label: "Application", color: "teal" },
    { label: "Spatial reasoning", color: "rose" },
    { label: "Representation", color: "violet" },
  ],
};

const subjectQuestionBanks: Record<SubjectId, Record<string, LearningQuestion[]>> = {
  marathi: {
    "पाठ · आंब्याचे रोप": [
      { id: "Q1", dimension: "Recall", text: "अनयाने कोणते रोप लावले?", type: "उताऱ्यातील माहिती", color: "indigo" },
      { id: "Q2", dimension: "Vocabulary", text: "उताऱ्यातील ‘जोपासना’ या शब्दाचा अर्थ लिहा.", type: "संदर्भानुसार अर्थ", color: "amber" },
      { id: "Q3", dimension: "Sequence", text: "रोप लावणे, पाणी घालणे आणि सावली मिळणे या घटना योग्य क्रमाने लिहा.", type: "घटनाक्रम", color: "teal" },
      { id: "Q4", dimension: "Inference", text: "शाळेत जाण्यापूर्वी अनयाने रोपाला पाणी का घातले? उताऱ्यातील पुराव्याच्या आधारे लिहा.", type: "पुराव्यावर आधारित अनुमान", color: "rose" },
      { id: "Q5", dimension: "Expression", text: "तुम्ही एखादे रोप लावले तर त्याची जोपासना कशी कराल? दोन वाक्ये लिहा.", type: "स्वतःची अभिव्यक्ती", color: "violet" },
    ],
    "पाठ · नदीचे गाणे": [
      { id: "Q1", dimension: "Recall", text: "कवितेत नदी कुठून कुठे वाहत जाते?", type: "कवितेतील माहिती", color: "indigo" },
      { id: "Q2", dimension: "Vocabulary", text: "‘झुळझुळ’ या शब्दातून कोणता आवाज सूचित होतो?", type: "शब्दछटा", color: "amber" },
      { id: "Q3", dimension: "Sequence", text: "डोंगर, गाव आणि समुद्र हे नदीच्या प्रवासानुसार योग्य क्रमाने लिहा.", type: "प्रवासाचा क्रम", color: "teal" },
      { id: "Q4", dimension: "Inference", text: "कवीने नदीला आनंदी म्हटले आहे असे तुम्हाला का वाटते?", type: "काव्यात्मक अनुमान", color: "rose" },
      { id: "Q5", dimension: "Expression", text: "नदी बोलू शकली तर ती गावातील मुलांना काय सांगेल? दोन वाक्ये लिहा.", type: "सर्जनशील लेखन", color: "violet" },
    ],
    "पाठ · छोटासा बहाद्दर": [
      { id: "Q1", dimension: "Recall", text: "गोष्टीतील मुलाने कोणत्या प्रसंगी धाडस दाखवले?", type: "उताऱ्यातील माहिती", color: "indigo" },
      { id: "Q2", dimension: "Vocabulary", text: "‘बहाद्दर’ या शब्दाचा समानार्थी शब्द लिहा.", type: "शब्दसंग्रह", color: "amber" },
      { id: "Q3", dimension: "Sequence", text: "धोक्याची जाणीव होणे, मदत करणे आणि सर्वांनी कौतुक करणे या घटना क्रमाने लिहा.", type: "घटनाक्रम", color: "teal" },
      { id: "Q4", dimension: "Inference", text: "मुलाने भीती असूनही मदत करण्याचा निर्णय का घेतला?", type: "पात्राचा हेतू", color: "rose" },
      { id: "Q5", dimension: "Expression", text: "धाडस आणि बेपर्वाई यांत काय फरक आहे? दोन वाक्यांत लिहा.", type: "विचार मांडणी", color: "violet" },
    ],
  },
  english: {
    "Unit · The Little Plant": [
      { id: "Q1", dimension: "Comprehension", text: "What grew from the seed after it received water and sunlight?", type: "Literal comprehension", color: "indigo" },
      { id: "Q2", dimension: "Vocabulary", text: "Choose the correct meaning of ‘sprout’: a new shoot, a dry leaf, or a deep root.", type: "Meaning in context", color: "amber" },
      { id: "Q3", dimension: "Sequence", text: "Arrange these in order: seed, sprout, little plant.", type: "Sequence words", color: "teal" },
      { id: "Q4", dimension: "Language use", text: "Complete the sentence: First Ria planted the seed. Then she ______ it.", type: "Sentence completion", color: "rose" },
      { id: "Q5", dimension: "Expression", text: "Write one sentence explaining why a young plant needs care.", type: "Short written response", color: "violet" },
    ],
    "Unit · Be a Good Listener": [
      { id: "Q1", dimension: "Comprehension", text: "Write any two actions that show good listening.", type: "Literal comprehension", color: "indigo" },
      { id: "Q2", dimension: "Vocabulary", text: "What does ‘attentive’ mean? Choose: listening carefully, speaking loudly, or working quickly.", type: "Meaning in context", color: "amber" },
      { id: "Q3", dimension: "Sequence", text: "Number these classroom instructions in the order the teacher gave them.", type: "Listening sequence", color: "teal" },
      { id: "Q4", dimension: "Language use", text: "Complete the advice: When someone is speaking, I should ______.", type: "Sentence completion", color: "rose" },
      { id: "Q5", dimension: "Expression", text: "Write one example of how good listening helps your group work better.", type: "Applied response", color: "violet" },
    ],
    "Unit · The Golden Touch": [
      { id: "Q1", dimension: "Comprehension", text: "What happened whenever the king touched an object?", type: "Literal comprehension", color: "indigo" },
      { id: "Q2", dimension: "Vocabulary", text: "In the story, what does ‘greedy’ mean?", type: "Meaning in context", color: "amber" },
      { id: "Q3", dimension: "Sequence", text: "Arrange the events: the wish was granted, food turned to gold, the king regretted his wish.", type: "Story sequencing", color: "teal" },
      { id: "Q4", dimension: "Language use", text: "Complete the sentence using ‘because’: The king became unhappy because ______.", type: "Sentence construction", color: "rose" },
      { id: "Q5", dimension: "Expression", text: "What lesson did the king learn? Answer in one or two sentences.", type: "Theme response", color: "violet" },
    ],
  },
  hindi: {
    "पाठ · ईमानदार बालक": [
      { id: "Q1", dimension: "Comprehension", text: "बालक को रास्ते में क्या मिला?", type: "पाठ से जानकारी", color: "indigo" },
      { id: "Q2", dimension: "Vocabulary", text: "‘ईमानदारी’ शब्द का अर्थ अपने शब्दों में लिखो।", type: "शब्दार्थ", color: "amber" },
      { id: "Q3", dimension: "Sequence", text: "बटुआ मिलना, मालिक को खोजना और बटुआ लौटाना इन घटनाओं को क्रम से लिखो।", type: "घटनाक्रम", color: "teal" },
      { id: "Q4", dimension: "Inference", text: "बालक ने बटुआ अपने पास क्यों नहीं रखा?", type: "पात्र का निर्णय", color: "rose" },
      { id: "Q5", dimension: "Expression", text: "यदि तुम्हें रास्ते में किसी की वस्तु मिले तो तुम क्या करोगे? दो वाक्य लिखो।", type: "मूल्य-आधारित प्रतिक्रिया", color: "violet" },
    ],
    "पाठ · मेहनत का फल": [
      { id: "Q1", dimension: "Comprehension", text: "कहानी में सफलता पाने के लिए मुख्य पात्र ने क्या किया?", type: "पाठ से जानकारी", color: "indigo" },
      { id: "Q2", dimension: "Vocabulary", text: "‘परिश्रम’ शब्द का समानार्थी शब्द लिखो।", type: "शब्दार्थ", color: "amber" },
      { id: "Q3", dimension: "Sequence", text: "प्रयास करना, कठिनाई आना और सफलता मिलना इन घटनाओं को क्रम से लिखो।", type: "घटनाक्रम", color: "teal" },
      { id: "Q4", dimension: "Inference", text: "असफल होने पर भी पात्र ने प्रयास करना क्यों नहीं छोड़ा?", type: "कारण समझना", color: "rose" },
      { id: "Q5", dimension: "Expression", text: "मेहनत से तुम्हें कब सफलता मिली? दो वाक्य लिखो।", type: "व्यक्तिगत प्रतिक्रिया", color: "violet" },
    ],
    "पाठ · मित्रता": [
      { id: "Q1", dimension: "Comprehension", text: "कहानी में मित्रों ने एक-दूसरे की सहायता कैसे की?", type: "पाठ से जानकारी", color: "indigo" },
      { id: "Q2", dimension: "Vocabulary", text: "‘सहयोग’ शब्द का अर्थ लिखो।", type: "शब्दार्थ", color: "amber" },
      { id: "Q3", dimension: "Sequence", text: "समस्या आना, मित्र से सहायता माँगना और समाधान मिलना इन घटनाओं को क्रम से लिखो।", type: "घटनाक्रम", color: "teal" },
      { id: "Q4", dimension: "Inference", text: "कहानी के आधार पर अच्छे मित्र की एक विशेषता लिखो।", type: "मुख्य विचार", color: "rose" },
      { id: "Q5", dimension: "Expression", text: "तुम अपने मित्र की सहायता कैसे कर सकते हो? दो वाक्य लिखो।", type: "व्यक्तिगत प्रतिक्रिया", color: "violet" },
    ],
  },
  mathematics: {
    "प्रकरण · अपूर्णांक": [
      { id: "Q1", dimension: "Recall", text: "अपूर्णांक ⅛ मध्ये अंश आणि छेद कोणते आहेत?", type: "चिन्ह ओळख", color: "indigo" },
      { id: "Q2", dimension: "Representation", text: "एका वर्तुळाचे ४ समान भाग करून त्यातील १ भाग रंगवा आणि अपूर्णांक लिहा.", type: "चित्ररूप मांडणी", color: "amber" },
      { id: "Q3", dimension: "Conceptual", text: "एकाच आकाराच्या दोन पोळ्यांपैकी मोठा भाग कोणता: ¼ की ⅛?", type: "सममूल्य पूर्णाची तुलना", color: "teal" },
      { id: "Q4", dimension: "Application", text: "एक पोळी ४ मुलांत आणि तितकीच मोठी पोळी ८ मुलांत वाटली. कोणत्या गटातील प्रत्येक मुलाला मोठा भाग मिळेल?", type: "दैनंदिन उपयोग", color: "rose" },
      { id: "Q5", dimension: "Reasoning", text: "¼ हा ⅛ पेक्षा मोठा का आहे? चित्र किंवा एका वाक्याने कारण स्पष्ट करा.", type: "कारणमीमांसा", color: "violet" },
    ],
    "प्रकरण · कोन": [
      { id: "Q1", dimension: "Recall", text: "काटकोन किती अंशांचा असतो?", type: "मूलभूत माहिती", color: "indigo" },
      { id: "Q2", dimension: "Representation", text: "एक काटकोन काढा आणि त्याच्या शिरोबिंदूला A असे नाव द्या.", type: "आकृती काढणे", color: "amber" },
      { id: "Q3", dimension: "Conceptual", text: "दिलेल्या तीन आकृत्यांपैकी काटकोनापेक्षा लहान कोन ओळखा.", type: "कोन तुलना", color: "teal" },
      { id: "Q4", dimension: "Application", text: "वर्गातील कोणत्याही दोन वस्तूंमध्ये दिसणारे काटकोन लिहा.", type: "दैनंदिन उपयोग", color: "rose" },
      { id: "Q5", dimension: "Reasoning", text: "दार अर्धे उघडल्यावर तयार होणारा कोन काटकोनापेक्षा मोठा आहे की लहान? कारण लिहा.", type: "स्थानिक कारणमीमांसा", color: "violet" },
    ],
    "प्रकरण · मापन": [
      { id: "Q1", dimension: "Recall", text: "पेन्सिलची लांबी मोजण्यासाठी सेंटीमीटर की किलोमीटर यांपैकी योग्य एकक निवडा.", type: "एकक निवड", color: "indigo" },
      { id: "Q2", dimension: "Representation", text: "पट्टीवर ० पासून ७ सेंमीपर्यंत एक रेषाखंड काढा.", type: "मोजमाप आकृती", color: "amber" },
      { id: "Q3", dimension: "Conceptual", text: "पट्टीवर वस्तूची सुरुवात २ सेंमी आणि शेवट ९ सेंमीवर आहे. तिची लांबी किती?", type: "मापन समज", color: "teal" },
      { id: "Q4", dimension: "Application", text: "तुमच्या बाकाची लांबी मोजण्यासाठी योग्य एकक निवडा आणि अंदाज लिहा.", type: "दैनंदिन उपयोग", color: "rose" },
      { id: "Q5", dimension: "Reasoning", text: "मोजताना पट्टीची सुरुवात ० वर ठेवणे महत्त्वाचे का आहे?", type: "कारणमीमांसा", color: "violet" },
    ],
  },
  "evs-1": {
    "घटक · पाण्याची बचत": [
      { id: "Q1", dimension: "Recall", text: "पाण्याचे कोणतेही तीन स्रोत लिहा.", type: "माहिती आठवणे", color: "indigo" },
      { id: "Q2", dimension: "Classification", text: "नदी, धरण, नळ आणि विहीर यांपैकी नैसर्गिक पाण्याचे स्रोत वेगळे करा.", type: "वर्गीकरण", color: "amber" },
      { id: "Q3", dimension: "Cause-effect", text: "गळणारा नळ दुरुस्त न केल्यास काय परिणाम होईल?", type: "कारण आणि परिणाम", color: "teal" },
      { id: "Q4", dimension: "Application", text: "घरी पाणी वाचवण्यासाठी करता येतील असे तीन उपाय लिहा.", type: "स्थानिक कृती", color: "rose" },
      { id: "Q5", dimension: "Reflection", text: "शाळेतील पाण्याचा अपव्यय थांबवण्यासाठी वर्गाने एक नियम कोणता करावा?", type: "नागरी जबाबदारी", color: "violet" },
    ],
    "घटक · आपले अन्न": [
      { id: "Q1", dimension: "Recall", text: "आपण वनस्पतींपासून मिळवतो असे कोणतेही तीन अन्नपदार्थ लिहा.", type: "माहिती आठवणे", color: "indigo" },
      { id: "Q2", dimension: "Classification", text: "दूध, भात, अंडी आणि पालक यांचे वनस्पतीजन्य व प्राणिजन्य गट करा.", type: "वर्गीकरण", color: "amber" },
      { id: "Q3", dimension: "Cause-effect", text: "दररोज फक्त एकाच प्रकारचे अन्न खाल्ल्यास काय अडचण येऊ शकते?", type: "कारण आणि परिणाम", color: "teal" },
      { id: "Q4", dimension: "Application", text: "तुमच्या परिसरातील पदार्थ वापरून संतुलित डब्याचे एक उदाहरण लिहा.", type: "स्थानिक उपयोग", color: "rose" },
      { id: "Q5", dimension: "Reflection", text: "अन्न वाया जाऊ नये यासाठी घरी किंवा शाळेत एक सवय कोणती लावाल?", type: "जबाबदार कृती", color: "violet" },
    ],
    "घटक · सजीवांचे परस्पर संबंध": [
      { id: "Q1", dimension: "Recall", text: "वनस्पतींवर अवलंबून असलेले कोणतेही दोन सजीव लिहा.", type: "माहिती आठवणे", color: "indigo" },
      { id: "Q2", dimension: "Classification", text: "गवत, ससा आणि गरुड यांपैकी उत्पादक व ग्राहक ओळखा.", type: "वर्गीकरण", color: "amber" },
      { id: "Q3", dimension: "Cause-effect", text: "एखाद्या परिसरातील झाडे कमी झाली तर पक्ष्यांवर काय परिणाम होऊ शकतो?", type: "कारण आणि परिणाम", color: "teal" },
      { id: "Q4", dimension: "Application", text: "गवत → शेळी → मानव ही अन्नसाखळी बाण वापरून काढा.", type: "संकल्पना वापर", color: "rose" },
      { id: "Q5", dimension: "Reflection", text: "परिसरातील सजीवांचे संरक्षण करणे महत्त्वाचे का आहे?", type: "पर्यावरणीय विचार", color: "violet" },
    ],
  },
  "evs-2": {
    "घटक · नकाशा आणि दिशा": [
      { id: "Q1", dimension: "Recall", text: "चार मुख्य दिशा लिहा.", type: "माहिती आठवणे", color: "indigo" },
      { id: "Q2", dimension: "Map reading", text: "नकाशात उत्तर दिशा वर दाखवली असेल तर उजव्या बाजूला कोणती दिशा असेल?", type: "दिशा-वाचन", color: "amber" },
      { id: "Q3", dimension: "Application", text: "शाळेच्या पूर्वेला बसथांबा आणि उत्तरेला ग्रामपंचायत आहे. ग्रामपंचायत कोणत्या दिशेला आहे?", type: "स्थानिक उपयोग", color: "teal" },
      { id: "Q4", dimension: "Spatial reasoning", text: "तुम्ही पूर्वेकडे तोंड करून उभे आहात. डावीकडे वळल्यास कोणत्या दिशेला तोंड असेल?", type: "अवकाशीय विचार", color: "rose" },
      { id: "Q5", dimension: "Representation", text: "शाळेपासून घरापर्यंतचा साधा नकाशा काढा आणि किमान दोन दिशा दाखवा.", type: "नकाशा काढणे", color: "violet" },
    ],
    "घटक · आपला जिल्हा": [
      { id: "Q1", dimension: "Recall", text: "तुमच्या जिल्ह्याचे नाव आणि जिल्हा मुख्यालय लिहा.", type: "माहिती आठवणे", color: "indigo" },
      { id: "Q2", dimension: "Map reading", text: "जिल्ह्याच्या नकाशात तुमचा तालुका शोधा आणि त्याला वर्तुळ करा.", type: "नकाशा-वाचन", color: "amber" },
      { id: "Q3", dimension: "Application", text: "तुमच्या जिल्ह्यातील कोणत्याही एका महत्त्वाच्या ठिकाणाचे नाव आणि उपयोग लिहा.", type: "स्थानिक ज्ञान", color: "teal" },
      { id: "Q4", dimension: "Spatial reasoning", text: "तुमच्या तालुक्याच्या शेजारी असलेल्या कोणत्याही दोन तालुक्यांची नावे लिहा.", type: "स्थानिक संबंध", color: "rose" },
      { id: "Q5", dimension: "Representation", text: "जिल्ह्याच्या साध्या रूपरेषेत तुमचा तालुका आणि एक महत्त्वाचे ठिकाण दाखवा.", type: "नकाशा काढणे", color: "violet" },
    ],
    "घटक · वाहतूक आणि दळणवळण": [
      { id: "Q1", dimension: "Recall", text: "जमीन, पाणी आणि हवा या मार्गांवरील वाहतुकीचे प्रत्येकी एक उदाहरण लिहा.", type: "माहिती आठवणे", color: "indigo" },
      { id: "Q2", dimension: "Map reading", text: "दिलेल्या मार्गचित्रात शाळेपासून दवाखान्यापर्यंत जाणारा सर्वात लहान मार्ग ओळखा.", type: "मार्ग-वाचन", color: "amber" },
      { id: "Q3", dimension: "Application", text: "गावातून जवळच्या शहरात भाज्या नेण्यासाठी कोणते वाहन योग्य ठरेल? कारण लिहा.", type: "योग्य पर्याय निवड", color: "teal" },
      { id: "Q4", dimension: "Spatial reasoning", text: "पावसामुळे रस्ता बंद असेल तर गावापर्यंत औषधे पोहोचवण्यासाठी दुसरा कोणता पर्याय वापरता येईल?", type: "समस्या सोडवणे", color: "rose" },
      { id: "Q5", dimension: "Representation", text: "तुमच्या घरापासून शाळेपर्यंत वापरल्या जाणाऱ्या वाहतुकीचे साधे मार्गचित्र काढा.", type: "मार्गचित्र", color: "violet" },
    ],
  },
};

const mediumAnswerFormats: Record<Locale, string[]> = {
  en: ["Short answer", "Multiple choice", "Drawing / visual response", "Oral response"],
  mr: ["लघुउत्तर", "बहुपर्यायी प्रश्न", "चित्र / दृश्य उत्तर", "तोंडी उत्तर"],
  hi: ["लघु उत्तर", "बहुविकल्पीय प्रश्न", "चित्र / दृश्य उत्तर", "मौखिक उत्तर"],
};

const classRoster = [
  "Aarav Shinde", "Aditi Jagtap", "Aditya Pawar", "Anaya Bhosale", "Aniket More", "Aryan Kamble", "Avani Deshmukh",
  "Dev Patil", "Farida Shaikh", "Ganesh Jadhav", "Gauri Chavan", "Irfan Shaikh", "Isha Mane", "Kabir Sayyed",
  "Kavya Gaikwad", "Manas Kulkarni", "Meera Koli", "Mihir Salunkhe", "Nikita Wagh", "Omkar Shinde", "Pooja More",
  "Pranav Jagtap", "Radhika Pawar", "Ravi Wagh", "Riya Bhosale", "Rohan More", "Sahil Kamble", "Sakshi Patil",
  "Sameer Shaikh", "Sanika Jadhav", "Sara Inamdar", "Sarthak Chavan", "Shreya Mane", "Siddhi Gaikwad", "Tanvi Koli",
  "Tejas Salunkhe", "Vaishnavi Deshmukh", "Vedant Kulkarni", "Yash Pawar", "Zoya Sayyed", "Aman Jadhav", "Neha Shinde",
];

const reviewSampleBanks: Record<SubjectId, Record<string, ReviewSample[]>> = {
  marathi: {
    "पाठ · आंब्याचे रोप": [
      { id: "mr-mango-30", roll: "30", name: "Sanika Jadhav", studentId: "MH-STU-05-030", question: "Q4 · अनुमान", dimension: "अनुमान", answer: "अनयाने रोप जगावे म्हणून शाळेत जाण्यापूर्वी पाणी घातले.", confidence: "63%" },
      { id: "mr-mango-12", roll: "12", name: "Irfan Shaikh", studentId: "MH-STU-05-012", question: "Q2 · शब्दसंग्रह", dimension: "शब्दार्थ", answer: "जोपासना म्हणजे काळजी घेणे.", confidence: "58%" },
    ],
    "पाठ · नदीचे गाणे": [
      { id: "mr-river-21", roll: "21", name: "Pooja More", studentId: "MH-STU-05-021", question: "Q2 · शब्दछटा", dimension: "Vocabulary", answer: "झुळझुळ म्हणजे पाण्याचा हलका आवाज.", confidence: "61%" },
      { id: "mr-river-33", roll: "33", name: "Shreya Mane", studentId: "MH-STU-05-033", question: "Q4 · काव्यात्मक अनुमान", dimension: "Inference", answer: "नदी सगळ्यांना पाणी देते म्हणून आनंदी आहे.", confidence: "55%" },
    ],
    "पाठ · छोटासा बहाद्दर": [
      { id: "mr-brave-24", roll: "24", name: "Ravi Wagh", studentId: "MH-STU-05-024", question: "Q4 · पात्राचा हेतू", dimension: "Inference", answer: "त्याला भीती वाटली तरी कोणीतरी मदत करणे गरजेचे होते.", confidence: "59%" },
      { id: "mr-brave-35", roll: "35", name: "Tanvi Koli", studentId: "MH-STU-05-035", question: "Q5 · विचार मांडणी", dimension: "Expression", answer: "धाडस म्हणजे विचार करून मदत करणे. बेपर्वाई म्हणजे धोका न समजणे.", confidence: "57%" },
    ],
  },
  english: {
    "Unit · The Little Plant": [
      { id: "en-plant-28", roll: "28", name: "Sakshi Patil", studentId: "MH-STU-05-028", question: "Q2 · Meaning in context", dimension: "Vocabulary", answer: "A sprout is a new shoot.", confidence: "66%" },
      { id: "en-plant-04", roll: "04", name: "Anaya Bhosale", studentId: "MH-STU-05-004", question: "Q4 · Sentence completion", dimension: "Language use", answer: "Then she watered it.", confidence: "62%" },
    ],
    "Unit · Be a Good Listener": [
      { id: "en-listen-01", roll: "01", name: "Aarav Shinde", studentId: "MH-STU-05-001", question: "Q2 · Meaning in context", dimension: "Vocabulary", answer: "Attentive means listening carefully.", confidence: "64%" },
      { id: "en-listen-18", roll: "18", name: "Mihir Salunkhe", studentId: "MH-STU-05-018", question: "Q5 · Applied response", dimension: "Expression", answer: "We hear every idea before choosing our group answer.", confidence: "56%" },
    ],
    "Unit · The Golden Touch": [
      { id: "en-gold-14", roll: "14", name: "Kabir Sayyed", studentId: "MH-STU-05-014", question: "Q4 · Sentence construction", dimension: "Language use", answer: "The king became unhappy because even his food turned to gold.", confidence: "60%" },
      { id: "en-gold-40", roll: "40", name: "Zoya Sayyed", studentId: "MH-STU-05-040", question: "Q5 · Theme response", dimension: "Expression", answer: "He learned that greed cannot make a person happy.", confidence: "57%" },
    ],
  },
  hindi: {
    "पाठ · ईमानदार बालक": [
      { id: "hi-honest-10", roll: "10", name: "Ganesh Jadhav", studentId: "MH-STU-05-010", question: "Q4 · पात्र का निर्णय", dimension: "Inference", answer: "बालक ने बटुआ नहीं रखा क्योंकि वह उसके मालिक का था।", confidence: "62%" },
      { id: "hi-honest-37", roll: "37", name: "Vaishnavi Deshmukh", studentId: "MH-STU-05-037", question: "Q2 · शब्दार्थ", dimension: "Vocabulary", answer: "ईमानदारी मतलब सही बात करना और किसी की वस्तु न रखना।", confidence: "55%" },
    ],
    "पाठ · मेहनत का फल": [
      { id: "hi-effort-05", roll: "05", name: "Aniket More", studentId: "MH-STU-05-005", question: "Q4 · कारण समझना", dimension: "Inference", answer: "उसने प्रयास नहीं छोड़ा क्योंकि उसे अपने काम पर विश्वास था।", confidence: "60%" },
      { id: "hi-effort-17", roll: "17", name: "Meera Koli", studentId: "MH-STU-05-017", question: "Q2 · शब्दार्थ", dimension: "Vocabulary", answer: "परिश्रम का अर्थ मेहनत है।", confidence: "54%" },
    ],
    "पाठ · मित्रता": [
      { id: "hi-friend-32", roll: "32", name: "Sarthak Chavan", studentId: "MH-STU-05-032", question: "Q4 · मुख्य विचार", dimension: "Inference", answer: "अच्छा मित्र कठिन समय में सहायता करता है।", confidence: "63%" },
      { id: "hi-friend-11", roll: "11", name: "Gauri Chavan", studentId: "MH-STU-05-011", question: "Q2 · शब्दार्थ", dimension: "Vocabulary", answer: "सहयोग मतलब मिलकर काम करना।", confidence: "59%" },
    ],
  },
  mathematics: {
    "प्रकरण · अपूर्णांक": [
      { id: "math-fraction-26", roll: "26", name: "Rohan More", studentId: "MH-STU-05-026", question: "Q3 · तुलना", dimension: "Conceptual", answer: "⅛ मोठा आहे कारण ८ हा ४ पेक्षा मोठा आहे.", confidence: "61%" },
      { id: "math-fraction-09", roll: "09", name: "Farida Shaikh", studentId: "MH-STU-05-009", question: "Q5 · कारणमीमांसा", dimension: "Reasoning", answer: "चित्रात समान आकाराच्या पोळीचे भाग दिसतात; लिखित कारण अस्पष्ट आहे.", confidence: "54%" },
    ],
    "प्रकरण · कोन": [
      { id: "math-angle-20", roll: "20", name: "Omkar Shinde", studentId: "MH-STU-05-020", question: "Q3 · कोन तुलना", dimension: "Conceptual", answer: "आकृती २ काटकोनापेक्षा लहान आहे.", confidence: "58%" },
      { id: "math-angle-38", roll: "38", name: "Vedant Kulkarni", studentId: "MH-STU-05-038", question: "Q5 · स्थानिक कारणमीमांसा", dimension: "Reasoning", answer: "दार अर्ध्यापेक्षा कमी उघडे आहे म्हणून कोन काटकोनापेक्षा लहान आहे.", confidence: "56%" },
    ],
    "प्रकरण · मापन": [
      { id: "math-measure-23", roll: "23", name: "Radhika Pawar", studentId: "MH-STU-05-023", question: "Q3 · मापन समज", dimension: "Conceptual", answer: "लांबी ९ सेंमी आहे.", confidence: "62%" },
      { id: "math-measure-39", roll: "39", name: "Yash Pawar", studentId: "MH-STU-05-039", question: "Q5 · कारणमीमांसा", dimension: "Reasoning", answer: "० पासून मोजले नाही तर सुरुवातीचा भाग जास्त मोजला जाऊ शकतो.", confidence: "57%" },
    ],
  },
  "evs-1": {
    "घटक · पाण्याची बचत": [
      { id: "evs1-water-03", roll: "03", name: "Aditya Pawar", studentId: "MH-STU-05-003", question: "Q3 · कारण आणि परिणाम", dimension: "Cause-effect", answer: "गळणारा नळ दुरुस्त केला नाही तर रोज पाणी वाया जाईल.", confidence: "64%" },
      { id: "evs1-water-21", roll: "21", name: "Pooja More", studentId: "MH-STU-05-021", question: "Q5 · नागरी जबाबदारी", dimension: "Reflection", answer: "पाणी भरल्यावर वर्गातील नळ पूर्ण बंद आहे का ते पाहावे.", confidence: "59%" },
    ],
    "घटक · आपले अन्न": [
      { id: "evs1-food-16", roll: "16", name: "Manas Kulkarni", studentId: "MH-STU-05-016", question: "Q2 · वर्गीकरण", dimension: "Classification", answer: "दूध आणि अंडी प्राणिजन्य; भात आणि पालक वनस्पतीजन्य.", confidence: "65%" },
      { id: "evs1-food-34", roll: "34", name: "Siddhi Gaikwad", studentId: "MH-STU-05-034", question: "Q4 · स्थानिक उपयोग", dimension: "Application", answer: "भाकरी, पालेभाजी, डाळ आणि ताक असलेला डबा.", confidence: "58%" },
    ],
    "घटक · सजीवांचे परस्पर संबंध": [
      { id: "evs1-life-06", roll: "06", name: "Aryan Kamble", studentId: "MH-STU-05-006", question: "Q3 · कारण आणि परिणाम", dimension: "Cause-effect", answer: "झाडे कमी झाली तर पक्ष्यांना घरटे आणि अन्न कमी मिळेल.", confidence: "63%" },
      { id: "evs1-life-25", roll: "25", name: "Riya Bhosale", studentId: "MH-STU-05-025", question: "Q4 · अन्नसाखळी", dimension: "Application", answer: "गवत → शेळी → मानव", confidence: "56%" },
    ],
  },
  "evs-2": {
    "घटक · नकाशा आणि दिशा": [
      { id: "evs2-map-29", roll: "29", name: "Sameer Shaikh", studentId: "MH-STU-05-029", question: "Q4 · अवकाशीय विचार", dimension: "Spatial reasoning", answer: "पूर्वेकडे तोंड करून डावीकडे वळल्यास उत्तर दिशा येते.", confidence: "62%" },
      { id: "evs2-map-17", roll: "17", name: "Meera Koli", studentId: "MH-STU-05-017", question: "Q5 · नकाशा काढणे", dimension: "Representation", answer: "शाळा, घर आणि दोन दिशा दिसतात; मार्गरेषा अस्पष्ट आहे.", confidence: "53%" },
    ],
    "घटक · आपला जिल्हा": [
      { id: "evs2-district-36", roll: "36", name: "Tejas Salunkhe", studentId: "MH-STU-05-036", question: "Q2 · नकाशा-वाचन", dimension: "Map reading", answer: "भोर तालुक्याला नकाशात वर्तुळ केले आहे.", confidence: "60%" },
      { id: "evs2-district-08", roll: "08", name: "Dev Patil", studentId: "MH-STU-05-008", question: "Q4 · स्थानिक संबंध", dimension: "Spatial reasoning", answer: "शेजारील तालुके: वेल्हे आणि पुरंदर.", confidence: "57%" },
    ],
    "घटक · वाहतूक आणि दळणवळण": [
      { id: "evs2-travel-15", roll: "15", name: "Kavya Gaikwad", studentId: "MH-STU-05-015", question: "Q3 · योग्य पर्याय निवड", dimension: "Application", answer: "भाज्या शहरात नेण्यासाठी टेम्पो योग्य कारण माल जास्त आहे.", confidence: "61%" },
      { id: "evs2-travel-31", roll: "31", name: "Sara Inamdar", studentId: "MH-STU-05-031", question: "Q4 · समस्या सोडवणे", dimension: "Spatial reasoning", answer: "रस्ता बंद असल्यास दुसरा रस्ता किंवा होडी वापरता येईल.", confidence: "55%" },
    ],
  },
};

const diagnosisProfiles: Record<SubjectId, DiagnosisProfile> = {
  marathi: {
    title: "Reading comprehension",
    needSupport: 27,
    assessed: 42,
    takeaway: "Most learners can find facts in the story. The next move is to help each group with the exact part of reading that is still difficult.",
    note: "Groups use today's answers, earlier Marathi checks and whether the child was present for this lesson.",
    priorityGroupId: "mr-inference",
    groups: [
      { id: "mr-inference", title: "Needs proof from the story", count: 11, color: "rose", detail: "They can say what Anaya did, but not why she did it.", evidence: "Most Q4 answers mention only one fact, like Anaya carrying water or wanting to play. They do not connect the answer to the clue that the sapling could dry without care. This means they are reading the line, but not yet using story clues to explain a reason.", action: "Ask them to underline the clue first, then complete: “I think this because the story says…”.", learners: ["01 Aarav", "04 Anaya", "09 Farida", "13 Isha", "16 Manas", "20 Omkar", "24 Ravi", "28 Sakshi", "32 Sarthak", "37 Vaishnavi", "39 Yash"] },
      { id: "mr-vocabulary", title: "Word meaning is blocking reading", count: 7, color: "amber", detail: "They can read the sentence, but two words stop them from understanding it.", evidence: "In Q2, these learners copied ‘जोपासना’ as the answer or guessed a meaning unrelated to plant care. The same children also wrote shorter answers in Q4, so the issue is probably vocabulary blocking comprehension, not only a memory problem.", action: "Use picture-word cards for ‘जोपासना’ and ‘सावली’, then ask each child to say one local example.", learners: ["12 Irfan", "17 Meera", "21 Pooja", "29 Sameer", "30 Sanika", "35 Tanvi", "40 Zoya"] },
      { id: "mr-sequence", title: "Events are in the wrong order", count: 9, color: "indigo", detail: "They remember the plant-care events, but mix up what happened first and next.", evidence: "Q3 shows that planting, watering and giving shade are familiar, but several learners placed watering before planting or missed the repeated-care idea. They need help seeing the passage as a sequence of connected steps.", action: "Give four event cards and ask pairs to arrange, explain, then retell the story in order.", learners: ["02 Aditi", "06 Aryan", "11 Gauri", "18 Mihir", "23 Radhika", "27 Sahil", "31 Sara", "34 Siddhi", "41 Aman"] },
      { id: "mr-independent", title: "Ready for solo practice", count: 11, color: "teal", detail: "They understood the passage, but still need a short extension task.", evidence: "These learners answered fact, order and reason questions correctly. Their writing is accurate but brief, so the useful next step is expression and confidence, not reteaching the same passage.", action: "Ask them to write two new sentences: what Anaya should do tomorrow and why.", learners: ["05 Aniket", "07 Avani", "08 Dev", "14 Kabir", "15 Kavya", "19 Nikita", "22 Pranav", "25 Riya", "33 Shreya", "36 Tejas", "42 Neha"] },
      { id: "mr-peer-teachers", title: "Classroom helpers", count: 4, color: "green", handled: true, peerTeacher: true, detail: "They can explain their answer with a story clue and help classmates think aloud.", evidence: "These answers include correct facts, correct order, passage evidence and a clear original ending. They can support discussion, but should be given a small prompt card rather than full teaching responsibility.", action: "Pair each helper with one small group for 5 minutes and give them a question prompt.", learners: ["03 Aditya", "10 Ganesh", "26 Rohan", "38 Vedant"] },
    ],
    longitudinal: "Sanika has needed vocabulary support in 2 of the last 3 Marathi checks. Reuse the picture-word bridge before the next passage.",
  },
  english: {
    title: "Reading and language use",
    needSupport: 19,
    assessed: 42,
    takeaway: "Learners understand the plant story. The main gap is using sequence words and vocabulary in complete sentences.",
    note: "Groups combine comprehension answers with sentence-completion patterns.",
    priorityGroupId: "en-language",
    groups: [
      { id: "en-vocabulary", title: "Vocabulary bridge", count: 6, color: "amber", detail: "Confuses seed, sprout and plant.", evidence: "Q2 choices show the growth-stage words are not secure.", action: "Match 3 picture cards to words", learners: ["03 Aditya", "08 Dev", "12 Irfan", "17 Meera", "28 Sakshi", "40 Zoya"] },
      { id: "en-sequence", title: "Sequence words", count: 7, color: "indigo", detail: "Orders growth stages but omits first, then, finally.", evidence: "Q3 is correct visually; Q4 sentence link is incomplete.", action: "Oral rehearsal with sentence strips", learners: ["02 Aditi", "06 Aryan", "11 Gauri", "18 Mihir", "23 Radhika", "31 Sara", "38 Vedant"] },
      { id: "en-language", title: "Sentence construction", count: 6, color: "rose", detail: "Understands the idea but needs a sentence frame.", evidence: "Q4 and Q5 have the right keyword with incomplete grammar.", action: "Model one frame, then pair practice", learners: ["04 Anaya", "14 Kabir", "20 Omkar", "25 Riya", "34 Siddhi", "41 Aman"] },
      { id: "en-extend", title: "Ready to extend", count: 23, color: "teal", detail: "Uses vocabulary and sequence words independently.", evidence: "Answers show a complete growth sequence and explanation.", action: "Write a 3-line plant-care note", learners: ["01 Aarav", "05 Aniket", "07 Avani", "09 Farida", "10 Ganesh", "13 Isha", "15 Kavya", "16 Manas", "19 Nikita", "21 Pooja", "22 Pranav", "24 Ravi", "26 Rohan", "27 Sahil", "29 Sameer", "30 Sanika", "32 Sarthak", "33 Shreya", "35 Tanvi", "36 Tejas", "37 Vaishnavi", "39 Yash", "42 Neha"] },
    ],
    longitudinal: "Mihir has understood story events across 3 checks but still omits sequence words in writing. A reusable sentence strip may unlock independent work.",
  },
  hindi: {
    title: "पठन-बोध और मूल्य-आधारित प्रतिक्रिया",
    needSupport: 20,
    assessed: 42,
    takeaway: "अधिकांश विद्यार्थी कहानी समझते हैं। सहायता की ज़रूरत शब्दार्थ और पात्र के निर्णय को कारण सहित लिखने में है।",
    note: "समूह आज के उत्तर, पिछली हिंदी जाँच और लिखित अभिव्यक्ति के आधार पर बनाए गए हैं।",
    priorityGroupId: "hi-inference",
    groups: [
      { id: "hi-vocabulary", title: "शब्दार्थ सहायता", count: 6, color: "amber", detail: "‘ईमानदारी’ और ‘निर्णय’ का अर्थ स्पष्ट नहीं है।", evidence: "Q2 में उदाहरण के बजाय शब्द दोहराया गया।", action: "स्थिति-चित्र + अपने शब्दों में अर्थ", learners: ["05 Aniket", "10 Ganesh", "17 Meera", "29 Sameer", "37 Vaishnavi", "41 Aman"] },
      { id: "hi-sequence", title: "घटनाक्रम अभ्यास", count: 5, color: "indigo", detail: "मुख्य घटनाएँ याद हैं, क्रम बिगड़ता है।", evidence: "Q3 में मालिक को खोजना और बटुआ लौटाना उलट गया।", action: "3 घटना-पर्चियाँ क्रम से लगाओ", learners: ["02 Aditi", "11 Gauri", "18 Mihir", "27 Sahil", "34 Siddhi"] },
      { id: "hi-inference", title: "कारण सहित उत्तर", count: 9, color: "rose", detail: "बालक का निर्णय पहचानते हैं, कारण अधूरा लिखते हैं।", evidence: "Q4 में ‘वह अच्छा था’ लिखा; कहानी का संकेत नहीं जोड़ा।", action: "क्योंकि-वाक्य ढाँचा + जोड़ी चर्चा", learners: ["01 Aarav", "04 Anaya", "09 Farida", "14 Kabir", "20 Omkar", "24 Ravi", "31 Sara", "38 Vedant", "40 Zoya"] },
      { id: "hi-extend", title: "आगे बढ़ने के लिए तैयार", count: 22, color: "teal", detail: "शब्दार्थ, क्रम और पात्र का निर्णय समझते हैं।", evidence: "Q1-Q4 में पाठ का उपयुक्त प्रमाण दिया।", action: "नई स्थिति पर 3 वाक्य लिखो", learners: ["03 Aditya", "06 Aryan", "07 Avani", "08 Dev", "12 Irfan", "13 Isha", "15 Kavya", "16 Manas", "19 Nikita", "21 Pooja", "22 Pranav", "23 Radhika", "25 Riya", "26 Rohan", "28 Sakshi", "30 Sanika", "32 Sarthak", "33 Shreya", "35 Tanvi", "36 Tejas", "39 Yash", "42 Neha"] },
    ],
    longitudinal: "Vaishnavi ने पिछली 2 हिंदी जाँचों में शब्द का अर्थ उदाहरण से समझाया, पर परिभाषा अधूरी रही। अगली बार शब्द-चित्र तालिका दोहराएँ।",
  },
  mathematics: {
    title: "Unit fractions",
    needSupport: 18,
    assessed: 42,
    takeaway: "The strongest priority is a specific misconception: some learners treat a larger denominator as a larger fraction.",
    note: "Groups separate missed exposure, visual understanding and symbol-level reasoning.",
    priorityGroupId: "math-misconception",
    groups: [
      { id: "math-catchup", title: "Catch-up first", count: 4, color: "amber", detail: "Low exposure to the lesson or incomplete check.", evidence: "Missed Q2-Q5 or left the representation blank.", action: "8-min visual recap before group work", learners: ["07 Avani", "13 Isha", "19 Nikita", "36 Tejas"] },
      { id: "math-misconception", title: "Denominator misconception", count: 8, color: "rose", detail: "Treats a bigger denominator as a bigger piece.", evidence: "Q3 selected ⅛ over ¼; Q5 reasoned ‘8 is bigger than 4’.", action: "Same-whole paper-folding activity", learners: ["03 Aditya", "09 Farida", "12 Irfan", "18 Mihir", "24 Ravi", "26 Rohan", "31 Sara", "39 Yash"] },
      { id: "math-bridge", title: "Picture-to-symbol bridge", count: 6, color: "indigo", detail: "Understands shaded models but not fraction symbols.", evidence: "Q2 drawing correct; Q3 comparison inconsistent without picture.", action: "Picture → shaded part → symbol cards", learners: ["02 Aditi", "11 Gauri", "17 Meera", "23 Radhika", "29 Sameer", "34 Siddhi"] },
      { id: "math-extend", title: "Ready to extend", count: 24, color: "teal", detail: "Represents, compares and explains unit fractions.", evidence: "Q2-Q5 accurate with same-whole reasoning.", action: "Peer explanation + number-line challenge", learners: ["01 Aarav", "04 Anaya", "05 Aniket", "06 Aryan", "08 Dev", "10 Ganesh", "14 Kabir", "15 Kavya", "16 Manas", "20 Omkar", "21 Pooja", "22 Pranav", "25 Riya", "27 Sahil", "28 Sakshi", "30 Sanika", "32 Sarthak", "33 Shreya", "35 Tanvi", "37 Vaishnavi", "38 Vedant", "40 Zoya", "41 Aman", "42 Neha"] },
    ],
    longitudinal: "Rohan has repeated the ‘larger number means larger value’ pattern in fractions and decimals across 3 checks. Add a number-line bridge.",
  },
  "evs-1": {
    title: "Water conservation",
    needSupport: 16,
    assessed: 42,
    takeaway: "Learners can name water sources. The important gap is turning that knowledge into practical conservation choices.",
    note: "Groups distinguish factual recall from cause-effect thinking and civic application.",
    priorityGroupId: "evs1-action",
    groups: [
      { id: "evs1-sources", title: "Source classification", count: 5, color: "amber", detail: "Mixes natural sources with supply points.", evidence: "Q2 groups ‘tap’ with river and well without distinction.", action: "Sort local picture cards into 2 groups", learners: ["03 Aditya", "08 Dev", "17 Meera", "29 Sameer", "41 Aman"] },
      { id: "evs1-effect", title: "Cause-effect bridge", count: 5, color: "indigo", detail: "Knows water is wasted but cannot explain the result.", evidence: "Q3 states ‘bad’ without identifying daily loss.", action: "Leaking-tap observation + estimate", learners: ["02 Aditi", "11 Gauri", "18 Mihir", "23 Radhika", "34 Siddhi"] },
      { id: "evs1-action", title: "Actionable conservation", count: 6, color: "rose", detail: "Suggests broad advice, not feasible household actions.", evidence: "Q4 answers ‘save water’ without a specific habit.", action: "Choose 3 habits for a class pledge", learners: ["04 Anaya", "09 Farida", "14 Kabir", "21 Pooja", "31 Sara", "38 Vedant"] },
      { id: "evs1-extend", title: "Ready to lead", count: 26, color: "teal", detail: "Connects sources, effects and practical action.", evidence: "Q3-Q5 include feasible school or home changes.", action: "Create a water-monitor rota", learners: ["01 Aarav", "05 Aniket", "06 Aryan", "07 Avani", "10 Ganesh", "12 Irfan", "13 Isha", "15 Kavya", "16 Manas", "19 Nikita", "20 Omkar", "22 Pranav", "24 Ravi", "25 Riya", "26 Rohan", "27 Sahil", "28 Sakshi", "30 Sanika", "32 Sarthak", "33 Shreya", "35 Tanvi", "36 Tejas", "37 Vaishnavi", "39 Yash", "40 Zoya", "42 Neha"] },
    ],
    longitudinal: "Pooja can list conservation ideas but has given broad, non-actionable answers in 2 checks. Ask her to choose one habit and explain when to use it.",
  },
  "evs-2": {
    title: "Map reading and directions",
    needSupport: 17,
    assessed: 42,
    takeaway: "Most learners recall four directions. The key gap appears when they rotate their own position or draw a route.",
    note: "Groups separate direction recall, map reading and spatial reasoning.",
    priorityGroupId: "evs2-spatial",
    groups: [
      { id: "evs2-recall", title: "Direction recall", count: 4, color: "amber", detail: "Needs a stable north-south-east-west anchor.", evidence: "Q1 omits or swaps one cardinal direction.", action: "Floor compass + call-and-point recap", learners: ["05 Aniket", "12 Irfan", "19 Nikita", "37 Vaishnavi"] },
      { id: "evs2-map", title: "Map-reading bridge", count: 6, color: "indigo", detail: "Reads a compass but misses positions on a simple map.", evidence: "Q2 correct orally; Q3 location answer is reversed.", action: "Place local landmark cards on a grid", learners: ["02 Aditi", "08 Dev", "17 Meera", "23 Radhika", "34 Siddhi", "40 Zoya"] },
      { id: "evs2-spatial", title: "Turn-and-orient practice", count: 7, color: "rose", detail: "Loses direction after a left or right turn.", evidence: "Q4 answers west after facing east and turning left.", action: "Stand, turn and explain with peer prompts", learners: ["03 Aditya", "09 Farida", "14 Kabir", "21 Pooja", "29 Sameer", "31 Sara", "38 Vedant"] },
      { id: "evs2-extend", title: "Ready to map", count: 25, color: "teal", detail: "Reads directions and represents a familiar route.", evidence: "Q3-Q5 show correct direction labels and route choices.", action: "Draw a route map for a partner", learners: ["01 Aarav", "04 Anaya", "06 Aryan", "07 Avani", "10 Ganesh", "11 Gauri", "13 Isha", "15 Kavya", "16 Manas", "18 Mihir", "20 Omkar", "22 Pranav", "24 Ravi", "25 Riya", "26 Rohan", "27 Sahil", "28 Sakshi", "30 Sanika", "32 Sarthak", "33 Shreya", "35 Tanvi", "36 Tejas", "39 Yash", "41 Aman", "42 Neha"] },
    ],
    longitudinal: "Sameer recalls directions accurately but has reversed left-turn orientation twice. Use the floor-compass activity before another paper map.",
  },
};

const barriers = [
  { count: 7, label: "Home practice repeatedly incomplete", note: "Pattern from last 3 weeks", color: "rose" },
  { count: 4, label: "Shared phone limits reported", note: "Parent companion help requests", color: "amber" },
  { count: 3, label: "Evening household duties reported", note: "Teacher-verified follow-up notes", color: "indigo" },
  { count: 2, label: "Seasonal travel expected", note: "Parent-reported; prepare catch-up packs", color: "teal" },
];

const marathiActionLibrary: Record<string, Record<string, MarathiActionOption[]>> = {
  "mr-inference": {
    "10": [
      {
        id: "mr-inference-10-teacher",
        title: "Quick teacher-led clue practice",
        mode: "Teacher works directly with this group",
        summary: "Use one paragraph and make students point to the exact line that proves their answer.",
        why: "This group already remembers facts. They need the habit of saying, “Which line in the story tells me this?”",
        deliverable: "Each child writes one answer using: “I think this because…”",
        timeline: [
          { time: "0–2", title: "Read the key lines again", text: "Read the sentence around Anaya carrying water. Ask learners to listen for the clue, not the final answer.", color: "indigo" },
          { time: "2–7", title: "Point to proof", text: "Ask: What happened? What line tells us why? Children underline or point to one clue before speaking.", color: "rose" },
          { time: "7–10", title: "One-sentence exit", text: "Students complete: “Anaya carried water because the story says…”", color: "amber" },
        ],
      },
      {
        id: "mr-inference-10-peer",
        title: "Use bright learners as clue partners",
        mode: "Peer-supported small group",
        summary: "Give classroom helpers two prompt questions and let them help this group find evidence.",
        why: "Good when you are supervising the class and can check this group only at the start and end.",
        deliverable: "Helpers collect one underlined clue from each learner.",
        timeline: [
          { time: "0–1", title: "Give helpers a prompt card", text: "Prompt 1: What did Anaya do? Prompt 2: Which word or line tells us why?", color: "teal" },
          { time: "1–8", title: "Pair reading", text: "Helpers listen while learners explain their answer and point to the clue.", color: "indigo" },
          { time: "8–10", title: "Teacher check", text: "Hear two learners. Approve if the clue and reason match.", color: "rose" },
        ],
      },
    ],
    "15": [
      {
        id: "mr-inference-15-activity",
        title: "Clue cards activity",
        mode: "Short activity with teacher",
        summary: "Students match story facts to reason cards before writing their answer.",
        why: "The group is close to understanding. A matching activity makes the invisible reasoning step visible.",
        deliverable: "Matched fact-clue cards plus one written reason.",
        timeline: [
          { time: "0–3", title: "Model one match", text: "Show one fact card and ask which clue card proves it.", color: "indigo" },
          { time: "3–11", title: "Group matching", text: "Learners match 3 fact cards to 3 story clues and explain to a partner.", color: "rose" },
          { time: "11–15", title: "Write independently", text: "Each learner writes one reason sentence without copying a partner.", color: "amber" },
        ],
      },
      {
        id: "mr-inference-15-diksha",
        title: "Assign DIKSHA recap after class",
        mode: "Home/self-study support",
        summary: "Send a short reading-comprehension resource and one teacher-made question for home practice.",
        why: "Useful when class time is tight, but you still want every child to revisit the skill with audio support.",
        deliverable: "DIKSHA link + one MARG audio explanation + tomorrow’s 1-question recheck.",
        timeline: [
          { time: "0–3", title: "Explain the home task", text: "Tell students they will hear a short passage and answer one “why” question.", color: "teal" },
          { time: "3–8", title: "Send resource", text: "Share DIKSHA reading practice and MARG audio in the student account or parent companion.", color: "indigo" },
          { time: "8–15", title: "Prepare recheck", text: "Keep one in-class question ready for learners who cannot access the phone at home.", color: "amber" },
        ],
      },
    ],
    "30": [
      {
        id: "mr-inference-30-reteach",
        title: "Reteach with a new reading routine",
        mode: "Teacher reteaches differently",
        summary: "Reread the passage using a three-step routine: fact, clue, reason.",
        why: "Choose this if many students missed the same reasoning step and you want to rebuild the habit properly.",
        deliverable: "All 11 learners answer two new “why” questions with a story clue.",
        timeline: [
          { time: "0–6", title: "Reread and mark facts", text: "Students mark what Anaya did in one color.", color: "indigo" },
          { time: "6–16", title: "Find clue lines", text: "Students mark the line that tells why the action mattered.", color: "rose" },
          { time: "16–24", title: "Reason aloud", text: "Pairs explain: fact plus clue means what?", color: "teal" },
          { time: "24–30", title: "Fresh question", text: "Give one new question from the same passage and collect answers.", color: "amber" },
        ],
      },
      {
        id: "mr-inference-30-rotation",
        title: "Three-station reading clinic",
        mode: "Teacher + peer helpers + independent task",
        summary: "Run one teacher table, one peer-helper table and one solo writing table.",
        why: "Best when you want to help the inference group while also keeping vocabulary and sequence groups productive.",
        deliverable: "Teacher notes who is ready, who needs vocabulary first and who needs another recheck.",
        timeline: [
          { time: "0–5", title: "Set stations", text: "Teacher table: inference. Helper table: sequence cards. Solo table: word-picture match.", color: "indigo" },
          { time: "5–20", title: "Rotate groups", text: "Each group spends 7 minutes at the station that matches their gap.", color: "rose" },
          { time: "20–27", title: "Whole-group share", text: "One learner from each table explains what helped them.", color: "teal" },
          { time: "27–30", title: "Exit note", text: "Learners write one clue and one reason.", color: "amber" },
        ],
      },
    ],
  },
  "mr-vocabulary": {
    "10": [
      {
        id: "mr-vocab-10-cards",
        title: "Picture-word bridge",
        mode: "Teacher-led word support",
        summary: "Use local pictures or quick sketches to make ‘जोपासना’ and ‘सावली’ concrete.",
        why: "These students are not stuck on the story first. They are stuck because key words are unclear.",
        deliverable: "Each child says one sentence using the word correctly.",
        timeline: [
          { time: "0–3", title: "Show two pictures", text: "Connect ‘जोपासना’ to caring for a plant and ‘सावली’ to shade under a tree.", color: "amber" },
          { time: "3–7", title: "Say local examples", text: "Students give examples from home, farm or school.", color: "indigo" },
          { time: "7–10", title: "Return to the sentence", text: "Read the original sentence again and ask what it means now.", color: "teal" },
        ],
      },
      {
        id: "mr-vocab-10-resource",
        title: "Send audio word recap",
        mode: "Home/self-study support",
        summary: "Send a short MARG audio note explaining the words in Marathi with examples.",
        why: "Good when the child needs repetition and parents can listen with them later.",
        deliverable: "Audio recap + one oral response tomorrow.",
        timeline: [
          { time: "0–2", title: "Record/send audio", text: "MARG prepares a simple explanation for the two words.", color: "teal" },
          { time: "2–6", title: "Give a notebook cue", text: "Children copy one example sentence to discuss at home.", color: "indigo" },
          { time: "6–10", title: "Plan oral check", text: "Tomorrow ask each learner to explain one word in their own words.", color: "amber" },
        ],
      },
    ],
    "15": [
      {
        id: "mr-vocab-15-game",
        title: "Word example game",
        mode: "Fun activity for the group",
        summary: "Students sort examples and non-examples of each word.",
        why: "Sorting makes meaning stronger than copying a definition.",
        deliverable: "Two sorted piles and one oral explanation per learner.",
        timeline: [
          { time: "0–3", title: "Introduce cards", text: "Mix examples and non-examples for ‘जोपासना’ and ‘सावली’.", color: "amber" },
          { time: "3–11", title: "Sort and defend", text: "Learners sort cards and explain why each belongs.", color: "indigo" },
          { time: "11–15", title: "Read sentence again", text: "Students reread the passage sentence and explain it simply.", color: "teal" },
        ],
      },
      {
        id: "mr-vocab-15-peer",
        title: "Helper-led word practice",
        mode: "Bright learners support",
        summary: "Classroom helpers listen to examples and correct only the word meaning.",
        why: "Useful if the teacher must support another group but wants vocabulary practice to continue.",
        deliverable: "Helpers mark who gave a correct example.",
        timeline: [
          { time: "0–3", title: "Teacher models", text: "Model one correct and one incorrect example.", color: "indigo" },
          { time: "3–12", title: "Helper circles", text: "Helpers ask each learner for one example and one non-example.", color: "teal" },
          { time: "12–15", title: "Teacher listens", text: "Check two learners and decide if recheck is needed.", color: "amber" },
        ],
      },
    ],
    "30": [
      {
        id: "mr-vocab-30-reteach",
        title: "Vocabulary-first rereading",
        mode: "Reteach the passage section",
        summary: "Teach the key words first, then reread the paragraph and ask meaning questions.",
        why: "Choose this if vocabulary is blocking comprehension in more than one question.",
        deliverable: "Students answer Q2 again and explain one passage sentence.",
        timeline: [
          { time: "0–8", title: "Build word meanings", text: "Use pictures, actions and local examples.", color: "amber" },
          { time: "8–16", title: "Reread paragraph", text: "Students stop at each key word and say its meaning.", color: "indigo" },
          { time: "16–24", title: "Apply to questions", text: "Return to Q2 and Q4 with the new meanings.", color: "rose" },
          { time: "24–30", title: "Mini recheck", text: "Ask one unseen sentence using the same words.", color: "teal" },
        ],
      },
    ],
  },
  "mr-sequence": {
    "10": [
      {
        id: "mr-seq-10-cards",
        title: "Four event cards",
        mode: "Fast activity",
        summary: "Let students arrange planting, watering, shade and care in the correct order.",
        why: "They know the events, but the order is not stable yet.",
        deliverable: "One arranged card sequence and oral retell.",
        timeline: [
          { time: "0–2", title: "Place mixed cards", text: "Give the group four illustrated event cards.", color: "indigo" },
          { time: "2–7", title: "Arrange and explain", text: "Ask: What happened first? What happened next? Why?", color: "teal" },
          { time: "7–10", title: "Retell once", text: "One learner retells while others correct the order.", color: "amber" },
        ],
      },
    ],
    "15": [
      {
        id: "mr-seq-15-peer",
        title: "Peer-led retell circle",
        mode: "Bright learners support",
        summary: "A classroom helper guides the group to retell the passage in order.",
        why: "Sequencing improves when students say the full story, not only number the events.",
        deliverable: "Every child says one event in order.",
        timeline: [
          { time: "0–3", title: "Assign helper prompts", text: "Prompt: first, after that, then, finally.", color: "teal" },
          { time: "3–12", title: "Retell circle", text: "Learners speak one event each and rebuild the story.", color: "indigo" },
          { time: "12–15", title: "Teacher check", text: "Ask one learner to explain why watering cannot come before planting.", color: "amber" },
        ],
      },
    ],
    "30": [
      {
        id: "mr-seq-30-storyboard",
        title: "Storyboard and retell",
        mode: "Activity plus writing",
        summary: "Students draw four boxes, order them and write one line below each.",
        why: "Drawing helps students hold the sequence before writing it.",
        deliverable: "A four-box story sequence in the notebook.",
        timeline: [
          { time: "0–6", title: "Draw four boxes", text: "Students sketch the four plant-care moments.", color: "indigo" },
          { time: "6–16", title: "Order and label", text: "Add first, next, then and finally below each sketch.", color: "teal" },
          { time: "16–25", title: "Partner retell", text: "Pairs exchange notebooks and retell from drawings.", color: "amber" },
          { time: "25–30", title: "Teacher recheck", text: "Ask two quick order questions.", color: "rose" },
        ],
      },
    ],
  },
  "mr-independent": {
    "10": [
      {
        id: "mr-independent-10-extension",
        title: "Short extension writing",
        mode: "Independent work",
        summary: "Give this group a small writing task while you support the priority group.",
        why: "They understood the passage and should stay engaged without needing reteaching.",
        deliverable: "Two-sentence new ending.",
        timeline: [
          { time: "0–2", title: "Give prompt", text: "What should Anaya do tomorrow? Why?", color: "teal" },
          { time: "2–8", title: "Write independently", text: "Students write two connected sentences.", color: "indigo" },
          { time: "8–10", title: "Share one", text: "One learner reads aloud while teacher notes expression.", color: "amber" },
        ],
      },
    ],
    "15": [
      {
        id: "mr-independent-15-helper",
        title: "Prepare them as helpers",
        mode: "Peer support preparation",
        summary: "Let them practise asking good questions before helping a support group.",
        why: "They can answer, but need structure before explaining to classmates.",
        deliverable: "One helper prompt card.",
        timeline: [
          { time: "0–5", title: "Show good prompts", text: "Teach them to ask “Which line tells you?” instead of giving answers.", color: "teal" },
          { time: "5–12", title: "Role play", text: "Pairs practise helper and learner roles.", color: "indigo" },
          { time: "12–15", title: "Assign support", text: "Teacher chooses who can help tomorrow.", color: "amber" },
        ],
      },
    ],
    "30": [
      {
        id: "mr-independent-30-project",
        title: "Create a mini reading task",
        mode: "Extension activity",
        summary: "Students create one new question from the passage and an answer with proof.",
        why: "This keeps strong learners challenged without moving away from the same lesson.",
        deliverable: "One student-made question for tomorrow’s warm-up.",
        timeline: [
          { time: "0–8", title: "Find a good clue", text: "Students choose one line that can support a question.", color: "teal" },
          { time: "8–20", title: "Write question and answer", text: "They create a “why” or “how do you know” question.", color: "indigo" },
          { time: "20–30", title: "Peer review", text: "Pairs check whether the answer has proof from the story.", color: "amber" },
        ],
      },
    ],
  },
  "mr-peer-teachers": {
    "10": [
      {
        id: "mr-peer-10-brief",
        title: "Brief classroom helpers",
        mode: "Peer support setup",
        summary: "Give helpers a prompt card and assign one support group.",
        why: "Bright learners can help discussion, but the teacher should keep the task bounded.",
        deliverable: "Each helper asks two prompts and reports who still needs teacher help.",
        timeline: [
          { time: "0–3", title: "Teacher briefing", text: "Explain: do not give the answer, ask for the clue.", color: "teal" },
          { time: "3–8", title: "Helper practice", text: "Helpers practise prompts with one partner.", color: "indigo" },
          { time: "8–10", title: "Assign groups", text: "Teacher pairs helpers with vocabulary, sequence or evidence groups.", color: "amber" },
        ],
      },
    ],
    "15": [
      {
        id: "mr-peer-15-station",
        title: "Run a helper station",
        mode: "Peer-led station",
        summary: "Helpers run one simple station while teacher works with the highest-priority group.",
        why: "Good when the teacher has limited time and wants classmates to get more speaking practice.",
        deliverable: "Helper station notes: who answered with proof, who guessed.",
        timeline: [
          { time: "0–4", title: "Set station rules", text: "Helpers ask, listen and note. They do not mark students wrong publicly.", color: "teal" },
          { time: "4–12", title: "Station work", text: "Support learners answer one prompt with a story clue.", color: "indigo" },
          { time: "12–15", title: "Teacher debrief", text: "Helpers tell the teacher which learners still need help.", color: "amber" },
        ],
      },
    ],
    "30": [
      {
        id: "mr-peer-30-rotation",
        title: "Peer-assisted rotation",
        mode: "Teacher plus helpers",
        summary: "Use helpers to run two stations while teacher teaches the priority group.",
        why: "This lets one teacher support multiple groups without turning helpers into replacement teachers.",
        deliverable: "Three station notes and one whole-class share.",
        timeline: [
          { time: "0–6", title: "Brief helpers", text: "Give each helper one station card and one safety rule.", color: "teal" },
          { time: "6–22", title: "Rotate groups", text: "Teacher handles evidence group. Helpers run vocabulary and sequence practice.", color: "indigo" },
          { time: "22–28", title: "Bring class together", text: "One child from each station shares what helped.", color: "amber" },
          { time: "28–30", title: "Teacher closes", text: "Clarify the correct reasoning and next recheck.", color: "rose" },
        ],
      },
    ],
  },
};

function getMarathiActionOptions(group: DiagnosisGroup | undefined, minutes: string) {
  const fallbackGroupId = group?.id ?? diagnosisProfiles.marathi.priorityGroupId;
  const groupOptions = marathiActionLibrary[fallbackGroupId] ?? marathiActionLibrary["mr-inference"];
  return groupOptions[minutes] ?? groupOptions["15"] ?? [];
}

function getPeerSupportMapping(targetGroup: DiagnosisGroup | undefined, profile: DiagnosisProfile = diagnosisProfiles.marathi) {
  const helperGroup = profile.groups.find((group) => group.id === "mr-peer-teachers");
  const helpers = helperGroup?.learners ?? [];
  const learners = targetGroup?.peerTeacher
    ? profile.groups.find((group) => group.id === profile.priorityGroupId)?.learners ?? []
    : targetGroup?.learners ?? [];
  return helpers.map((helper, index) => ({
    helper,
    learners: learners.filter((_, learnerIndex) => learnerIndex % Math.max(helpers.length, 1) === index),
  })).filter((mapping) => mapping.learners.length > 0);
}

const marathiRecheckPlans: RecheckGroupPlan[] = [
  {
    groupId: "mr-inference",
    question: "अनयाने शाळेपूर्वी रोपाला पाणी घातले. हे महत्त्वाचे का होते हे गोष्टीतील कोणती ओळ सांगते?",
    format: "पुरावा अधोरेखित करा + कारणाचे एक वाक्य लिहा",
    checkFor: "Can connect a story clue to a reason, not only repeat a fact.",
  },
  {
    groupId: "mr-vocabulary",
    question: "‘जोपासना’ वापरून एक वाक्य लिहा. मग ‘सावली’चा अर्थ तुमच्या शब्दांत सांगा.",
    format: "शब्द वापरून वाक्य + तोंडी अर्थ",
    checkFor: "Can use the two words in context without copying the textbook sentence.",
  },
  {
    groupId: "mr-sequence",
    question: "क्रम लावा: सावली मिळाली, रोप लावले, पाणी घातले, रोप वाढताना पाहिले.",
    format: "घटनांना क्रमांक द्या + एकदा पुन्हा सांगा",
    checkFor: "Can keep the plant-care steps in the correct order.",
  },
  {
    groupId: "mr-independent",
    question: "दोन नवीन ओळी लिहा: अनयाने उद्या काय करावे आणि का?",
    format: "छोटे विस्तार लेखन",
    checkFor: "Can extend the passage with a clear reason.",
  },
];

const marathiRecheckResults = [
  { groupId: "mr-inference", improved: 8, stillNeed: 3, insight: "Most learners now point to a clue before answering. Three still give a reason from memory without locating the line." },
  { groupId: "mr-vocabulary", improved: 5, stillNeed: 2, insight: "Word-picture practice worked for ‘सावली’. Two learners still use ‘जोपासना’ as a copied word, so repeat local examples." },
  { groupId: "mr-sequence", improved: 7, stillNeed: 2, insight: "Event cards helped ordering. Two learners reversed watering and shade, so use one more oral retell." },
  { groupId: "mr-independent", improved: 10, stillNeed: 1, insight: "Extension writing is stronger. One learner wrote correct facts but needs help joining ideas with ‘because’." },
];

const subjectLessonDetails: Record<SubjectId, {
  subject: string;
  lesson: string;
  focus: string;
  voiceNote: string;
  typedNote: string;
  boardTitle: string;
  boardHighlight: string;
  boardLines: string[];
  method: string;
  outcomes: string;
}> = {
  marathi: {
    subject: "मराठी · सुलभभारती",
    lesson: "पाठ · आंब्याचे रोप",
    focus: "वाचन आकलन · शब्दसंग्रह · घटनाक्रम · अनुमान",
    voiceNote: "“आज आम्ही ‘आंब्याचे रोप’ हा उतारा वाचला. ‘जोपासना’ आणि ‘सावली’ या नवीन शब्दांचे अर्थ समजून घेतले. मुलांनी घटनांचा क्रम लावला आणि अनयाने रोपाला पाणी का घातले हे उताऱ्यातील पुराव्याच्या आधारे लिहिले.”",
    typedNote: "‘आंब्याचे रोप’ हा उतारा वाचला. नवीन शब्द: जोपासना, सावली. मुलांनी घटनाक्रम लावला आणि अनयाने रोपाला पाणी का घातले याचे कारण उताऱ्यातील पुराव्यासह लिहिले.",
    boardTitle: "मराठी · आंब्याचे रोप",
    boardHighlight: "जोपासना · सावली",
    boardLines: ["घटनांचा योग्य क्रम लावा", "अनयाने रोपाला पाणी का घातले?", "उताऱ्यातील एक पुरावा लिहा"],
    method: "शिक्षक वाचन → विद्यार्थी वाचन → शब्दार्थ चर्चा → पुराव्यावर आधारित लघुउत्तर",
    outcomes: "संदर्भातून शब्दार्थ समजणे · घटनाक्रम लावणे · माहिती शोधणे · उताऱ्यातील पुराव्याने अनुमान मांडणे",
  },
  english: {
    subject: "English",
    lesson: "Unit · The Little Plant",
    focus: "Reading comprehension · Vocabulary · Sequencing · Sentence writing",
    voiceNote: "“आज इंग्रजीमध्ये ‘The Little Plant’ हा छोटा उतारा वाचला. seed, sprout आणि shade हे नवीन शब्द घेतले. मुलांनी first, then आणि finally वापरून घटनांचा क्रम लिहिला आणि Ria ने रोपाला पाणी का घातले हे एका वाक्यात सांगितले.”",
    typedNote: "Read ‘The Little Plant’. Introduced seed, sprout and shade. Learners arranged the events using first, then and finally, and wrote one sentence explaining why Ria watered the plant.",
    boardTitle: "English · The Little Plant",
    boardHighlight: "seed → sprout → plant",
    boardLines: ["New words: seed, sprout, shade", "First → Then → Finally", "Why did Ria water the plant?"],
    method: "मोठ्याने वाचन → चित्र संकेत → शब्दसंग्रह वापर → क्रमदर्शक शब्द → एका वाक्यात स्पष्टीकरण",
    outcomes: "नवीन शब्द समजणे · घटनाक्रम लावणे · क्रमदर्शक शब्द वापरणे · सोपे स्पष्टीकरण लिहिणे",
  },
  hindi: {
    subject: "हिंदी",
    lesson: "पाठ · ईमानदार बालक",
    focus: "पठन-बोध · शब्दार्थ · घटनाक्रम · मूल्य-आधारित प्रतिक्रिया",
    voiceNote: "“आज हिंदीमध्ये ‘ईमानदार बालक’ हा पाठ वाचला. ईमानदारी, सहायता आणि निर्णय या शब्दांचे अर्थ घेतले. मुलांनी गोष्टीतील घटनांचा क्रम लावला आणि बालकाने बटुआ परत का दिला हे स्वतःच्या शब्दांत लिहिले.”",
    typedNote: "‘ईमानदार बालक’ पाठ पढ़ा। नए शब्द: ईमानदारी, सहायता, निर्णय। विद्यार्थियों ने घटनाओं का क्रम लिखा और बालक ने बटुआ क्यों लौटाया, इसका उत्तर अपने शब्दों में दिया।",
    boardTitle: "हिंदी · ईमानदार बालक",
    boardHighlight: "ईमानदारी · सहायता",
    boardLines: ["घटनाओं का क्रम लिखो", "बालक ने बटुआ क्यों लौटाया?", "अपने शब्दों में उत्तर दो"],
    method: "शिक्षक वाचन → शब्दार्थ → घटनाक्रम → छोटा चिंतनात्मक प्रतिसाद",
    outcomes: "शब्दार्थ समजणे · घटनाक्रम लावणे · मुख्य मूल्य ओळखणे · पात्राचा निर्णय समजावणे",
  },
  mathematics: {
    subject: "गणित",
    lesson: "प्रकरण · अपूर्णांक",
    focus: "सममूल्य पूर्ण · एकक अपूर्णांक · तुलना · कारणमीमांसा",
    voiceNote: "“आज मी पाचवीला अपूर्णांक शिकवले. एकाच आकाराच्या पोळीचे चार आणि आठ समान भाग करून एक चतुर्थांश आणि एक अष्टमांश यांची तुलना केली. भागांची संख्या वाढली की प्रत्येक भाग लहान होतो हे चित्र आणि चिन्हांमधून समजावले.”",
    typedNote: "एकाच आकाराच्या पोळीचे ४ आणि ८ समान भाग करून ¼ आणि ⅛ यांची तुलना केली. चित्र → छायांकित भाग → अपूर्णांक चिन्ह असा क्रम वापरला. मुलांनी कोणता भाग मोठा आहे आणि का, हे लिहिले.",
    boardTitle: "गणित · अपूर्णांक",
    boardHighlight: "¼ > ⅛",
    boardLines: ["संपूर्ण आकार समान असला पाहिजे", "जास्त समान भाग → प्रत्येक भाग लहान", "चित्र काढा आणि कारण लिहा"],
    method: "दैनंदिन पोळीचे उदाहरण → समान भागांची चित्रे → रंगवलेले भाग → अपूर्णांक चिन्हे → तोंडी कारण",
    outcomes: "एकक अपूर्णांक दाखवणे · ¼ आणि ⅛ ची तुलना करणे · समान पूर्णाची अट वापरणे · जास्त समान भागांमुळे प्रत्येक भाग लहान होतो हे समजावणे",
  },
  "evs-1": {
    subject: "परिसर अभ्यास · भाग १",
    lesson: "घटक · पाण्याची बचत",
    focus: "पाण्याचे स्रोत · दैनंदिन वापर · बचतीचे उपाय · नागरी जबाबदारी",
    voiceNote: "“आज परिसर अभ्यास भाग एकमध्ये पाण्याची बचत घेतली. विहीर, नदी, धरण आणि नळ हे पाण्याचे स्रोत ओळखले. घरात कुठे पाणी वापरतो याची यादी केली आणि पाणी वाचवण्यासाठी प्रत्येक मुलाने तीन उपाय सांगितले.”",
    typedNote: "पाण्याचे स्रोत आणि घरातील वापर यावर चर्चा केली. विद्यार्थ्यांनी पाणी वाचवण्याचे तीन उपाय लिहिले: नळ बंद ठेवणे, बादली वापरणे आणि गळती त्वरित कळवणे.",
    boardTitle: "परिसर अभ्यास · भाग १",
    boardHighlight: "पाणी वाचवा",
    boardLines: ["स्रोत: नदी · विहीर · धरण · नळ", "घरात पाणी कुठे वापरतो?", "पाणी वाचवण्याचे ३ उपाय लिहा"],
    method: "स्थानिक उदाहरणे → पाण्याच्या स्रोतांचे वर्गीकरण → घरातील वापर नोंदवणे → उपयोगी बचत उपाय सुचवणे",
    outcomes: "पाण्याचे स्रोत ओळखणे · दैनंदिन वापराशी जोडणे · शक्य बचत उपाय सुचवणे · सामायिक नागरी जबाबदारी समजणे",
  },
  "evs-2": {
    subject: "परिसर अभ्यास · भाग २",
    lesson: "घटक · नकाशा आणि दिशा",
    focus: "मुख्य दिशा · महाराष्ट्राचा नकाशा · स्थान ओळख · साधा नकाशा-वाचन",
    voiceNote: "“आज परिसर अभ्यास भाग दोनमध्ये नकाशा आणि दिशा शिकवल्या. उत्तर, दक्षिण, पूर्व आणि पश्चिम या दिशा समजावल्या. महाराष्ट्राच्या नकाशावर मुंबई, पुणे आणि अरबी समुद्र शोधले. मुलांनी शाळेपासून घरापर्यंतचा साधा नकाशा काढला.”",
    typedNote: "मुख्य दिशा शिकवल्या: उत्तर, दक्षिण, पूर्व, पश्चिम. महाराष्ट्राच्या नकाशावर मुंबई, पुणे आणि अरबी समुद्र दाखवले. विद्यार्थ्यांनी शाळेपासून घरापर्यंतचा साधा नकाशा काढला.",
    boardTitle: "परिसर अभ्यास · भाग २",
    boardHighlight: "उत्तर ↑",
    boardLines: ["पश्चिम ←  दिशा  → पूर्व", "दक्षिण ↓", "महाराष्ट्राच्या नकाशावर ठिकाणे शोधा"],
    method: "फळ्यावर दिशा-चिन्ह → महाराष्ट्र नकाशा निरीक्षण → परिचित ठिकाणे शोधणे → साधा मार्ग नकाशा काढणे",
    outcomes: "चार मुख्य दिशा सांगणे · साधा नकाशा वाचणे · परिचित ठिकाणे शोधणे · मूलभूत मार्ग नकाशा काढणे",
  },
};

const lessonAlternatives: Record<SubjectId, string[]> = {
  marathi: ["पाठ · आंब्याचे रोप", "पाठ · नदीचे गाणे", "पाठ · छोटासा बहाद्दर"],
  english: ["Unit · The Little Plant", "Unit · Be a Good Listener", "Unit · The Golden Touch"],
  hindi: ["पाठ · ईमानदार बालक", "पाठ · मेहनत का फल", "पाठ · मित्रता"],
  mathematics: ["प्रकरण · अपूर्णांक", "प्रकरण · कोन", "प्रकरण · मापन"],
  "evs-1": ["घटक · पाण्याची बचत", "घटक · आपले अन्न", "घटक · सजीवांचे परस्पर संबंध"],
  "evs-2": ["घटक · नकाशा आणि दिशा", "घटक · आपला जिल्हा", "घटक · वाहतूक आणि दळणवळण"],
};

type LessonDetailsBySubject = typeof subjectLessonDetails;
type QuestionDimensionsBySubject = typeof questionDimensions;
type QuestionBanksBySubject = typeof subjectQuestionBanks;

const mediumLessonDetails: Record<Locale, LessonDetailsBySubject> = {
  mr: subjectLessonDetails,
  en: {
    marathi: {
      ...subjectLessonDetails.marathi,
      subject: "Marathi · Sulabhbharati",
      focus: "Reading comprehension · Vocabulary · Sequence · Inference",
      method: "Teacher read-aloud → learner reading → vocabulary discussion → evidence-based short answer",
      outcomes: "Understand words in context · Sequence events · Retrieve details · Support an inference with passage evidence",
    },
    english: {
      subject: "English",
      lesson: "Unit · The Little Plant",
      focus: "Reading comprehension · Vocabulary · Sequencing · Sentence writing",
      voiceNote: "“Today in English we read ‘The Little Plant’. We introduced seed, sprout and shade. Learners used first, then and finally to sequence the story and wrote why Ria watered the plant.”",
      typedNote: "Read ‘The Little Plant’. Introduced seed, sprout and shade. Learners arranged events using first, then and finally and wrote one explanation sentence.",
      boardTitle: "English · The Little Plant",
      boardHighlight: "seed → sprout → plant",
      boardLines: ["New words: seed, sprout, shade", "First → Then → Finally", "Why did Ria water the plant?"],
      method: "Read-aloud → picture cues → vocabulary use → sequence words → one-sentence explanation",
      outcomes: "Understand new words · Sequence events · Use time-order words · Write a simple explanation",
    },
    hindi: {
      ...subjectLessonDetails.hindi,
      subject: "Hindi",
      focus: "Reading comprehension · Word meaning · Sequence · Value-based response",
      method: "Teacher reading → word meanings → event ordering → short reflective response",
      outcomes: "Understand vocabulary · Sequence events · Identify the central value · Explain a character's decision",
    },
    mathematics: {
      subject: "Mathematics",
      lesson: "Chapter · Fractions",
      focus: "Same whole · Unit fractions · Comparison · Reasoning",
      voiceNote: "“Today I taught Class 5 fractions. We compared one-fourth and one-eighth using two same-sized rotis. Students saw that when the number of equal parts increases, each part becomes smaller.”",
      typedNote: "Compared ¼ and ⅛ using same-sized rotis. Used picture → shaded part → fraction symbol. Students wrote which part is larger and why.",
      boardTitle: "Mathematics · Fractions",
      boardHighlight: "¼ > ⅛",
      boardLines: ["The whole must be the same size", "More equal parts → each part is smaller", "Draw and explain your reason"],
      method: "Everyday roti example → equal-part drawings → shaded models → fraction symbols → oral reasoning",
      outcomes: "Represent unit fractions · Compare ¼ and ⅛ · Apply the same-whole condition · Explain why more equal parts make each part smaller",
    },
    "evs-1": {
      subject: "EVS · Part 1",
      lesson: "Unit · Saving Water",
      focus: "Water sources · Daily use · Conservation habits · Civic responsibility",
      voiceNote: "“Today in EVS Part 1 we discussed saving water. Students identified wells, rivers, dams and taps. They listed where water is used at home and suggested three ways to save it.”",
      typedNote: "Discussed water sources and household use. Students wrote three ways to save water: close taps, use a bucket and report leaks quickly.",
      boardTitle: "EVS · Saving Water",
      boardHighlight: "Save water",
      boardLines: ["Sources: river · well · dam · tap", "Where do we use water at home?", "Write 3 ways to save water"],
      method: "Local examples → classify water sources → map household use → propose practical conservation actions",
      outcomes: "Identify water sources · Connect water to daily use · Suggest feasible conservation actions · Recognize shared civic responsibility",
    },
    "evs-2": {
      subject: "EVS · Part 2",
      lesson: "Unit · Maps and Directions",
      focus: "Cardinal directions · Maharashtra map · Location · Simple map reading",
      voiceNote: "“Today in EVS Part 2 we learnt maps and directions. We discussed north, south, east and west. Students located Mumbai, Pune and the Arabian Sea on the Maharashtra map.”",
      typedNote: "Taught north, south, east and west. Located Mumbai, Pune and the Arabian Sea on the Maharashtra map. Students drew a simple route from school to home.",
      boardTitle: "EVS · Maps and Directions",
      boardHighlight: "North ↑",
      boardLines: ["West ← directions → East", "South ↓", "Find places on the Maharashtra map"],
      method: "Direction cross on board → Maharashtra map observation → locate familiar places → draw a simple route map",
      outcomes: "Name four cardinal directions · Read a simple map · Locate familiar places · Draw a basic route map",
    },
  },
  hi: {
    marathi: {
      ...subjectLessonDetails.marathi,
      subject: "मराठी · सुलभभारती",
      focus: "पठन-बोध · शब्दार्थ · घटनाक्रम · अनुमान",
      method: "शिक्षक वाचन → विद्यार्थी वाचन → शब्दार्थ चर्चा → प्रमाण-आधारित छोटा उत्तर",
      outcomes: "संदर्भ में शब्द समझना · घटनाएँ क्रम से लगाना · जानकारी ढूँढना · पाठ के प्रमाण से अनुमान लिखना",
    },
    english: {
      subject: "अंग्रेज़ी",
      lesson: "Unit · The Little Plant",
      focus: "पठन-बोध · शब्दावली · क्रम · वाक्य लेखन",
      voiceNote: "“आज अंग्रेज़ी में ‘The Little Plant’ पढ़ा। seed, sprout और shade शब्द लिए। बच्चों ने first, then, finally से क्रम लिखा और Ria ने पौधे को पानी क्यों दिया, यह लिखा।”",
      typedNote: "‘The Little Plant’ पढ़ा। नए शब्द: seed, sprout, shade। बच्चों ने first, then, finally से घटनाओं का क्रम लिखा और एक कारण वाक्य लिखा।",
      boardTitle: "अंग्रेज़ी · The Little Plant",
      boardHighlight: "seed → sprout → plant",
      boardLines: ["New words: seed, sprout, shade", "First → Then → Finally", "Why did Ria water the plant?"],
      method: "वाचन → चित्र संकेत → शब्द उपयोग → क्रम शब्द → छोटा कारण वाक्य",
      outcomes: "नए शब्द समझना · घटनाएँ क्रम से लगाना · क्रम शब्दों का उपयोग · सरल स्पष्टीकरण लिखना",
    },
    hindi: {
      subject: "हिंदी",
      lesson: "पाठ · ईमानदार बालक",
      focus: "पठन-बोध · शब्दार्थ · घटनाक्रम · मूल्य-आधारित प्रतिक्रिया",
      voiceNote: "“आज हिंदी में ‘ईमानदार बालक’ पाठ पढ़ा। ईमानदारी, सहायता और निर्णय शब्दों के अर्थ लिए। बच्चों ने घटनाओं का क्रम लगाया और बालक ने बटुआ क्यों लौटाया, यह लिखा।”",
      typedNote: "‘ईमानदार बालक’ पाठ पढ़ा। नए शब्द: ईमानदारी, सहायता, निर्णय। विद्यार्थियों ने घटनाओं का क्रम लिखा और बालक ने बटुआ क्यों लौटाया, इसका उत्तर अपने शब्दों में दिया।",
      boardTitle: "हिंदी · ईमानदार बालक",
      boardHighlight: "ईमानदारी · सहायता",
      boardLines: ["घटनाओं का क्रम लिखो", "बालक ने बटुआ क्यों लौटाया?", "अपने शब्दों में उत्तर दो"],
      method: "शिक्षक वाचन → शब्दार्थ → घटनाक्रम → छोटी चिंतनात्मक प्रतिक्रिया",
      outcomes: "शब्दार्थ समझना · घटनाओं का क्रम लगाना · मुख्य मूल्य पहचानना · पात्र का निर्णय समझाना",
    },
    mathematics: {
      subject: "गणित",
      lesson: "अध्याय · भिन्न",
      focus: "समान पूर्ण · इकाई भिन्न · तुलना · कारण बताना",
      voiceNote: "“आज मैंने पाँचवीं को भिन्न पढ़ाया। एक ही आकार की रोटी के चार और आठ बराबर भाग बनाकर ¼ और ⅛ की तुलना की। बच्चों ने समझा कि बराबर भागों की संख्या बढ़े तो हर भाग छोटा होता है।”",
      typedNote: "एक ही आकार की रोटी के ४ और ८ बराबर भाग बनाकर ¼ और ⅛ की तुलना की। चित्र → रंगा हुआ भाग → भिन्न चिह्न का क्रम उपयोग किया। बच्चों ने कौन सा भाग बड़ा है और क्यों, यह लिखा।",
      boardTitle: "गणित · भिन्न",
      boardHighlight: "¼ > ⅛",
      boardLines: ["पूर्ण आकार समान होना चाहिए", "अधिक बराबर भाग → हर भाग छोटा", "चित्र बनाओ और कारण लिखो"],
      method: "रोटी का उदाहरण → बराबर भागों के चित्र → रंगे हुए मॉडल → भिन्न चिह्न → मौखिक कारण",
      outcomes: "इकाई भिन्न दिखाना · ¼ और ⅛ की तुलना करना · समान पूर्ण की शर्त लागू करना · कारण समझाना",
    },
    "evs-1": {
      subject: "पर्यावरण अध्ययन · भाग १",
      lesson: "इकाई · पानी की बचत",
      focus: "जल स्रोत · दैनिक उपयोग · बचत के उपाय · नागरिक जिम्मेदारी",
      voiceNote: "“आज पर्यावरण अध्ययन भाग १ में पानी की बचत ली। कुआँ, नदी, बाँध और नल जैसे स्रोत पहचाने। बच्चों ने घर में पानी कहाँ उपयोग होता है और पानी बचाने के तीन उपाय लिखे।”",
      typedNote: "पानी के स्रोत और घर के उपयोग पर चर्चा की। विद्यार्थियों ने पानी बचाने के तीन उपाय लिखे: नल बंद रखना, बाल्टी उपयोग करना और रिसाव तुरंत बताना।",
      boardTitle: "पर्यावरण · पानी की बचत",
      boardHighlight: "पानी बचाओ",
      boardLines: ["स्रोत: नदी · कुआँ · बाँध · नल", "घर में पानी कहाँ उपयोग होता है?", "पानी बचाने के ३ उपाय लिखो"],
      method: "स्थानीय उदाहरण → जल स्रोतों का वर्गीकरण → घर के उपयोग की सूची → व्यावहारिक बचत उपाय",
      outcomes: "जल स्रोत पहचानना · दैनिक उपयोग से जोड़ना · व्यावहारिक बचत उपाय सुझाना · साझा जिम्मेदारी समझना",
    },
    "evs-2": {
      subject: "पर्यावरण अध्ययन · भाग २",
      lesson: "इकाई · नक्शा और दिशाएँ",
      focus: "मुख्य दिशाएँ · महाराष्ट्र का नक्शा · स्थान पहचान · सरल नक्शा पढ़ना",
      voiceNote: "“आज पर्यावरण अध्ययन भाग २ में नक्शा और दिशाएँ सिखाईं। उत्तर, दक्षिण, पूर्व और पश्चिम समझाए। महाराष्ट्र के नक्शे पर मुंबई, पुणे और अरब सागर खोजे।”",
      typedNote: "मुख्य दिशाएँ सिखाईं: उत्तर, दक्षिण, पूर्व, पश्चिम। महाराष्ट्र के नक्शे पर मुंबई, पुणे और अरब सागर दिखाए। विद्यार्थियों ने स्कूल से घर तक का सरल नक्शा बनाया।",
      boardTitle: "पर्यावरण · नक्शा और दिशाएँ",
      boardHighlight: "उत्तर ↑",
      boardLines: ["पश्चिम ← दिशा → पूर्व", "दक्षिण ↓", "महाराष्ट्र के नक्शे पर स्थान खोजो"],
      method: "बोर्ड पर दिशा-चिह्न → महाराष्ट्र नक्शा निरीक्षण → परिचित स्थान खोजो → सरल मार्ग नक्शा बनाओ",
      outcomes: "चार दिशाओं के नाम · सरल नक्शा पढ़ना · परिचित स्थान पहचानना · मूल मार्ग नक्शा बनाना",
    },
  },
};

const mediumLessonAlternatives: Record<Locale, Record<SubjectId, string[]>> = {
  mr: lessonAlternatives,
  en: {
    marathi: lessonAlternatives.marathi,
    english: ["Unit · The Little Plant", "Unit · Be a Good Listener", "Unit · The Golden Touch"],
    hindi: lessonAlternatives.hindi,
    mathematics: ["Chapter · Fractions", "Chapter · Angles", "Chapter · Measurement"],
    "evs-1": ["Unit · Saving Water", "Unit · Our Food", "Unit · Interdependence of Living Things"],
    "evs-2": ["Unit · Maps and Directions", "Unit · Our District", "Unit · Transport and Communication"],
  },
  hi: {
    marathi: lessonAlternatives.marathi,
    english: lessonAlternatives.english,
    hindi: ["पाठ · ईमानदार बालक", "पाठ · मेहनत का फल", "पाठ · मित्रता"],
    mathematics: ["अध्याय · भिन्न", "अध्याय · कोण", "अध्याय · मापन"],
    "evs-1": ["इकाई · पानी की बचत", "इकाई · हमारा भोजन", "इकाई · जीवों के परस्पर संबंध"],
    "evs-2": ["इकाई · नक्शा और दिशाएँ", "इकाई · हमारा जिला", "इकाई · परिवहन और संचार"],
  },
};

const mediumQuestionDimensions: Record<Locale, QuestionDimensionsBySubject> = {
  en: questionDimensions,
  mr: {
    marathi: [
      { label: "माहिती आठवणे", color: "indigo" },
      { label: "शब्दार्थ", color: "amber" },
      { label: "घटनाक्रम", color: "teal" },
      { label: "अनुमान", color: "rose" },
      { label: "अभिव्यक्ती", color: "violet" },
    ],
    english: [
      { label: "आकलन", color: "indigo" },
      { label: "शब्दसंग्रह", color: "amber" },
      { label: "क्रम", color: "teal" },
      { label: "भाषा वापर", color: "rose" },
      { label: "अभिव्यक्ती", color: "violet" },
    ],
    hindi: [
      { label: "आकलन", color: "indigo" },
      { label: "शब्दार्थ", color: "amber" },
      { label: "घटनाक्रम", color: "teal" },
      { label: "अनुमान", color: "rose" },
      { label: "अभिव्यक्ती", color: "violet" },
    ],
    mathematics: [
      { label: "आठवण", color: "indigo" },
      { label: "मांडणी", color: "amber" },
      { label: "संकल्पना", color: "teal" },
      { label: "उपयोग", color: "rose" },
      { label: "कारणमीमांसा", color: "violet" },
    ],
    "evs-1": [
      { label: "आठवण", color: "indigo" },
      { label: "वर्गीकरण", color: "amber" },
      { label: "कारण-परिणाम", color: "teal" },
      { label: "उपयोग", color: "rose" },
      { label: "चिंतन", color: "violet" },
    ],
    "evs-2": [
      { label: "आठवण", color: "indigo" },
      { label: "नकाशा-वाचन", color: "amber" },
      { label: "उपयोग", color: "teal" },
      { label: "अवकाशीय विचार", color: "rose" },
      { label: "मांडणी", color: "violet" },
    ],
  },
  hi: {
    marathi: [
      { label: "जानकारी", color: "indigo" },
      { label: "शब्दार्थ", color: "amber" },
      { label: "घटनाक्रम", color: "teal" },
      { label: "अनुमान", color: "rose" },
      { label: "अभिव्यक्ति", color: "violet" },
    ],
    english: [
      { label: "पठन-बोध", color: "indigo" },
      { label: "शब्दावली", color: "amber" },
      { label: "क्रम", color: "teal" },
      { label: "भाषा उपयोग", color: "rose" },
      { label: "अभिव्यक्ति", color: "violet" },
    ],
    hindi: [
      { label: "पठन-बोध", color: "indigo" },
      { label: "शब्दार्थ", color: "amber" },
      { label: "घटनाक्रम", color: "teal" },
      { label: "अनुमान", color: "rose" },
      { label: "अभिव्यक्ति", color: "violet" },
    ],
    mathematics: [
      { label: "स्मरण", color: "indigo" },
      { label: "प्रस्तुतीकरण", color: "amber" },
      { label: "संकल्पना", color: "teal" },
      { label: "अनुप्रयोग", color: "rose" },
      { label: "कारण", color: "violet" },
    ],
    "evs-1": [
      { label: "स्मरण", color: "indigo" },
      { label: "वर्गीकरण", color: "amber" },
      { label: "कारण-परिणाम", color: "teal" },
      { label: "अनुप्रयोग", color: "rose" },
      { label: "चिंतन", color: "violet" },
    ],
    "evs-2": [
      { label: "स्मरण", color: "indigo" },
      { label: "नक्शा-पठन", color: "amber" },
      { label: "अनुप्रयोग", color: "teal" },
      { label: "स्थानिक विचार", color: "rose" },
      { label: "प्रस्तुतीकरण", color: "violet" },
    ],
  },
};

const mediumQuestionBanks: Record<Locale, QuestionBanksBySubject> = {
  mr: subjectQuestionBanks,
  en: {
    marathi: subjectQuestionBanks.marathi,
    english: subjectQuestionBanks.english,
    hindi: subjectQuestionBanks.hindi,
    mathematics: {
      "Chapter · Fractions": [
        { id: "Q1", dimension: "Recall", text: "In the fraction ⅛, which number is the numerator and which is the denominator?", type: "Symbol recognition", color: "indigo" },
        { id: "Q2", dimension: "Representation", text: "Divide a circle into 4 equal parts, shade 1 part and write the fraction.", type: "Visual representation", color: "amber" },
        { id: "Q3", dimension: "Conceptual", text: "Using two same-sized rotis, which part is bigger: ¼ or ⅛?", type: "Same-whole comparison", color: "teal" },
        { id: "Q4", dimension: "Application", text: "One roti is shared by 4 children and an equal roti by 8 children. Which group gets the bigger piece?", type: "Everyday application", color: "rose" },
        { id: "Q5", dimension: "Reasoning", text: "Why is ¼ bigger than ⅛? Explain with a drawing or one sentence.", type: "Reasoning", color: "violet" },
      ],
    },
    "evs-1": {
      "Unit · Saving Water": [
        { id: "Q1", dimension: "Recall", text: "Write any three sources of water.", type: "Recall", color: "indigo" },
        { id: "Q2", dimension: "Classification", text: "Separate natural water sources from supply points: river, dam, tap, well.", type: "Classification", color: "amber" },
        { id: "Q3", dimension: "Cause-effect", text: "What can happen if a leaking tap is not repaired?", type: "Cause and effect", color: "teal" },
        { id: "Q4", dimension: "Application", text: "Write three practical ways to save water at home.", type: "Local action", color: "rose" },
        { id: "Q5", dimension: "Reflection", text: "What class rule can stop water wastage in school?", type: "Civic responsibility", color: "violet" },
      ],
    },
    "evs-2": {
      "Unit · Maps and Directions": [
        { id: "Q1", dimension: "Recall", text: "Name the four main directions.", type: "Recall", color: "indigo" },
        { id: "Q2", dimension: "Map reading", text: "On a Maharashtra map, point to Pune and Mumbai.", type: "Map reading", color: "amber" },
        { id: "Q3", dimension: "Application", text: "If your house is east of school, which direction will you walk to return home?", type: "Direction use", color: "teal" },
        { id: "Q4", dimension: "Spatial reasoning", text: "If you face east and turn left, which direction are you facing?", type: "Spatial reasoning", color: "rose" },
        { id: "Q5", dimension: "Representation", text: "Draw a simple route map from school to your home.", type: "Representation", color: "violet" },
      ],
    },
  },
  hi: {
    marathi: subjectQuestionBanks.marathi,
    english: subjectQuestionBanks.english,
    hindi: subjectQuestionBanks.hindi,
    mathematics: {
      "अध्याय · भिन्न": [
        { id: "Q1", dimension: "स्मरण", text: "भिन्न ⅛ में अंश और हर कौन से हैं?", type: "चिह्न पहचान", color: "indigo" },
        { id: "Q2", dimension: "प्रस्तुतीकरण", text: "एक वृत्त के ४ बराबर भाग करो, १ भाग रंगो और भिन्न लिखो।", type: "चित्रात्मक प्रस्तुति", color: "amber" },
        { id: "Q3", dimension: "संकल्पना", text: "एक ही आकार की दो रोटियों में बड़ा भाग कौन सा है: ¼ या ⅛?", type: "समान पूर्ण तुलना", color: "teal" },
        { id: "Q4", dimension: "अनुप्रयोग", text: "एक रोटी ४ बच्चों में और उतनी ही बड़ी रोटी ८ बच्चों में बाँटी गई। किस समूह को बड़ा भाग मिलेगा?", type: "दैनिक उपयोग", color: "rose" },
        { id: "Q5", dimension: "कारण", text: "¼, ⅛ से बड़ा क्यों है? चित्र या एक वाक्य से कारण बताओ।", type: "कारण", color: "violet" },
      ],
    },
    "evs-1": {
      "इकाई · पानी की बचत": [
        { id: "Q1", dimension: "स्मरण", text: "पानी के कोई तीन स्रोत लिखो।", type: "जानकारी", color: "indigo" },
        { id: "Q2", dimension: "वर्गीकरण", text: "नदी, बाँध, नल और कुआँ में से प्राकृतिक जल स्रोत अलग करो।", type: "वर्गीकरण", color: "amber" },
        { id: "Q3", dimension: "कारण-परिणाम", text: "रिसता हुआ नल ठीक न किया जाए तो क्या होगा?", type: "कारण और परिणाम", color: "teal" },
        { id: "Q4", dimension: "अनुप्रयोग", text: "घर में पानी बचाने के तीन उपाय लिखो।", type: "स्थानीय क्रिया", color: "rose" },
        { id: "Q5", dimension: "चिंतन", text: "स्कूल में पानी की बर्बादी रोकने के लिए कक्षा कौन सा नियम बनाए?", type: "नागरिक जिम्मेदारी", color: "violet" },
      ],
    },
    "evs-2": {
      "इकाई · नक्शा और दिशाएँ": [
        { id: "Q1", dimension: "स्मरण", text: "चार मुख्य दिशाओं के नाम लिखो।", type: "स्मरण", color: "indigo" },
        { id: "Q2", dimension: "नक्शा-पठन", text: "महाराष्ट्र के नक्शे पर पुणे और मुंबई दिखाओ।", type: "नक्शा पढ़ना", color: "amber" },
        { id: "Q3", dimension: "अनुप्रयोग", text: "अगर तुम्हारा घर स्कूल के पूर्व में है, तो घर लौटने के लिए किस दिशा में चलोगे?", type: "दिशा उपयोग", color: "teal" },
        { id: "Q4", dimension: "स्थानिक विचार", text: "अगर तुम पूर्व की ओर मुख करके खड़े हो और बाएँ मुड़ते हो, तो कौन सी दिशा होगी?", type: "स्थानिक कारण", color: "rose" },
        { id: "Q5", dimension: "प्रस्तुतीकरण", text: "स्कूल से घर तक का सरल मार्ग नक्शा बनाओ।", type: "नक्शा बनाना", color: "violet" },
      ],
    },
  },
};

const generateQuestionsForLesson = (subject: SubjectId, lesson: string, medium: Locale = "mr") => {
  const subjectBank = mediumQuestionBanks[medium][subject];
  const questionsForLesson = subjectBank[lesson] ?? subjectBank[mediumLessonAlternatives[medium][subject][0]];
  return questionsForLesson.map((question) => ({
    ...question,
    dimension: mediumQuestionDimensions[medium][subject].find((dimension) => dimension.color === question.color)?.label ?? question.dimension,
  }));
};

const mediumLabel = <T,>(medium: Locale, en: T, mr: T, hi: T) => (medium === "mr" ? mr : medium === "hi" ? hi : en);
const reminderText = (medium: Locale, text: LocalizedText | string) => typeof text === "string" ? text : text[medium];
const defaultScheduleSlot = (medium: Locale) => mediumLabel(medium, "Tomorrow · 10:30 AM", "उद्या · १०:३०", "कल · १०:३०");
const defaultOwnRecheckPrompt = (medium: Locale) => mediumLabel(
  medium,
  "Ask each group one short question based on the skill they practised today.",
  "प्रत्येक गटाने आज केलेल्या कौशल्य सरावावर आधारित एक छोटा प्रश्न विचारा.",
  "हर समूह से आज अभ्यास किए गए कौशल पर एक छोटा प्रश्न पूछें।",
);

const parseLearnerLabel = (label: string) => {
  const roll = label.match(/^\d+/)?.[0] ?? "";
  const firstName = label.replace(/^\d+\s*/, "").trim();
  const fullName = classRoster.find((name) => name.toLowerCase().startsWith(firstName.toLowerCase())) ?? firstName;
  return {
    roll: roll || String(Math.max(1, classRoster.findIndex((name) => name === fullName) + 1)).padStart(2, "0"),
    firstName,
    fullName,
  };
};

const learnerKeyFromLabel = (label: string) => {
  const normalized = label.toLowerCase();
  if (normalized.includes("aditi")) return "aditi";
  if (normalized.includes("sanika")) return "sanika";
  if (normalized.includes("irfan")) return "irfan";
  if (normalized.includes("rohan")) return "rohan";
  return normalized.replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "learner";
};

const getLearnerHistoryProfile = (
  request: LearnerHistoryRequest | null,
  medium: Locale,
  diagnosis: DiagnosisProfile,
  lesson: LessonDetailsBySubject[SubjectId],
): LearnerHistoryProfile => {
  const fallbackRequest = request ?? { key: "sanika", label: "30 Sanika", subjectId: "marathi", groupId: "mr-vocabulary", backScreen: "private-insights" };
  const { roll, fullName } = parseLearnerLabel(fallbackRequest.label);
  const group = diagnosis.groups.find((item) => item.id === fallbackRequest.groupId)
    ?? diagnosis.groups.find((item) => item.learners.some((learner) => learner.toLowerCase().includes(fallbackRequest.label.replace(/^\d+\s*/, "").toLowerCase())))
    ?? diagnosis.groups.find((item) => !item.peerTeacher)
    ?? diagnosis.groups[0];
  const studentId = `MH-STU-05-${roll.padStart(3, "0")}`;
  const groupTitle = group?.title ?? mediumLabel(medium, "Current support group", "सध्याचा मदत गट", "वर्तमान सहायता समूह");

  if (fallbackRequest.key === "aditi") {
    return {
      key: "aditi",
      name: "Aditi Shinde",
      roll: "02",
      studentId: "MH-STU-05-002",
      subjectId: "marathi",
      groupId: "mr-sequence",
      groupTitle: mediumLabel(medium, "Events are in the wrong order", "घटनांचा क्रम चुकतो", "घटनाओं का क्रम बिगड़ता है"),
      lesson: mediumLabel(medium, "Marathi · आंब्याचे रोप", "मराठी · आंब्याचे रोप", "मराठी · आंब्याचे रोप"),
      privateNote: mediumLabel(
        medium,
        "Aditi usually understands the main idea and attempts every question. Today's sequencing gap may be linked to the practice she missed on 8 July, rather than a stable misconception. Give a short catch-up first, then recheck.",
        "Aditi ला मुख्य कल्पना साधारणपणे समजते आणि ती प्रत्येक प्रश्नाचा प्रयत्न करते. आजची घटनाक्रमाची अडचण ८ जुलैचा चुकलेला सराव याच्याशी जोडलेली असू शकते; कायमचा गैरसमज असे लगेच मानू नका. आधी छोटी उजळणी घ्या, मग पुन्हा तपासा.",
        "Aditi आमतौर पर मुख्य विचार समझती है और हर प्रश्न का प्रयास करती है। आज की घटनाक्रम कठिनाई ८ जुलाई के छूटे अभ्यास से जुड़ी हो सकती है; इसे तुरंत स्थायी गलतफहमी न मानें। पहले छोटा दोहराव लें, फिर जांचें.",
      ),
      currentSignal: mediumLabel(medium, "Catch up before labelling the gap", "अडचणीला ठप्पा लावण्याआधी उजळणी घ्या", "कमी को ठप्पा देने से पहले दोहराव लें"),
      recentChecks: [
        {
          date: mediumLabel(medium, "13 Jul", "१३ जुलै", "१३ जुलाई"),
          subject: mediumLabel(medium, "Marathi · sequence", "मराठी · घटनाक्रम", "मराठी · घटनाक्रम"),
          score: 3,
          outOf: 5,
          note: mediumLabel(medium, "Facts correct; sequence mixed up", "माहिती बरोबर; घटनाक्रम चुकला", "तथ्य सही; घटनाक्रम बिगड़ा"),
          tone: "amber",
        },
        {
          date: mediumLabel(medium, "4 Jul", "४ जुलै", "४ जुलाई"),
          subject: mediumLabel(medium, "EVS · cause and effect", "परिसर अभ्यास · कारण-परिणाम", "परिसर अभ्यास · कारण-परिणाम"),
          score: 4,
          outOf: 5,
          note: mediumLabel(medium, "Explained the effect clearly", "परिणाम स्पष्ट सांगितला", "परिणाम साफ बताया"),
          tone: "teal",
        },
        {
          date: mediumLabel(medium, "27 Jun", "२७ जून", "२७ जून"),
          subject: mediumLabel(medium, "Marathi · short passage", "मराठी · छोटा उतारा", "मराठी · छोटा पाठ"),
          score: 4,
          outOf: 5,
          note: mediumLabel(medium, "Main idea and details secure", "मुख्य कल्पना आणि तपशील पक्के", "मुख्य विचार और विवरण मजबूत"),
          tone: "teal",
        },
      ],
      longitudinal: mediumLabel(
        medium,
        "This is a new, narrow dip: Aditi still finds facts and explains ideas, but the order of connected events weakened after the missed sequence lesson. One focused catch-up is more appropriate than broad reteaching.",
        "ही नवी आणि नेमकी घसरण आहे: Aditi अजूनही माहिती शोधते आणि कल्पना समजावते, पण घटनाक्रमाचा सराव चुकल्यानंतर जोडलेल्या घटनांचा क्रम कमकुवत झाला. मोठी पुनर्शिकवणी नको; एक नेमकी उजळणी पुरेशी ठरू शकते.",
        "यह नई और सीमित गिरावट है: Aditi अभी भी तथ्य खोजती और विचार समझाती है, लेकिन घटनाक्रम अभ्यास छूटने के बाद जुड़ी घटनाओं का क्रम कमजोर हुआ। व्यापक पुनर्शिक्षण नहीं; एक केंद्रित दोहराव बेहतर है.",
      ),
      attendance: {
        rate: "91%",
        missed: mediumLabel(medium, "Absent · 8 Jul", "गैरहजर · ८ जुलै", "अनुपस्थित · ८ जुलाई"),
        insight: mediumLabel(
          medium,
          "She missed the class where learners ordered events using picture cards. Today's error matches that missed prerequisite. Verify after a 5-minute catch-up.",
          "चित्र कार्डांनी घटनाक्रम लावण्याचा सराव झाला त्या दिवशी ती गैरहजर होती. आजची चूक त्याच चुकलेल्या पूर्वसरावाशी जुळते. ५ मिनिटांच्या उजळणीनंतर पुन्हा तपासा.",
          "चित्र कार्ड से घटनाक्रम लगाने का अभ्यास हुआ उस दिन वह अनुपस्थित थी। आज की गलती उसी छूटे पूर्व-अभ्यास से मेल खाती है। ५ मिनट दोहराव के बाद फिर जांचें.",
        ),
      },
      timeline: [
        {
          date: mediumLabel(medium, "13 July", "१३ जुलै", "१३ जुलाई"),
          check: "आंब्याचे रोप",
          issue: mediumLabel(medium, "Recalled planting, watering and shade, but placed two events in the wrong order.", "रोप लावणे, पाणी देणे आणि सावली आठवली; पण दोन घटना चुकीच्या क्रमात लावल्या.", "पौधा लगाना, पानी देना और छाया याद रहे; पर दो घटनाएं गलत क्रम में रखीं."),
          action: mediumLabel(medium, "Use four illustrated event cards and ask for one oral retell.", "चार चित्र कार्ड वापरून एकदा तोंडी गोष्ट पुन्हा सांगू द्या.", "चार चित्र कार्ड से एक बार मौखिक कहानी फिर सुनाने दें."),
          tone: "amber",
        },
        {
          date: mediumLabel(medium, "8 July", "८ जुलै", "८ जुलाई"),
          check: mediumLabel(medium, "Sequence-card practice", "घटनाक्रम कार्ड सराव", "घटनाक्रम कार्ड अभ्यास"),
          issue: mediumLabel(medium, "Absent for the prerequisite practice.", "पूर्वसरावाच्या दिवशी गैरहजर.", "पूर्व-अभ्यास के दिन अनुपस्थित."),
          action: mediumLabel(medium, "Offer catch-up before interpreting the latest error.", "आजच्या चुकीचा अर्थ लावण्याआधी उजळणी द्या.", "आज की गलती समझने से पहले दोहराव दें."),
          tone: "rose",
        },
      ],
      evidence: [
        {
          question: mediumLabel(medium, "Q3 · Put the events in order", "Q3 · घटना क्रमाने लावा", "Q3 · घटनाएं क्रम में लगाओ"),
          answer: mediumLabel(medium, "“Watered the sapling → planted it → gave shade”", "“पाणी घातले → रोप लावले → सावली दिली”", "“पानी दिया → पौधा लगाया → छाया दी”"),
          note: mediumLabel(medium, "The events are remembered; only the sequence needs a bridge.", "घटना आठवतात; फक्त क्रमासाठी पूल हवा.", "घटनाएं याद हैं; केवल क्रम के लिए पुल चाहिए."),
          tone: "amber",
        },
      ],
      strengths: mediumLabel(
        medium,
        ["Attempts all check questions", "Finds visible facts in a passage", "Explains better with pictures and oral retell"],
        ["सर्व तपासणी प्रश्न सोडवण्याचा प्रयत्न करते", "उताऱ्यातील स्पष्ट माहिती शोधते", "चित्रे आणि तोंडी पुनर्कथनाने चांगले समजावते"],
        ["सभी जांच प्रश्नों का प्रयास करती है", "पाठ में साफ तथ्य खोजती है", "चित्र और मौखिक पुनर्कथन से बेहतर समझाती है"],
      ),
      supportNeed: mediumLabel(
        medium,
        "Use four illustrated cards: plant → water → give shade → observe growth. Ask Aditi to arrange them and retell the steps once.",
        "चार चित्र कार्ड वापरा: रोप लावा → पाणी द्या → सावली द्या → वाढ पहा. Aditi ला क्रम लावून एकदा तोंडी सांगू द्या.",
        "चार चित्र कार्ड उपयोग करें: पौधा लगाओ → पानी दो → छाया दो → बढ़ना देखो। Aditi से क्रम लगवाकर एक बार मौखिक रूप से कहलवाएं.",
      ),
      recommendedMove: mediumLabel(
        medium,
        "Tomorrow: 5-minute sequence-card catch-up → one oral retell → one fresh ordering question.",
        "उद्या: ५ मिनिटांचा घटनाक्रम कार्ड सराव → एक तोंडी पुनर्कथन → एक नवा क्रम प्रश्न.",
        "कल: ५ मिनट घटनाक्रम कार्ड दोहराव → एक मौखिक पुनर्कथन → एक नया क्रम प्रश्न.",
      ),
    };
  }

  if (fallbackRequest.key === "sanika" && fallbackRequest.subjectId === "marathi") {
    return {
      key: "sanika",
      name: "Sanika Jadhav",
      roll: "30",
      studentId: "MH-STU-05-030",
      subjectId: "marathi",
      groupId: "mr-vocabulary",
      groupTitle: mediumLabel(medium, "Word meaning is blocking reading", "शब्दार्थामुळे वाचन अडते", "शब्दार्थ से पढ़ना अटकता है"),
      lesson: "मराठी · आंब्याचे रोप",
      privateNote: mediumLabel(
        medium,
        "Sanika usually finds the visible fact, but her written answers often stop at copied key words. The pattern has appeared in 2 of the last 3 Marathi checks, so she may need oral meaning rehearsal before writing.",
        "Sanika सरळ माहिती शोधते, पण लिखित उत्तरांत अनेकदा शब्द कॉपी करून थांबते. हा नमुना गेल्या ३ पैकी २ मराठी तपासण्यांत दिसला आहे, त्यामुळे लिहिण्यापूर्वी तोंडी अर्थ सराव उपयोगी ठरेल.",
        "Sanika सीधी जानकारी ढूंढ लेती है, लेकिन लिखित उत्तर अक्सर शब्द कॉपी करके रुक जाते हैं। यह पैटर्न पिछली ३ में से २ मराठी जांचों में दिखा है, इसलिए लिखने से पहले मौखिक अर्थ अभ्यास उपयोगी होगा.",
      ),
      currentSignal: mediumLabel(medium, "Repeated vocabulary-copying pattern", "पुन्हा दिसणारा शब्द-कॉपी नमुना", "दोहराता शब्द-कॉपी पैटर्न"),
      timeline: [
        {
          date: mediumLabel(medium, "13 July", "१३ जुलै", "१३ जुलाई"),
          check: "आंब्याचे रोप",
          issue: mediumLabel(medium, "Copied the target word but did not explain the meaning in her own words.", "लक्ष्य शब्द कॉपी केला, पण स्वतःच्या शब्दांत अर्थ स्पष्ट केला नाही.", "लक्षित शब्द कॉपी किया, पर अपने शब्दों में अर्थ नहीं बताया."),
          action: mediumLabel(medium, "Suggested picture-word bridge before the next passage.", "पुढच्या उताऱ्यापूर्वी चित्र-शब्द पूल सुचवला.", "अगले पाठ से पहले चित्र-शब्द पुल सुझाया."),
          tone: "amber",
        },
        {
          date: mediumLabel(medium, "8 July", "८ जुलै", "८ जुलाई"),
          check: "नदीचे गाणे",
          issue: mediumLabel(medium, "Identified the correct line, but wrote only one key word as the answer.", "योग्य ओळ सापडली, पण उत्तरात एकच मुख्य शब्द लिहिला.", "सही पंक्ति मिली, पर उत्तर में केवल एक मुख्य शब्द लिखा."),
          action: mediumLabel(medium, "Oral meaning check worked better than another written question.", "आणखी लिखित प्रश्नापेक्षा तोंडी अर्थ तपासणी चांगली ठरली.", "एक और लिखित प्रश्न से बेहतर मौखिक अर्थ जांच रही."),
          tone: "indigo",
        },
        {
          date: mediumLabel(medium, "27 June", "२७ जून", "२७ जून"),
          check: mediumLabel(medium, "Short passage check", "छोटा उतारा तपासणी", "छोटा पाठ जांच"),
          issue: mediumLabel(medium, "Found the main event correctly when the word meaning was familiar.", "शब्दाचा अर्थ परिचित असताना मुख्य घटना बरोबर शोधली.", "शब्दार्थ परिचित होने पर मुख्य घटना सही पहचानी."),
          action: mediumLabel(medium, "Keep strengths visible; do not treat this as low effort.", "तिची ताकद लक्षात ठेवा; हे कमी प्रयत्न मानू नका.", "उसकी ताकत ध्यान में रखें; इसे कम प्रयास न मानें."),
          tone: "teal",
        },
      ],
      evidence: [
        {
          question: "Q2 · “जोपासना” म्हणजे काय?",
          answer: "“जोपासना म्हणजे झाड.”",
          note: mediumLabel(medium, "Meaning is incomplete; she is naming the topic, not explaining the action.", "अर्थ अपूर्ण आहे; ती कृती समजावण्याऐवजी विषय सांगते.", "अर्थ अधूरा है; वह क्रिया समझाने की जगह विषय बता रही है."),
          tone: "amber",
        },
        {
          question: "Q4 · अनयाने पाणी का नेले?",
          answer: "“अनयाला खेळायचे होते.”",
          note: mediumLabel(medium, "Fact recalled, but reason is not tied to the plant-care clue.", "घटना आठवली, पण कारण रोपाच्या काळजीच्या संकेताशी जोडलेले नाही.", "तथ्य याद है, पर कारण पौधे की देखभाल के संकेत से नहीं जुड़ा."),
          tone: "rose",
        },
      ],
      strengths: mediumLabel(
        medium,
        ["Attempts most questions", "Can locate characters and visible events", "Responds better after oral explanation"],
        ["बहुतेक प्रश्न सोडवण्याचा प्रयत्न करते", "पात्रे आणि दिसणाऱ्या घटना शोधते", "तोंडी समजावल्यावर चांगला प्रतिसाद देते"],
        ["अधिकतर प्रश्नों का प्रयास करती है", "पात्र और दिखने वाली घटनाएं पहचानती है", "मौखिक समझाने पर बेहतर उत्तर देती है"],
      ),
      supportNeed: mediumLabel(medium, "Say the meaning aloud first, then write one sentence in her own words.", "आधी अर्थ तोंडी सांगू द्या, मग स्वतःच्या शब्दांत एक वाक्य लिहू द्या.", "पहले अर्थ बोलने दें, फिर अपने शब्दों में एक वाक्य लिखने दें."),
      recommendedMove: mediumLabel(medium, "Tomorrow: 2-minute picture → word → own sentence check before reading.", "उद्या: वाचनापूर्वी २ मिनिटांची चित्र → शब्द → स्वतःचे वाक्य तपासणी.", "कल: पढ़ने से पहले २ मिनट की चित्र → शब्द → अपना वाक्य जांच."),
    };
  }

  if (fallbackRequest.key === "irfan" && fallbackRequest.subjectId === "marathi") {
    return {
      key: "irfan",
      name: "Irfan Shaikh",
      roll: "12",
      studentId: "MH-STU-05-012",
      subjectId: "marathi",
      groupId: "mr-vocabulary",
      groupTitle: mediumLabel(medium, "Word meaning is blocking reading", "शब्दार्थामुळे वाचन अडते", "शब्दार्थ से पढ़ना अटकता है"),
      lesson: "मराठी · आंब्याचे रोप",
      privateNote: mediumLabel(
        medium,
        "Irfan’s oral explanation is usually clearer than his notebook answer. MARG should ask the teacher before marking unclear handwriting as wrong.",
        "Irfan चे तोंडी स्पष्टीकरण वहीतील उत्तरापेक्षा अधिक स्पष्ट असते. हस्ताक्षर अस्पष्ट असल्यास MARG ने चुकीचे मानण्याआधी शिक्षकांना विचारणे योग्य.",
        "Irfan की मौखिक व्याख्या कॉपी के उत्तर से अधिक साफ होती है। लिखावट अस्पष्ट हो तो MARG को गलत मानने से पहले शिक्षक से पूछना चाहिए.",
      ),
      currentSignal: mediumLabel(medium, "Unclear writing + short vocabulary answers", "अस्पष्ट लिखाण + छोटी शब्दार्थ उत्तरे", "अस्पष्ट लिखावट + छोटे शब्दार्थ उत्तर"),
      timeline: [
        {
          date: mediumLabel(medium, "13 July", "१३ जुलै", "१३ जुलाई"),
          check: "आंब्याचे रोप",
          issue: mediumLabel(medium, "Wrote the right idea in very few words; handwriting made confidence low.", "योग्य अर्थ फार कमी शब्दांत लिहिला; हस्ताक्षरामुळे AI चा विश्वास कमी झाला.", "सही विचार बहुत कम शब्दों में लिखा; लिखावट से AI का विश्वास कम हुआ."),
          action: mediumLabel(medium, "Teacher verification requested before grouping.", "गट तयार करण्यापूर्वी शिक्षक पुष्टी मागितली.", "समूह बनाने से पहले शिक्षक पुष्टि मांगी."),
          tone: "amber",
        },
        {
          date: mediumLabel(medium, "5 July", "५ जुलै", "५ जुलाई"),
          check: mediumLabel(medium, "Vocabulary quick check", "शब्दार्थ झटपट तपासणी", "शब्दार्थ त्वरित जांच"),
          issue: mediumLabel(medium, "Answered correctly when asked orally with a local example.", "स्थानिक उदाहरणासह तोंडी विचारल्यावर बरोबर उत्तर दिले.", "स्थानीय उदाहरण के साथ मौखिक पूछने पर सही उत्तर दिया."),
          action: mediumLabel(medium, "Use oral check before written practice.", "लिखित सरावापूर्वी तोंडी तपासणी वापरा.", "लिखित अभ्यास से पहले मौखिक जांच करें."),
          tone: "teal",
        },
        {
          date: mediumLabel(medium, "28 June", "२८ जून", "२८ जून"),
          check: mediumLabel(medium, "Reading notebook", "वाचन वही", "पठन कॉपी"),
          issue: mediumLabel(medium, "Skipped one explanation sentence after copying the word.", "शब्द लिहिल्यानंतर स्पष्टीकरणाचे एक वाक्य गाळले.", "शब्द लिखने के बाद व्याख्या वाला एक वाक्य छोड़ा."),
          action: mediumLabel(medium, "Sentence frame helped: “This word means...”", "वाक्य चौकट उपयोगी: “या शब्दाचा अर्थ...”", "वाक्य ढांचा उपयोगी: “इस शब्द का अर्थ...”"),
          tone: "indigo",
        },
      ],
      evidence: [
        {
          question: "Q2 · संदर्भातील अर्थ",
          answer: mediumLabel(medium, "“काळजी” / handwriting unclear", "“काळजी” / हस्ताक्षर अस्पष्ट", "“काळजी” / लिखावट अस्पष्ट"),
          note: mediumLabel(medium, "AI should not guess here; teacher confirmation protects the learner.", "इथे AI ने अंदाज लावू नये; शिक्षक पुष्टी विद्यार्थ्याचे संरक्षण करते.", "यहां AI अनुमान न लगाए; शिक्षक पुष्टि विद्यार्थी की रक्षा करती है."),
          tone: "amber",
        },
        {
          question: mediumLabel(medium, "Teacher oral check", "शिक्षक तोंडी तपासणी", "शिक्षक मौखिक जांच"),
          answer: "“रोपाची रोज काळजी घेणे.”",
          note: mediumLabel(medium, "Concept is present orally; writing support is the right next move.", "संकल्पना तोंडी स्पष्ट आहे; लिखाणाची मदत योग्य पुढची कृती.", "संकल्पना मौखिक रूप से स्पष्ट है; लिखने की सहायता सही अगला कदम है."),
          tone: "teal",
        },
      ],
      strengths: mediumLabel(
        medium,
        ["Explains better when asked orally", "Uses local examples", "Does not usually leave the paper blank"],
        ["तोंडी विचारल्यावर चांगले समजावतो", "स्थानिक उदाहरणे वापरतो", "सहसा पेपर रिकामा ठेवत नाही"],
        ["मौखिक पूछने पर बेहतर समझाता है", "स्थानीय उदाहरण उपयोग करता है", "आमतौर पर पेपर खाली नहीं छोड़ता"],
      ),
      supportNeed: mediumLabel(medium, "Give an oral answer first, then use a short sentence frame for writing.", "आधी तोंडी उत्तर, मग लिखाणासाठी छोटी वाक्य चौकट.", "पहले मौखिक उत्तर, फिर लिखने के लिए छोटा वाक्य ढांचा."),
      recommendedMove: mediumLabel(medium, "Tomorrow: 1:1 oral check for two words before notebook writing.", "उद्या: वहीत लिहिण्यापूर्वी दोन शब्दांची १:१ तोंडी तपासणी.", "कल: कॉपी में लिखने से पहले दो शब्दों की १:१ मौखिक जांच."),
    };
  }

  if (fallbackRequest.key === "rohan" && fallbackRequest.subjectId === "mathematics") {
    return {
      key: "rohan",
      name: "Rohan More",
      roll: "26",
      studentId: "MH-STU-05-026",
      subjectId: "mathematics",
      groupId: "math-misconception",
      groupTitle: mediumLabel(medium, "Bigger denominator means bigger piece", "मोठा हर म्हणजे मोठा भाग असा गैरसमज", "बड़ा हर मतलब बड़ा भाग वाली गलतफहमी"),
      lesson: mediumLabel(medium, "Mathematics · Comparing unit fractions", "गणित · एकक अपूर्णांक तुलना", "गणित · इकाई भिन्न तुलना"),
      privateNote: mediumLabel(
        medium,
        "Rohan is not making a random error. He has repeated the same shortcut across fractions and decimals: the larger written number looks like the larger value.",
        "Rohan चूक अंदाजाने करत नाही. अपूर्णांक आणि दशांश दोन्हीमध्ये तोच चुकीचा नियम दिसतो: मोठा लिहिलेला आकडा म्हणजे मोठी किंमत.",
        "Rohan यादृच्छिक गलती नहीं कर रहा। भिन्न और दशमलव दोनों में वही गलत नियम दिखता है: बड़ा लिखा अंक मतलब बड़ी कीमत.",
      ),
      currentSignal: mediumLabel(medium, "Same misconception across topics", "विषय बदलला तरी तोच गैरसमज", "विषय बदलने पर भी वही गलतफहमी"),
      timeline: [
        {
          date: mediumLabel(medium, "13 July", "१३ जुलै", "१३ जुलाई"),
          check: mediumLabel(medium, "Unit fractions", "एकक अपूर्णांक", "इकाई भिन्न"),
          issue: mediumLabel(medium, "Selected ⅛ over ¼ because 8 is larger than 4.", "८ हा ४ पेक्षा मोठा म्हणून ⅛ निवडला.", "८, ४ से बड़ा है इसलिए ⅛ चुना."),
          action: mediumLabel(medium, "Use same-whole paper folding before symbols.", "चिन्हांपूर्वी समान पूर्ण कागदी दुमडी वापरा.", "चिह्नों से पहले समान पूर्ण कागज मोड़ गतिविधि करें."),
          tone: "rose",
        },
        {
          date: mediumLabel(medium, "6 July", "६ जुलै", "६ जुलाई"),
          check: mediumLabel(medium, "Decimals quick check", "दशांश झटपट तपासणी", "दशमलव त्वरित जांच"),
          issue: mediumLabel(medium, "Compared 0.8 and 0.75 by number of digits first.", "0.8 आणि 0.75 तुलना करताना आधी अंकांची संख्या पाहिली.", "0.8 और 0.75 तुलना में पहले अंकों की संख्या देखी."),
          action: mediumLabel(medium, "Number-line bridge suggested.", "संख्या-रेषा पूल सुचवला.", "संख्या-रेखा पुल सुझाया."),
          tone: "indigo",
        },
        {
          date: mediumLabel(medium, "29 June", "२९ जून", "२९ जून"),
          check: mediumLabel(medium, "Place value revision", "स्थानिक किंमत उजळणी", "स्थान-मूल्य दोहराव"),
          issue: mediumLabel(medium, "Correct when using place-value chart.", "स्थानिक किंमत तक्ता वापरल्यावर बरोबर.", "स्थान-मूल्य चार्ट उपयोग करने पर सही."),
          action: mediumLabel(medium, "Keep visual anchor until comparison is stable.", "तुलना स्थिर होईपर्यंत दृश्य आधार ठेवा.", "तुलना स्थिर होने तक दृश्य आधार रखें."),
          tone: "teal",
        },
      ],
      evidence: [
        {
          question: mediumLabel(medium, "Q3 · Which is larger: ¼ or ⅛?", "Q3 · ¼ आणि ⅛ पैकी मोठा कोणता?", "Q3 · ¼ और ⅛ में कौन बड़ा?"),
          answer: mediumLabel(medium, "“⅛, because 8 is bigger.”", "“⅛, कारण ८ मोठा आहे.”", "“⅛, क्योंकि ८ बड़ा है.”"),
          note: mediumLabel(medium, "This is the classic denominator-size misconception, not a calculation slip.", "हा हराच्या आकाराचा नेमका गैरसमज आहे; साधी गणित चूक नाही.", "यह हर के आकार की साफ गलतफहमी है; साधारण गणना गलती नहीं."),
          tone: "rose",
        },
        {
          question: mediumLabel(medium, "Q5 · Explain using the same roti", "Q5 · त्याच पोळीने कारण समजाव", "Q5 · उसी रोटी से कारण समझाओ"),
          answer: mediumLabel(medium, "Could not connect more parts with smaller pieces.", "जास्त भाग म्हणजे छोटे तुकडे हे जोडता आले नाही.", "ज्यादा भाग मतलब छोटे टुकड़े यह जोड़ नहीं पाया."),
          note: mediumLabel(medium, "Needs hands-on comparison before abstract symbols.", "अमूर्त चिन्हांपूर्वी प्रत्यक्ष तुलना हवी.", "अमूर्त चिह्नों से पहले हाथों से तुलना चाहिए."),
          tone: "amber",
        },
      ],
      strengths: mediumLabel(
        medium,
        ["Engages with visual material", "Explains his rule clearly", "Improves when a number line is used"],
        ["दृश्य साहित्याशी गुंततो", "स्वतःचा नियम स्पष्ट सांगतो", "संख्या-रेषा वापरल्यावर सुधारतो"],
        ["दृश्य सामग्री से जुड़ता है", "अपना नियम साफ बताता है", "संख्या-रेखा उपयोग करने पर सुधरता है"],
      ),
      supportNeed: mediumLabel(medium, "Break the shortcut by comparing pieces from the same whole before showing symbols.", "चिन्ह दाखवण्याआधी समान पूर्णातील तुकडे तुलना करून चुकीचा नियम मोडा.", "चिह्न दिखाने से पहले समान पूर्ण के टुकड़े तुलना कर गलत नियम तोड़ें."),
      recommendedMove: mediumLabel(medium, "Tomorrow: paper-circle fold → hold one piece → place ¼ and ⅛ on a number line.", "उद्या: कागदी वर्तुळ दुमडा → एक तुकडा हातात घ्या → ¼ आणि ⅛ संख्या-रेषेवर ठेवा.", "कल: कागजी गोला मोड़ें → एक टुकड़ा हाथ में लें → ¼ और ⅛ संख्या-रेखा पर रखें."),
    };
  }

  return {
    key: fallbackRequest.key,
    name: fullName,
    roll,
    studentId,
    subjectId: fallbackRequest.subjectId,
    groupId: group?.id ?? fallbackRequest.groupId ?? "group",
    groupTitle,
    lesson: `${lesson.subject} · ${lesson.lesson}`,
    privateNote: mediumLabel(
      medium,
      `${fullName.split(" ")[0]} appears in this learning group because today's answer pattern matched the group's current gap. Treat this as a starting point for teacher judgement, not a permanent label.`,
      `${fullName.split(" ")[0]} या शिकण्याच्या गटात आहे कारण आजच्या उत्तरांचा नमुना या गटाच्या अडथळ्याशी जुळतो. हा कायमचा ठप्पा नाही; शिक्षक निर्णयासाठी सुरुवात आहे.`,
      `${fullName.split(" ")[0]} इस सीखने के समूह में है क्योंकि आज के उत्तर इस समूह की कठिनाई से मिलते हैं। यह स्थायी ठप्पा नहीं; शिक्षक निर्णय की शुरुआत है.`,
    ),
    currentSignal: groupTitle,
    timeline: [
      {
        date: mediumLabel(medium, "Today", "आज", "आज"),
        check: lesson.lesson,
        issue: group?.detail ?? mediumLabel(medium, "Needs teacher review", "शिक्षक तपासणी हवी", "शिक्षक जांच चाहिए"),
        action: group?.action ?? mediumLabel(medium, "Use a short follow-up check.", "छोटी पुढील तपासणी वापरा.", "छोटी आगे जांच करें."),
        tone: group?.color ?? "indigo",
      },
      {
        date: mediumLabel(medium, "Last week", "गेल्या आठवड्यात", "पिछले सप्ताह"),
        check: mediumLabel(medium, "Previous class check", "मागील वर्ग तपासणी", "पिछली कक्षा जांच"),
        issue: mediumLabel(medium, "No repeated concern strong enough to label yet.", "आत्तापर्यंत ठप्पा लावण्याइतका मजबूत पुन्हा नमुना नाही.", "अभी तक ठप्पा लगाने लायक मजबूत दोहराव नहीं."),
        action: mediumLabel(medium, "Keep observing across one more check.", "आणखी एका तपासणीत निरीक्षण चालू ठेवा.", "एक और जांच तक देखते रहें."),
        tone: "teal",
      },
    ],
    evidence: [
      {
        question: mediumLabel(medium, "Current learning check", "सध्याची शिकण्याची तपासणी", "वर्तमान सीखने की जांच"),
        answer: mediumLabel(medium, "Answer pattern matched this group.", "उत्तरांचा नमुना या गटाशी जुळला.", "उत्तर पैटर्न इस समूह से मिला."),
        note: group?.evidence ?? mediumLabel(medium, "Teacher can inspect notebook evidence before planning.", "योजना करण्यापूर्वी शिक्षक वहीतील पुरावा पाहू शकतात.", "योजना से पहले शिक्षक कॉपी प्रमाण देख सकते हैं."),
        tone: group?.color ?? "indigo",
      },
    ],
    strengths: mediumLabel(
      medium,
      ["Has enough evidence for a small next step", "Should not be treated as permanently behind", "Can be rechecked after one short support action"],
      ["छोट्या पुढच्या कृतीसाठी पुरेसा पुरावा आहे", "कायम मागे आहे असे मानू नये", "छोट्या मदतीनंतर पुन्हा तपासता येईल"],
      ["छोटे अगले कदम के लिए पर्याप्त प्रमाण है", "स्थायी रूप से पीछे न मानें", "छोटी सहायता के बाद पुनर्जांच हो सकती है"],
    ),
    supportNeed: group?.action ?? mediumLabel(medium, "Use the group action, then recheck with one focused question.", "गट कृती वापरा, मग एका नेमक्या प्रश्नाने पुनर्तपासणी करा.", "समूह कार्रवाई करें, फिर एक केंद्रित प्रश्न से पुनर्जांच करें."),
    recommendedMove: mediumLabel(medium, "Open the group plan and choose a time-bound support action.", "गट योजना उघडा आणि वेळेपुरती मदत कृती निवडा.", "समूह योजना खोलें और समयबद्ध सहायता कार्रवाई चुनें."),
  };
};

const mediumUi = {
  en: {
    mediumTab: "English medium",
    lowConnectivity: "Low connectivity mode",
    connected: "Connected",
    prototypePill: "Offline-first classroom assistant",
    humanLoopTitle: "Human-in-the-loop by design",
    humanLoopText: "AI proposes. Teachers confirm. Leaders see support needs, not private reflections.",
    teacherId: "TEACHER ID · MH-TCH-18492",
    classStandard: "Standard",
    todayLabel: "Monday · 13 July",
    dashboardQuestion: "What did you teach today?",
    dashboardHint: "Choose a subject. MARG will keep each lesson's next step clear.",
    subjectSection: "5th standard subjects",
    selectOne: "Select one",
    subjectWorkspace: "Subject workspace",
    workspaceToday: "5TH STANDARD · TODAY",
    recordPrompt: "Record today's teaching to map the textbook topic.",
    lessonWorkflow: "LESSON WORKFLOW",
    lessonWorkflowHint: "Complete one step now. Return for the next when you are ready.",
    prepare: "Prepare",
    review: "Review",
    support: "Support",
    recheck: "Recheck",
    prepareDefault: "Record lesson · create check",
    prepareDone: "Learning check prepared",
    reviewDefault: "Available after Prepare",
    reviewCurrent: "Scan papers · see learning groups",
    reviewDone: "Responses analyzed · groups ready",
    supportDefault: "Available after Review",
    supportDone: "All groups have an action",
    recheckDefault: "Available after Support",
    recheckCurrent: "Create group-wise recheck",
    recheckReady: "Recheck set ready · scan responses",
    recheckDone: "Improvement insights ready",
    completed: "Completed",
    start: "Start",
    resume: "Resume",
    locked: "Locked",
    planSupport: "Plan support",
    viewResults: "View results",
    continue: "Continue",
    privateInsights: "Private insights",
    teachingDiaryIntro: "Your day-by-day teaching record",
    teachingDiaryHint: "Open any recorded date to revisit textbook mappings and lesson evidence.",
    lessonRecordAvailable: "Lesson record available",
    mapped: "Mapped",
    voiceCapture: "Voice note",
    boardCapture: "Blackboard photo",
    typedCapture: "Typed note",
    lessonsRecorded: "lessons recorded",
    june: "June",
    captureTitle: "Record today's teaching",
    evidenceSaved: "SAVED DRAFT",
    evidenceDone: "You already completed the evidence step.",
    reviewEvidence: "review the saved evidence below.",
    screenIntro: "Speak, type, or take a photo. MARG maps your lesson to the standard textbook and competencies.",
    speak: "Speak",
    blackboard: "Blackboard",
    type: "Type",
    voiceTranscribed: "Voice note transcribed",
    recordAgain: "Record again",
    tapRecord: "Tap to record your lesson note",
    speakNaturally: "Speak naturally in the school medium. MARG will transcribe the audio before analyzing the lesson.",
    captureBoard: "Capture your blackboard",
    boardHint: "Take a clear photo after the lesson. MARG will read the board and identify the likely textbook topic.",
    captureBoardButton: "Capture blackboard photo",
    typeTitle: "Type what you taught today",
    typeHint: "Use the school medium. A short note is enough.",
    typePlaceholder: "Type lesson details here...",
    noteReady: "Lesson note ready",
    tapBox: "Tap the box to enter your lesson note",
    analyzeLesson: "Analyze lesson",
    aiMapping: "AI lesson mapping",
    likelyMatch: "AI found a likely textbook match",
    mappingHint: "Check the lesson and competencies. Correct the mapping if the class covered a nearby lesson or a different focus.",
    teacherReview: "TEACHER REVIEW",
    correctDetails: "Correct lesson details",
    chooseLesson: "Choose textbook lesson",
    competencies: "Competencies covered",
    methodObserved: "Teaching method observed",
    outcomes: "Learning outcomes",
    saveCorrected: "Save corrected details",
    editMapping: "Edit details or choose another lesson",
    createCheck: "Create a learning check",
    balancedCheckIntro: "MARG will create a balanced check across learning dimensions. You approve every question.",
    dimensionsCovered: "dimensions covered",
    photoQuestionsHint: "You can also take a photo of questions already written in your notebook.",
    generatedQuestions: "Review generated questions",
    ownQuestionTitle: "Add your own questions",
    addQuestion: "Add a question",
    questionComposerHint: "Tag the learning dimension so MARG can track assessment balance.",
    question: "Question",
    questionPlaceholder: "Type the question students will answer",
    learningDimension: "Learning dimension",
    answerFormat: "Answer format",
    addQuestionButton: "Add question",
    balancedCheck: "Balanced check",
    dimensionsTagged: "dimensions tagged",
    saveQuestionPaper: "Save question paper",
    emptyGenerated: "All AI suggestions were removed. Add your own questions or return to generate a fresh check.",
    emptyOwn: "Add your first question to start building the learning check.",
    deliveryTitle: "How will students answer?",
    checkReady: "Your learning check is ready",
    deliveryHint: "Choose how to give the check. Preparation ends here. Scan responses later from Home after students have answered.",
    studentAccounts: "Send to student accounts",
    studentAccountsNote: "Use in class or as home practice",
    printPreview: "Printable answer sheet",
    classQuestions: "Questions for the class",
    printCopies: "Print 42 copies",
    markGiven: "Mark as given in class",
    prepComplete: "Preparation complete",
    prepareCompleteTitle: "Prepare is complete",
    prepareCompleteHint: "Give the check in class. Scan responses when the papers are ready.",
    nextScan: "Next: Scan responses",
    returnHome: "Return to Home",
    supportGroups: "Support groups",
    learningGroups: "Marathi learning groups",
    mappedCount: "mapped",
    groupsCreated: "groups created",
    teacherMove: "groups need a teacher move.",
    brightSupport: "bright learners can support classmates.",
    needAction: "still need action",
    actionPlanned: "action planned",
    supportChunk: "SUPPORT CHUNK",
    reviewChunk: "REVIEW CHUNK",
    chooseGroup: "Choose a group and plan the next move",
    groupsReadyLater: "Groups are ready. Support can happen later.",
    tapExpand: "Tap to expand",
    needsAction: "Needs action",
    brightHelpers: "Bright helpers",
    criticalInsights: "CRITICAL INSIGHTS",
    signals: "Signals to check before planning",
    flagged: "flagged",
    exposureGap: "Prerequisite exposure gap",
    repeatedPattern: "Repeated answer pattern",
    individualDeal: "Deal with flagged students individually",
    finishReview: "Finish review · unlock Support",
    returnWorkspace: "Return to subject workspace",
    planAction: "Plan action",
    groupToSupport: "GROUP TO SUPPORT",
    needsTeacherMove: "needs teacher move",
    helperGroup: "helper group",
    timeQuestion: "HOW MUCH TIME CAN YOU GIVE THIS GROUP?",
    actionKind: "CHOOSE THE KIND OF ACTION",
    bestFit: "MARG best fit",
    goodFit: "Good fit",
    backup: "Backup option",
    whyFits: "Why this fits",
    buildPlan: "Build this plan",
    actionPlan: "Action plan",
    whatToDo: "WHAT TO DO",
    sendResource: "Send the resource, then check one answer tomorrow.",
    briefHelpers: "Brief helpers first. They ask prompts, not give answers.",
    teachGroup: "Teach this small group with one clear routine.",
    resourceToSend: "RESOURCE TO SEND",
    sendResourceButton: "Send resource to student module",
    activitySetup: "ACTIVITY SETUP",
    peerMapping: "BRIGHT STUDENT MAPPING",
    peerMappingTitle: "Use these helpers for this support round",
    peerMappingHint: "Helpers ask the prompt questions. They should not mark classmates or give final answers.",
    stepByStep: "STEP BY STEP",
    simpleTomorrow: "Keep it simple for tomorrow",
    saveOutput: "WHAT MARG WILL SAVE",
    saveOutputHint: "This will appear in the Support chunk for this group and in tomorrow's teaching diary.",
    executeNow: "Execute now",
    scheduleLater: "Schedule for later",
    setReminder: "SET REMINDER",
    chooseDate: "Choose date and time",
    setReminderButton: "Set reminder",
    recheckSetupTitle: "Create group recheck",
    recheckIntroTitle: "Test only what each group practised.",
    recheckIntroText: "MARG creates a short recheck for every support group. The teacher can use these or write their own.",
    aiGenerated: "AI generated",
    teacherCreates: "Teacher creates",
    checks: "Checks",
    teacherRecheckPrompt: "TEACHER RECHECK PROMPT",
    recheckPromptHint: "MARG will still map responses back to the learning groups after scanning.",
    approveRecheck: "Approve recheck set",
    giveRecheck: "Give the recheck",
    recheckReadyTitle: "Group-wise recheck is ready",
    printSlips: "Print group slips",
    readGroupQuestions: "Read group questions aloud",
    sendStudentModule: "Send to student module",
    recheckDeliveryHint: "Choose how the recheck was given. MARG will scan responses next.",
    scanRecheck: "Scan recheck responses",
    compareInsights: "Compare and generate insights",
    recheckInsights: "Recheck insights",
    responsesMapped: "42 recheck responses mapped",
    compared: "MARG compared each group's new answer with the original misconception or gap.",
    groups: "groups",
    improved: "improved",
    followUp: "follow-up",
    loopComplete: "Loop complete",
    loopText: "Record → check → diagnose → support → recheck is now closed for this lesson.",
    finishLoop: "Finish loop & return Home",
  },
  mr: {
    mediumTab: "मराठी माध्यम",
    lowConnectivity: "कमी कनेक्टिव्हिटी मोड",
    connected: "कनेक्टेड",
    prototypePill: "ऑफलाइन-प्रथम वर्ग सहाय्यक",
    humanLoopTitle: "शिक्षक नियंत्रणात ठेवणारी रचना",
    humanLoopText: "AI सुचवते. शिक्षक पुष्टी करतात. नेत्यांना मदतीची गरज दिसते, खाजगी नोंदी नाहीत.",
    teacherId: "शिक्षक आयडी · MH-TCH-18492",
    classStandard: "इयत्ता",
    todayLabel: "सोमवार · १३ जुलै",
    dashboardQuestion: "आज तुम्ही काय शिकवले?",
    dashboardHint: "विषय निवडा. MARG प्रत्येक धड्याची पुढची पायरी स्पष्ट ठेवेल.",
    subjectSection: "५ वीचे विषय",
    selectOne: "एक निवडा",
    subjectWorkspace: "विषय कार्यक्षेत्र",
    workspaceToday: "इयत्ता ५ वी · आज",
    recordPrompt: "पाठ्यपुस्तकातील धडा ओळखण्यासाठी आजचे अध्यापन नोंदवा.",
    lessonWorkflow: "धडा कार्यप्रवाह",
    lessonWorkflowHint: "आता एक पायरी पूर्ण करा. पुढच्या पायरीसाठी नंतर परत या.",
    prepare: "तयारी",
    review: "तपासणी",
    support: "मदत",
    recheck: "पुनर्तपासणी",
    prepareDefault: "धडा नोंदवा · चाचणी तयार करा",
    prepareDone: "लर्निंग चेक तयार",
    reviewDefault: "तयारीनंतर उपलब्ध",
    reviewCurrent: "पेपर स्कॅन करा · गट पहा",
    reviewDone: "उत्तरे विश्लेषित · गट तयार",
    supportDefault: "तपासणीनंतर उपलब्ध",
    supportDone: "सर्व गटांसाठी कृती ठरली",
    recheckDefault: "मदतीनंतर उपलब्ध",
    recheckCurrent: "गटनिहाय पुनर्तपासणी तयार करा",
    recheckReady: "पुनर्तपासणी तयार · उत्तरे स्कॅन करा",
    recheckDone: "सुधारणा निरीक्षणे तयार",
    completed: "पूर्ण",
    start: "सुरू करा",
    resume: "पुढे चालू ठेवा",
    locked: "लॉक",
    planSupport: "मदत नियोजित करा",
    viewResults: "निकाल पहा",
    continue: "पुढे",
    privateInsights: "खाजगी निरीक्षणे",
    teachingDiaryIntro: "तुमची दिवसनिहाय अध्यापन नोंद",
    teachingDiaryHint: "पाठ्यपुस्तक मॅपिंग आणि धडा पुरावा पाहण्यासाठी कोणतीही तारीख उघडा.",
    lessonRecordAvailable: "धडा नोंद उपलब्ध",
    mapped: "मॅप झाले",
    voiceCapture: "आवाज नोंद",
    boardCapture: "फळ्याचा फोटो",
    typedCapture: "टाइप केलेली नोंद",
    lessonsRecorded: "धडे नोंदले",
    june: "जून",
    captureTitle: "आजचे अध्यापन नोंदवा",
    evidenceSaved: "जतन केलेला मसुदा",
    evidenceDone: "पुराव्याची पायरी आधीच पूर्ण झाली आहे.",
    reviewEvidence: "किंवा खाली जतन केलेला पुरावा पहा.",
    screenIntro: "बोला, टाइप करा किंवा फोटो घ्या. MARG धडा पाठ्यपुस्तक आणि क्षमतांशी जोडतो.",
    speak: "बोला",
    blackboard: "फळा",
    type: "टाइप",
    voiceTranscribed: "आवाज नोंद लिप्यंतरित",
    recordAgain: "पुन्हा रेकॉर्ड करा",
    tapRecord: "धड्याची आवाज नोंद करण्यासाठी टॅप करा",
    speakNaturally: "शाळेच्या माध्यमात नैसर्गिकपणे बोला. MARG विश्लेषणाआधी ऑडिओचे लिप्यंतर करेल.",
    captureBoard: "फळ्याचा फोटो घ्या",
    boardHint: "धड्यानंतर स्पष्ट फोटो घ्या. MARG फळा वाचून संभाव्य पाठ्यपुस्तक धडा ओळखेल.",
    captureBoardButton: "फळ्याचा फोटो घ्या",
    typeTitle: "आज काय शिकवले ते लिहा",
    typeHint: "शाळेच्या माध्यमात लिहा. छोटी नोंद पुरेशी आहे.",
    typePlaceholder: "धड्याची माहिती येथे लिहा...",
    noteReady: "धडा नोंद तयार",
    tapBox: "धडा नोंद लिहिण्यासाठी बॉक्सवर टॅप करा",
    analyzeLesson: "धडा विश्लेषित करा",
    aiMapping: "AI धडा मॅपिंग",
    likelyMatch: "AI ला संभाव्य पाठ्यपुस्तक जुळणी सापडली",
    mappingHint: "धडा आणि क्षमता तपासा. जवळचा धडा किंवा वेगळा भर असेल तर दुरुस्त करा.",
    teacherReview: "शिक्षक तपासणी",
    correctDetails: "धडा तपशील दुरुस्त करा",
    chooseLesson: "पाठ्यपुस्तक धडा निवडा",
    competencies: "समाविष्ट क्षमता",
    methodObserved: "दिसलेली शिकवण्याची पद्धत",
    outcomes: "शिकण्याची फलिते",
    saveCorrected: "दुरुस्त तपशील जतन करा",
    editMapping: "तपशील बदला किंवा दुसरा धडा निवडा",
    createCheck: "लर्निंग चेक तयार करा",
    balancedCheckIntro: "MARG शिकण्याच्या वेगवेगळ्या पैलूंवर संतुलित चाचणी तयार करेल. प्रत्येक प्रश्न तुम्ही मंजूर कराल.",
    dimensionsCovered: "पैलू समाविष्ट",
    photoQuestionsHint: "तुमच्या वहीत आधीच लिहिलेले प्रश्न असतील तर त्याचाही फोटो घेऊ शकता.",
    generatedQuestions: "तयार प्रश्न तपासा",
    ownQuestionTitle: "तुमचे प्रश्न जोडा",
    addQuestion: "प्रश्न जोडा",
    questionComposerHint: "शिकण्याचा पैलू टॅग करा म्हणजे MARG चाचणीचे संतुलन पाहू शकेल.",
    question: "प्रश्न",
    questionPlaceholder: "विद्यार्थ्यांनी सोडवायचा प्रश्न लिहा",
    learningDimension: "शिकण्याचा पैलू",
    answerFormat: "उत्तराचा प्रकार",
    addQuestionButton: "प्रश्न जोडा",
    balancedCheck: "संतुलित चाचणी",
    dimensionsTagged: "पैलू टॅग",
    saveQuestionPaper: "प्रश्नपत्रिका जतन करा",
    emptyGenerated: "AI चे सर्व प्रश्न काढले. स्वतःचे प्रश्न जोडा किंवा परत जाऊन नवी चाचणी तयार करा.",
    emptyOwn: "लर्निंग चेक तयार करण्यासाठी पहिला प्रश्न जोडा.",
    deliveryTitle: "विद्यार्थी उत्तरे कशी देतील?",
    checkReady: "तुमचा लर्निंग चेक तयार आहे",
    deliveryHint: "चाचणी कशी द्यायची ते निवडा. तयारी इथे संपते. विद्यार्थी उत्तर दिल्यावर Home मधून स्कॅन करा.",
    studentAccounts: "विद्यार्थी खात्यांना पाठवा",
    studentAccountsNote: "वर्गात किंवा घरी सरावासाठी वापरा",
    printPreview: "प्रिंट करण्याची उत्तरपत्रिका",
    classQuestions: "वर्गासाठी प्रश्न",
    printCopies: "४२ प्रती प्रिंट करा",
    markGiven: "वर्गात दिले म्हणून नोंदवा",
    prepComplete: "तयारी पूर्ण",
    prepareCompleteTitle: "तयारी पूर्ण झाली",
    prepareCompleteHint: "चाचणी वर्गात द्या. पेपर तयार झाल्यावर उत्तरे स्कॅन करा.",
    nextScan: "पुढे: उत्तरे स्कॅन करा",
    returnHome: "Home वर जा",
    supportGroups: "मदत गट",
    learningGroups: "मराठी शिकण्याचे गट",
    mappedCount: "मॅप झाले",
    groupsCreated: "गट तयार",
    teacherMove: "गटांना शिक्षक कृती हवी आहे.",
    brightSupport: "हुशार विद्यार्थी मित्रांना मदत करू शकतात.",
    needAction: "अजून कृती हवी",
    actionPlanned: "कृती ठरली",
    supportChunk: "मदत भाग",
    reviewChunk: "तपासणी भाग",
    chooseGroup: "गट निवडा आणि पुढची कृती ठरवा",
    groupsReadyLater: "गट तयार आहेत. मदत नंतर करता येईल.",
    tapExpand: "उघडण्यासाठी टॅप करा",
    needsAction: "कृती हवी",
    brightHelpers: "मदत करणारे विद्यार्थी",
    criticalInsights: "महत्त्वाची निरीक्षणे",
    signals: "कृती ठरवण्याआधी तपासायचे संकेत",
    flagged: "फ्लॅग",
    exposureGap: "आधीच्या सरावात अनुपस्थिती",
    repeatedPattern: "पुन्हा दिसणारा उत्तर नमुना",
    individualDeal: "फ्लॅग विद्यार्थ्यांवर वेगळी कृती करा",
    finishReview: "तपासणी पूर्ण · मदत उघडा",
    returnWorkspace: "विषय कार्यक्षेत्रात परत",
    planAction: "कृती ठरवा",
    groupToSupport: "मदत करायचा गट",
    needsTeacherMove: "शिक्षक कृती हवी",
    helperGroup: "मदतनीस गट",
    timeQuestion: "या गटासाठी किती वेळ देता येईल?",
    actionKind: "कृतीचा प्रकार निवडा",
    bestFit: "MARG सर्वोत्तम जुळणी",
    goodFit: "चांगली जुळणी",
    backup: "पर्यायी मार्ग",
    whyFits: "हे का योग्य",
    buildPlan: "ही योजना तयार करा",
    actionPlan: "कृती योजना",
    whatToDo: "काय करायचे",
    sendResource: "संसाधन पाठवा, मग उद्या एक उत्तर तपासा.",
    briefHelpers: "मदतनीस विद्यार्थ्यांना आधी सूचना द्या. ते उत्तर सांगणार नाहीत, प्रश्न विचारतील.",
    teachGroup: "या छोट्या गटाला एक स्पष्ट पद्धतीने शिकवा.",
    resourceToSend: "पाठवायचे साधन",
    sendResourceButton: "विद्यार्थी मॉड्यूलला साधन पाठवा",
    activitySetup: "क्रियाकलाप तयारी",
    peerMapping: "हुशार विद्यार्थी मॅपिंग",
    peerMappingTitle: "या फेरीसाठी हे मदतनीस वापरा",
    peerMappingHint: "मदतनीस फक्त प्रश्न विचारतील. ते गुण देणार नाहीत किंवा अंतिम उत्तर सांगणार नाहीत.",
    stepByStep: "पायरी-पायरीने",
    simpleTomorrow: "उद्याकरिता सोपे ठेवा",
    saveOutput: "MARG काय जतन करेल",
    saveOutputHint: "हे या गटाच्या मदत भागात आणि उद्याच्या अध्यापन दैनंदिनीत दिसेल.",
    executeNow: "आता करा",
    scheduleLater: "नंतरसाठी ठरवा",
    setReminder: "स्मरणपत्र ठरवा",
    chooseDate: "तारीख आणि वेळ निवडा",
    setReminderButton: "स्मरणपत्र सेट करा",
    recheckSetupTitle: "गटनिहाय पुनर्तपासणी तयार करा",
    recheckIntroTitle: "प्रत्येक गटाने जे सरावले तेच तपासा.",
    recheckIntroText: "MARG प्रत्येक मदत गटासाठी छोटी पुनर्तपासणी तयार करतो. शिक्षक ती वापरू शकतात किंवा स्वतःचे प्रश्न लिहू शकतात.",
    aiGenerated: "AI ने तयार केले",
    teacherCreates: "शिक्षक तयार करतील",
    checks: "तपासते",
    teacherRecheckPrompt: "शिक्षक पुनर्तपासणी सूचना",
    recheckPromptHint: "स्कॅननंतर MARG उत्तरे परत शिकण्याच्या गटांशी जोडेल.",
    approveRecheck: "पुनर्तपासणी मंजूर करा",
    giveRecheck: "पुनर्तपासणी द्या",
    recheckReadyTitle: "गटनिहाय पुनर्तपासणी तयार",
    printSlips: "गट स्लिप्स प्रिंट करा",
    readGroupQuestions: "गटाचे प्रश्न मोठ्याने वाचा",
    sendStudentModule: "विद्यार्थी मॉड्यूलला पाठवा",
    recheckDeliveryHint: "पुनर्तपासणी कशी दिली ते निवडा. पुढे MARG उत्तरे स्कॅन करेल.",
    scanRecheck: "पुनर्तपासणी उत्तरे स्कॅन करा",
    compareInsights: "तुलना करून निरीक्षणे तयार करा",
    recheckInsights: "पुनर्तपासणी निरीक्षणे",
    responsesMapped: "४२ पुनर्तपासणी उत्तरे मॅप झाली",
    compared: "MARG ने प्रत्येक गटाचे नवे उत्तर मूळ गैरसमज किंवा अंतराशी तुलना केले.",
    groups: "गट",
    improved: "सुधारले",
    followUp: "पुढील मदत",
    loopComplete: "लूप पूर्ण",
    loopText: "नोंद → चाचणी → निदान → मदत → पुनर्तपासणी हा धडा आता पूर्ण झाला.",
    finishLoop: "लूप पूर्ण करून Home वर जा",
  },
  hi: {
    mediumTab: "हिंदी माध्यम",
    lowConnectivity: "कम कनेक्टिविटी मोड",
    connected: "कनेक्टेड",
    prototypePill: "ऑफलाइन-प्रथम कक्षा सहायक",
    humanLoopTitle: "शिक्षक नियंत्रण में रखने वाली रचना",
    humanLoopText: "AI सुझाव देता है। शिक्षक पुष्टि करते हैं। नेताओं को सहायता की ज़रूरत दिखती है, निजी नोट्स नहीं।",
    teacherId: "शिक्षक आईडी · MH-TCH-18492",
    classStandard: "कक्षा",
    todayLabel: "सोमवार · १३ जुलाई",
    dashboardQuestion: "आज आपने क्या पढ़ाया?",
    dashboardHint: "विषय चुनें। MARG हर पाठ की अगली पायरी स्पष्ट रखेगा.",
    subjectSection: "कक्षा ५ के विषय",
    selectOne: "एक चुनें",
    subjectWorkspace: "विषय कार्यक्षेत्र",
    workspaceToday: "कक्षा ५ · आज",
    recordPrompt: "पाठ्यपुस्तक विषय मैप करने के लिए आज का अध्यापन दर्ज करें.",
    lessonWorkflow: "पाठ कार्यप्रवाह",
    lessonWorkflowHint: "अभी एक पायरी पूरी करें। अगली पायरी के लिए बाद में लौटें.",
    prepare: "तैयारी",
    review: "जांच",
    support: "सहायता",
    recheck: "पुनर्जांच",
    prepareDefault: "पाठ दर्ज करें · जांच बनाएं",
    prepareDone: "लर्निंग चेक तैयार",
    reviewDefault: "तैयारी के बाद उपलब्ध",
    reviewCurrent: "पेपर स्कैन करें · समूह देखें",
    reviewDone: "उत्तर विश्लेषित · समूह तैयार",
    supportDefault: "जांच के बाद उपलब्ध",
    supportDone: "सभी समूहों के लिए कार्रवाई तय",
    recheckDefault: "सहायता के बाद उपलब्ध",
    recheckCurrent: "समूहवार पुनर्जांच बनाएं",
    recheckReady: "पुनर्जांच तैयार · उत्तर स्कैन करें",
    recheckDone: "सुधार संकेत तैयार",
    completed: "पूरा",
    start: "शुरू करें",
    resume: "जारी रखें",
    locked: "लॉक",
    planSupport: "सहायता योजना",
    viewResults: "परिणाम देखें",
    continue: "जारी रखें",
    privateInsights: "निजी संकेत",
    teachingDiaryIntro: "आपकी दिनवार अध्यापन नोंद",
    teachingDiaryHint: "पाठ्यपुस्तक मैपिंग और पाठ प्रमाण देखने के लिए कोई भी तारीख खोलें.",
    lessonRecordAvailable: "पाठ रिकॉर्ड उपलब्ध",
    mapped: "मैप हुआ",
    voiceCapture: "आवाज नोट",
    boardCapture: "ब्लैकबोर्ड फोटो",
    typedCapture: "टाइप नोट",
    lessonsRecorded: "पाठ दर्ज",
    june: "जून",
    captureTitle: "आज का अध्यापन दर्ज करें",
    evidenceSaved: "सहेजा मसौदा",
    evidenceDone: "प्रमाण पायरी पहले ही पूरी हो गई है.",
    reviewEvidence: "या नीचे सहेजा प्रमाण देखें.",
    screenIntro: "बोलें, टाइप करें या फोटो लें। MARG पाठ को पाठ्यपुस्तक और क्षमताओं से जोड़ता है.",
    speak: "बोलें",
    blackboard: "ब्लैकबोर्ड",
    type: "टाइप",
    voiceTranscribed: "आवाज नोट लिप्यंतरित",
    recordAgain: "फिर रिकॉर्ड करें",
    tapRecord: "पाठ नोट रिकॉर्ड करने के लिए टैप करें",
    speakNaturally: "स्कूल माध्यम में स्वाभाविक रूप से बोलें। MARG विश्लेषण से पहले ऑडियो लिप्यंतरित करेगा.",
    captureBoard: "ब्लैकबोर्ड कैप्चर करें",
    boardHint: "पाठ के बाद स्पष्ट फोटो लें। MARG बोर्ड पढ़कर संभावित पाठ्यपुस्तक विषय पहचानता है.",
    captureBoardButton: "ब्लैकबोर्ड फोटो लें",
    typeTitle: "आज क्या पढ़ाया, लिखें",
    typeHint: "स्कूल माध्यम में लिखें। छोटी नोट काफी है.",
    typePlaceholder: "पाठ की जानकारी यहां लिखें...",
    noteReady: "पाठ नोट तैयार",
    tapBox: "पाठ नोट लिखने के लिए बॉक्स पर टैप करें",
    analyzeLesson: "पाठ विश्लेषित करें",
    aiMapping: "AI पाठ मैपिंग",
    likelyMatch: "AI को संभावित पाठ्यपुस्तक मिलान मिला",
    mappingHint: "पाठ और क्षमताएं जांचें। पास का पाठ या अलग फोकस हो तो सुधारें.",
    teacherReview: "शिक्षक जांच",
    correctDetails: "पाठ विवरण सुधारें",
    chooseLesson: "पाठ्यपुस्तक पाठ चुनें",
    competencies: "कवर क्षमताएं",
    methodObserved: "देखी गई शिक्षण विधि",
    outcomes: "सीखने के परिणाम",
    saveCorrected: "सुधारा विवरण सहेजें",
    editMapping: "विवरण बदलें या दूसरा पाठ चुनें",
    createCheck: "लर्निंग चेक बनाएं",
    balancedCheckIntro: "MARG सीखने के अलग पहलुओं पर संतुलित जांच बनाएगा। हर प्रश्न आप मंजूर करेंगे.",
    dimensionsCovered: "पहलू कवर",
    photoQuestionsHint: "नोटबुक में पहले से लिखे प्रश्नों का फोटो भी ले सकते हैं.",
    generatedQuestions: "तैयार प्रश्न जांचें",
    ownQuestionTitle: "अपने प्रश्न जोड़ें",
    addQuestion: "प्रश्न जोड़ें",
    questionComposerHint: "सीखने का पहलू टैग करें ताकि MARG जांच संतुलन देख सके.",
    question: "प्रश्न",
    questionPlaceholder: "विद्यार्थियों का प्रश्न लिखें",
    learningDimension: "सीखने का पहलू",
    answerFormat: "उत्तर प्रकार",
    addQuestionButton: "प्रश्न जोड़ें",
    balancedCheck: "संतुलित जांच",
    dimensionsTagged: "पहलू टैग",
    saveQuestionPaper: "प्रश्नपत्र सहेजें",
    emptyGenerated: "AI के सभी सुझाव हटे। अपने प्रश्न जोड़ें या नई जांच बनाएं.",
    emptyOwn: "लर्निंग चेक शुरू करने के लिए पहला प्रश्न जोड़ें.",
    deliveryTitle: "विद्यार्थी उत्तर कैसे देंगे?",
    checkReady: "आपका लर्निंग चेक तैयार है",
    deliveryHint: "जांच कैसे देनी है चुनें। तैयारी यहां खत्म। विद्यार्थी उत्तर देने के बाद Home से स्कैन करें.",
    studentAccounts: "विद्यार्थी खातों में भेजें",
    studentAccountsNote: "कक्षा या घर अभ्यास में उपयोग करें",
    printPreview: "प्रिंट योग्य उत्तर पत्रक",
    classQuestions: "कक्षा के प्रश्न",
    printCopies: "४२ प्रतियां प्रिंट करें",
    markGiven: "कक्षा में दिया के रूप में दर्ज करें",
    prepComplete: "तैयारी पूर्ण",
    prepareCompleteTitle: "तैयारी पूरी हुई",
    prepareCompleteHint: "जांच कक्षा में दें। पेपर तैयार होने पर उत्तर स्कैन करें.",
    nextScan: "आगे: उत्तर स्कैन करें",
    returnHome: "Home पर लौटें",
    supportGroups: "सहायता समूह",
    learningGroups: "मराठी सीखने के समूह",
    mappedCount: "मैप हुए",
    groupsCreated: "समूह बने",
    teacherMove: "समूहों को शिक्षक कार्रवाई चाहिए.",
    brightSupport: "तेज विद्यार्थी सहपाठियों की मदद कर सकते हैं.",
    needAction: "अभी कार्रवाई चाहिए",
    actionPlanned: "कार्रवाई तय",
    supportChunk: "सहायता भाग",
    reviewChunk: "जांच भाग",
    chooseGroup: "समूह चुनें और अगली कार्रवाई तय करें",
    groupsReadyLater: "समूह तैयार हैं। सहायता बाद में हो सकती है.",
    tapExpand: "खोलने के लिए टैप करें",
    needsAction: "कार्रवाई चाहिए",
    brightHelpers: "मददगार विद्यार्थी",
    criticalInsights: "महत्वपूर्ण संकेत",
    signals: "योजना से पहले जांचने वाले संकेत",
    flagged: "फ्लैग",
    exposureGap: "पहले अभ्यास में अनुपस्थिति",
    repeatedPattern: "दोहराता उत्तर पैटर्न",
    individualDeal: "फ्लैग विद्यार्थियों पर अलग कार्रवाई करें",
    finishReview: "जांच पूरी · सहायता खोलें",
    returnWorkspace: "विषय कार्यक्षेत्र लौटें",
    planAction: "कार्रवाई योजना",
    groupToSupport: "सहायता समूह",
    needsTeacherMove: "शिक्षक कार्रवाई चाहिए",
    helperGroup: "मददगार समूह",
    timeQuestion: "इस समूह को कितना समय दे सकते हैं?",
    actionKind: "कार्रवाई का प्रकार चुनें",
    bestFit: "MARG सर्वश्रेष्ठ विकल्प",
    goodFit: "अच्छा विकल्प",
    backup: "दूसरा विकल्प",
    whyFits: "यह क्यों सही है",
    buildPlan: "यह योजना बनाएं",
    actionPlan: "कार्य योजना",
    whatToDo: "क्या करना है",
    sendResource: "संसाधन भेजें, फिर कल एक उत्तर जांचें.",
    briefHelpers: "मददगार विद्यार्थियों को पहले बताएं। वे उत्तर नहीं, संकेत प्रश्न पूछेंगे.",
    teachGroup: "इस छोटे समूह को एक साफ routine से पढ़ाएं.",
    resourceToSend: "भेजने वाला संसाधन",
    sendResourceButton: "विद्यार्थी मॉड्यूल में संसाधन भेजें",
    activitySetup: "गतिविधि तैयारी",
    peerMapping: "तेज विद्यार्थी मैपिंग",
    peerMappingTitle: "इस सहायता दौर के लिए ये मददगार उपयोग करें",
    peerMappingHint: "मददगार केवल संकेत प्रश्न पूछेंगे। वे अंक नहीं देंगे और अंतिम उत्तर नहीं बताएंगे.",
    stepByStep: "क्रमवार",
    simpleTomorrow: "कल के लिए सरल रखें",
    saveOutput: "MARG क्या सहेजेगा",
    saveOutputHint: "यह इस समूह के सहायता भाग और कल की शिक्षण डायरी में दिखेगा.",
    executeNow: "अभी करें",
    scheduleLater: "बाद के लिए तय करें",
    setReminder: "रिमाइंडर सेट करें",
    chooseDate: "तारीख और समय चुनें",
    setReminderButton: "रिमाइंडर सेट करें",
    recheckSetupTitle: "समूहवार पुनर्जांच बनाएं",
    recheckIntroTitle: "हर समूह ने जो अभ्यास किया वही जांचें.",
    recheckIntroText: "MARG हर सहायता समूह के लिए छोटी पुनर्जांच बनाता है। शिक्षक इसे उपयोग कर सकते हैं या अपना प्रश्न लिख सकते हैं.",
    aiGenerated: "AI तैयार",
    teacherCreates: "शिक्षक बनाएंगे",
    checks: "जांचता है",
    teacherRecheckPrompt: "शिक्षक पुनर्जांच संकेत",
    recheckPromptHint: "स्कैन के बाद MARG उत्तरों को सीखने के समूहों से फिर जोड़ेगा.",
    approveRecheck: "पुनर्जांच मंजूर करें",
    giveRecheck: "पुनर्जांच दें",
    recheckReadyTitle: "समूहवार पुनर्जांच तैयार",
    printSlips: "समूह स्लिप्स प्रिंट करें",
    readGroupQuestions: "समूह प्रश्न पढ़कर सुनाएं",
    sendStudentModule: "विद्यार्थी मॉड्यूल में भेजें",
    recheckDeliveryHint: "पुनर्जांच कैसे दी गई चुनें। आगे MARG उत्तर स्कैन करेगा.",
    scanRecheck: "पुनर्जांच उत्तर स्कैन करें",
    compareInsights: "तुलना कर संकेत बनाएं",
    recheckInsights: "पुनर्जांच संकेत",
    responsesMapped: "४२ पुनर्जांच उत्तर मैप हुए",
    compared: "MARG ने हर समूह के नए उत्तर को मूल गलतफहमी या अंतर से मिलाया.",
    groups: "समूह",
    improved: "सुधरे",
    followUp: "आगे सहायता",
    loopComplete: "लूप पूरा",
    loopText: "दर्ज → जांच → निदान → सहायता → पुनर्जांच यह पाठ अब पूरा हुआ.",
    finishLoop: "लूप पूरा करके Home पर लौटें",
  },
} as const;

type MediumUiCopy = Record<keyof typeof mediumUi.en, string>;

function buildReviewSamples(medium: Locale, subject: SubjectId, lesson: string): ReviewSample[] {
  const legacySamples = medium === "mr" ? reviewSampleBanks[subject]?.[lesson] : undefined;
  if (legacySamples?.length) {
    const questions = generateQuestionsForLesson(subject, lesson, medium);
    return legacySamples.map((sample) => ({
      ...sample,
      dimension: questions.find((question) => sample.question.startsWith(question.id))?.dimension ?? sample.dimension,
    }));
  }
  const questions = generateQuestionsForLesson(subject, lesson, medium);
  const q2 = questions[1] ?? questions[0];
  const q4 = questions[3] ?? questions[0];
  const subjectPrefix = subject.replace("-", "").slice(0, 4);
  const q4Answer = {
    marathi: "अनयाला खेळायचे होते म्हणून तिने पाणी आणले.",
    english: "Ria watered the plant because she wanted to play.",
    hindi: "बालक ने बटुआ अपने पास नहीं रखा क्योंकि वह डर गया था।",
    mathematics: mediumLabel(medium, "The bigger one is 1/8 because 8 is a bigger number.", "१/८ मोठा कारण ८ हा आकडा मोठा आहे.", "१/८ बड़ा है क्योंकि ८ बड़ा अंक है."),
    "evs-1": mediumLabel(medium, "Leave the tap open so water is ready when needed.", "पाणी लगेच मिळावे म्हणून नळ उघडा ठेवावा.", "पानी तुरंत मिले इसलिए नल खुला छोड़ना चाहिए."),
    "evs-2": mediumLabel(medium, "If I turn left I think it becomes west.", "डावीकडे वळल्यावर पश्चिम होईल असे वाटते.", "बाएँ मुड़ने पर शायद पश्चिम होगा."),
  }[subject];
  const q2Answer = {
    marathi: "हस्ताक्षर अस्पष्ट. ‘जोपासना’ शब्द कॉपी केला; अर्थ स्पष्ट नाही.",
    english: "Handwriting unclear. Copied ‘sprout’ without explaining its meaning.",
    hindi: "लिखावट अस्पष्ट। ‘ईमानदारी’ शब्द कॉपी किया; अर्थ स्पष्ट नहीं है।",
    mathematics: mediumLabel(medium, "Circle is divided, but the shaded part is unclear.", "चित्र आहे, पण रंगवलेला भाग स्पष्ट नाही.", "चित्र बना है, पर रंगा भाग साफ नहीं है."),
    "evs-1": mediumLabel(medium, "River, dam, tap and well are all natural sources.", "नदी, धरण, नळ आणि विहीर हे सर्व नैसर्गिक स्रोत आहेत.", "नदी, बाँध, नल और कुआँ सभी प्राकृतिक स्रोत हैं."),
    "evs-2": mediumLabel(medium, "Pune and Mumbai are marked, but the labels overlap.", "पुणे आणि मुंबई दाखवले आहेत, पण नावे एकमेकांवर आली आहेत.", "पुणे और मुंबई दिखाए हैं, लेकिन नाम एक-दूसरे पर आ गए हैं."),
  }[subject];
  return [
    {
      id: `${subjectPrefix}-sample-30-${medium}`,
      roll: "30",
      name: "Sanika Jadhav",
      studentId: "MH-STU-05-030",
      question: `${q4.id} · ${q4.dimension}`,
      dimension: q4.dimension,
      answer: q4Answer,
      confidence: "63%",
    },
    {
      id: `${subjectPrefix}-sample-12-${medium}`,
      roll: "12",
      name: "Irfan Shaikh",
      studentId: "MH-STU-05-012",
      question: `${q2.id} · ${q2.dimension}`,
      dimension: q2.dimension,
      answer: q2Answer,
      confidence: "51%",
    },
  ];
}

function getMediumDiagnosisProfile(medium: Locale, subject: SubjectId): DiagnosisProfile {
  if (subject === "mathematics") return getMediumMathDiagnosisProfile(medium);
  if (subject !== "marathi") return diagnosisProfiles[subject];
  const learners = diagnosisProfiles.marathi.groups;
  const byId = (id: string) => learners.find((group) => group.id === id);
  const base = diagnosisProfiles.marathi;
  if (medium === "mr") {
    return {
      ...base,
      title: "वाचन समज",
      takeaway: "बहुतेक विद्यार्थी गोष्टीतील सरळ माहिती शोधू शकतात. पुढची मदत प्रत्येक गटाच्या नेमक्या अडथळ्यावर द्यायची आहे.",
      note: "गट आजची उत्तरे, आधीच्या मराठी चाचण्या आणि धड्याला उपस्थिती यावर आधारित आहेत.",
      groups: [
        { ...byId("mr-inference")!, title: "गोष्टीतील पुरावा जोडायला मदत हवी", detail: "अनयाने काय केले ते सांगतात, पण तिने तसे का केले हे पुराव्याने सांगत नाहीत.", evidence: "Q4 मध्ये बहुतेक उत्तरांत एकच गोष्ट आहे, जसे पाणी आणणे. पण रोप कोरडे पडू शकते हा धागा कारणाशी जोडलेला नाही. म्हणजे विद्यार्थी ओळ वाचतात, पण गोष्टीचा संकेत वापरून कारण देण्याची सवय अजून तयार नाही.", action: "आधी पुरावा अधोरेखित करायला सांगा. मग वाक्य पूर्ण करा: “मला असे वाटते कारण गोष्टीत लिहिले आहे...”" },
        { ...byId("mr-vocabulary")!, title: "शब्दार्थामुळे वाचन अडते", detail: "वाक्य वाचतात, पण दोन शब्द समजल्याशिवाय अर्थ पूर्ण होत नाही.", evidence: "Q2 मध्ये या विद्यार्थ्यांनी ‘जोपासना’ हा शब्दच कॉपी केला किंवा वनस्पती काळजीशी संबंध नसलेला अर्थ लावला. Q4 मध्येही उत्तरे छोटी आहेत, त्यामुळे अडचण फक्त स्मरणाची नाही; शब्दार्थ समज नसल्यामुळे वाचन अडते.", action: "‘जोपासना’ आणि ‘सावली’ साठी चित्र-शब्द कार्ड वापरा. प्रत्येकाने घर/शाळेतील एक उदाहरण सांगावे." },
        { ...byId("mr-sequence")!, title: "घटना योग्य क्रमात लावायला मदत हवी", detail: "रोपाची काळजी घेण्याच्या घटना आठवतात, पण आधी-पुढे गोंधळ होतो.", evidence: "Q3 मध्ये लागवड, पाणी आणि सावली ओळखीचे आहेत; पण काही विद्यार्थ्यांनी पाणी देणे लागवडीपूर्वी ठेवले किंवा वारंवार काळजी घेण्याचा भाग गाळला. त्यांना गोष्ट जोडलेल्या पायऱ्यांप्रमाणे पाहायला मदत हवी.", action: "चार घटना-कार्ड द्या. जोडीने क्रम लावू द्या, कारण सांगू द्या आणि मग गोष्ट पुन्हा सांगू द्या." },
        { ...byId("mr-independent")!, title: "स्वतंत्र सरावासाठी तयार", detail: "उतारा समजला आहे; आता थोडे विस्तार लेखन उपयोगी ठरेल.", evidence: "माहिती, क्रम आणि कारण यांची उत्तरे बरोबर आहेत. लिखाण अचूक पण थोडे छोटे आहे, त्यामुळे पुन्हा शिकवण्याऐवजी अभिव्यक्ती आणि आत्मविश्वास वाढवणे योग्य.", action: "दोन नवीन वाक्ये लिहायला सांगा: अनयाने उद्या काय करावे आणि का?" },
        { ...byId("mr-peer-teachers")!, title: "मित्रांना मदत करू शकणारे विद्यार्थी", detail: "गोष्टीतील पुराव्यासह उत्तर समजावतात आणि मित्रांना विचार करायला मदत करू शकतात.", evidence: "या उत्तरांत माहिती, योग्य क्रम, गोष्टीतील पुरावा आणि स्वतःचा शेवट स्पष्ट आहे. पण त्यांना पूर्ण शिकवण्याची जबाबदारी न देता छोटे संकेत-कार्ड द्यावे.", action: "प्रत्येक मदतनीसाला ५ मिनिटांसाठी एका छोट्या गटाशी जोडा आणि दोन प्रश्नांची कार्ड द्या." },
      ],
      longitudinal: "Sanika ला गेल्या ३ पैकी २ मराठी चाचण्यांत शब्दार्थ मदत लागली आहे. पुढच्या उताऱ्यापूर्वी चित्र-शब्द पूल पुन्हा वापरा.",
    };
  }
  if (medium === "hi") {
    return {
      ...base,
      title: "पठन-बोध",
      takeaway: "अधिकांश विद्यार्थी कहानी की सीधी जानकारी खोज सकते हैं। अगला कदम हर समूह की असली कठिनाई पर सहायता देना है.",
      note: "समूह आज के उत्तर, पिछली मराठी जांच और पाठ में उपस्थिति के आधार पर बने हैं.",
      groups: [
        { ...byId("mr-inference")!, title: "कहानी से प्रमाण जोड़ने में सहायता", detail: "वे बता देते हैं कि अनया ने क्या किया, पर क्यों किया यह प्रमाण से नहीं समझाते.", evidence: "Q4 में अधिकतर उत्तर केवल एक तथ्य बताते हैं, जैसे पानी लाना। वे यह संकेत नहीं जोड़ते कि देखभाल न मिले तो पौधा सूख सकता है। यानी वे पंक्ति पढ़ रहे हैं, पर कहानी के संकेत से कारण बनाना अभी सीखना है.", action: "पहले संकेत वाली पंक्ति रेखांकित कराएं। फिर वाक्य पूरा करें: “मुझे ऐसा लगता है क्योंकि कहानी में लिखा है...”" },
        { ...byId("mr-vocabulary")!, title: "शब्दार्थ से पढ़ना अटकता है", detail: "वाक्य पढ़ लेते हैं, लेकिन दो शब्द समझे बिना अर्थ पूरा नहीं बनता.", evidence: "Q2 में इन विद्यार्थियों ने मराठी शब्द ‘जोपासना’ दोहराया या पौधे की देखभाल से असंबंधित अर्थ लिखा। Q4 भी छोटे हैं, इसलिए कठिनाई याद करने की नहीं बल्कि शब्दार्थ की है.", action: "मराठी शब्दों ‘जोपासना’ और ‘सावली’ के चित्र-शब्द कार्ड उपयोग करें। हर बच्चा घर या स्कूल का एक उदाहरण बोले." },
        { ...byId("mr-sequence")!, title: "घटनाओं का क्रम गड़बड़ है", detail: "पौधे की देखभाल की घटनाएं याद हैं, पर पहले और बाद में गड़बड़ होती है.", evidence: "Q3 में पौधा लगाना, पानी देना और छाया परिचित हैं; लेकिन कई विद्यार्थियों ने पानी देना पौधा लगाने से पहले रखा। उन्हें कहानी को जुड़ी हुई पायरियों की तरह देखने की जरूरत है.", action: "चार घटना कार्ड दें। जोड़ी में क्रम लगाएं, कारण बोलें और कहानी फिर से सुनाएं." },
        { ...byId("mr-independent")!, title: "स्वतंत्र अभ्यास के लिए तैयार", detail: "पाठ समझ गया है; अब छोटा विस्तार लेखन उपयोगी रहेगा.", evidence: "तथ्य, क्रम और कारण के उत्तर सही हैं। लिखना सही है लेकिन छोटा है, इसलिए दोबारा पढ़ाने के बजाय अभिव्यक्ति बढ़ानी चाहिए.", action: "दो नए वाक्य लिखवाएं: अनया कल क्या करे और क्यों?" },
        { ...byId("mr-peer-teachers")!, title: "सहपाठियों की मदद कर सकते हैं", detail: "वे प्रमाण के साथ उत्तर समझाते हैं और दोस्तों को सोचने में मदद कर सकते हैं.", evidence: "इन उत्तरों में सही तथ्य, सही क्रम, पाठ से प्रमाण और साफ नया अंत है। इन्हें पूरी शिक्षण जिम्मेदारी नहीं, छोटा संकेत-कार्ड देना चाहिए.", action: "हर मददगार को ५ मिनट के लिए एक छोटे समूह से जोड़ें और दो संकेत प्रश्न दें." },
      ],
      longitudinal: "Sanika को पिछली ३ में से २ मराठी जांचों में शब्दार्थ सहायता लगी है। अगले पाठ से पहले चित्र-शब्द पुल दोहराएं.",
    };
  }
  return {
    ...base,
    groups: [
      { ...byId("mr-inference")!, title: "Needs proof from the story" },
      { ...byId("mr-vocabulary")!, title: "Word meaning is blocking reading" },
      { ...byId("mr-sequence")!, title: "Events are in the wrong order" },
      { ...byId("mr-independent")!, title: "Ready for solo practice" },
      { ...byId("mr-peer-teachers")!, title: "Classroom helpers" },
    ],
  };
}

function getMediumMathDiagnosisProfile(medium: Locale): DiagnosisProfile {
  const learners = {
    catchup: ["07 Avani", "13 Isha", "19 Nikita", "36 Tejas"],
    misconception: ["03 Aditya", "09 Farida", "12 Irfan", "18 Mihir", "24 Ravi", "26 Rohan", "31 Sara", "39 Yash"],
    bridge: ["02 Aditi", "11 Gauri", "17 Meera", "23 Radhika", "29 Sameer", "34 Siddhi"],
    independent: ["01 Aarav", "04 Anaya", "05 Aniket", "06 Aryan", "08 Dev", "14 Kabir", "15 Kavya", "16 Manas", "20 Omkar", "21 Pooja", "22 Pranav", "25 Riya", "27 Sahil", "28 Sakshi", "30 Sanika", "32 Sarthak", "33 Shreya", "35 Tanvi", "40 Zoya", "42 Neha"],
    helpers: ["10 Ganesh", "37 Vaishnavi", "38 Vedant", "41 Aman"],
  };
  if (medium === "mr") {
    return {
      title: "एकक अपूर्णांक तुलना",
      needSupport: 18,
      assessed: 42,
      takeaway: "सर्वात आधी एक नेमका गैरसमज हाताळा: काही विद्यार्थी हर मोठा असेल तर अपूर्णांकही मोठा समजतात. समान पूर्णाची अट पुन्हा दृश्यमान करणे आवश्यक आहे.",
      note: "गट आजची उत्तरे, आधीच्या गणित चाचण्या, चित्रातील मांडणी आणि धड्याला उपस्थिती यावर आधारित आहेत.",
      priorityGroupId: "math-misconception",
      groups: [
        { id: "math-misconception", title: "मोठा हर म्हणजे मोठा भाग असा गैरसमज", count: 8, color: "rose", detail: "⅛ मधील ८ मोठा दिसतो म्हणून ⅛ हा ¼ पेक्षा मोठा भाग मानतात.", evidence: "Q3 मध्ये या विद्यार्थ्यांनी समान आकाराच्या दोन पोळ्यांत ⅛ निवडला. Q5 मध्ये ‘८ हा ४ पेक्षा मोठा आहे’ असे कारण लिहिले. म्हणजे भागांची संख्या आणि प्रत्येक भागाचा आकार यांचा उलटा संबंध अजून स्पष्ट नाही.", action: "एकाच आकाराच्या दोन कागदी वर्तुळांना ४ आणि ८ समान भागांत दुमडा. प्रत्येक भाग हातात धरून तुलना करायला सांगा.", learners: learners.misconception },
        { id: "math-catchup", title: "समान पूर्ण समजण्यासाठी आधी उजळणी", count: 4, color: "amber", detail: "मूळ दृश्य सरावाला कमी उपस्थिती किंवा अपूर्ण उत्तरपत्रिका.", evidence: "हे विद्यार्थी ७ जुलैच्या पोळी-विभाजन सरावाला गैरहजर होते किंवा Q2-Q5 रिकामे ठेवले. गैरसमज ठरवण्याआधी त्यांना समान पूर्णाचे दृश्य उदाहरण हवे.", action: "८ मिनिटांची दृश्य उजळणी घ्या: सारख्या आकाराची पोळी, समान भाग आणि रंगवलेला एक भाग.", learners: learners.catchup },
        { id: "math-bridge", title: "चित्र समजते, चिन्हाशी जोडायला मदत हवी", count: 6, color: "indigo", detail: "चित्रातील मोठा भाग ओळखतात, पण ¼ आणि ⅛ ही चिन्हे पाहिल्यावर गोंधळतात.", evidence: "Q2 मधील रंगवलेले चित्र बरोबर आहे; पण चित्र नसेल तर Q3 मध्ये तुलना उलटते. संकल्पना दिसते, मात्र चित्र → रंगवलेला भाग → अपूर्णांक चिन्ह हा पूल स्थिर नाही.", action: "तीन कार्डांचा पूल वापरा: चित्र, रंगवलेला भाग आणि चिन्ह. प्रत्येक विद्यार्थ्याने जोडी जुळवून कारण सांगावे.", learners: learners.bridge },
        { id: "math-independent", title: "स्वतंत्र आव्हानासाठी तयार", count: 20, color: "teal", detail: "समान पूर्ण वापरून एकक अपूर्णांक दाखवतात, तुलना करतात आणि कारण सांगतात.", evidence: "Q2-Q5 मध्ये चित्र, चिन्ह आणि कारण सुसंगत आहे. या विद्यार्थ्यांना पुन्हा तेच शिकवण्याऐवजी संख्या-रेषेवर पुढचे आव्हान देता येईल.", action: "⅓ आणि ⅙ संख्या-रेषेवर दाखवून कोणता मोठा आणि का ते एका वाक्यात लिहायला सांगा.", learners: learners.independent },
        { id: "math-peer-teachers", title: "मित्रांना विचार करायला मदत करू शकतात", count: 4, color: "green", handled: true, peerTeacher: true, detail: "चित्र, चिन्ह आणि कारण एकत्र समजावतात. उत्तर न सांगता संकेत प्रश्न विचारू शकतात.", evidence: "या विद्यार्थ्यांनी Q5 मध्ये ‘समान पूर्णाचे जास्त भाग केले तर प्रत्येक भाग लहान होतो’ असे स्पष्ट लिहिले आणि नवी तुलना बरोबर केली. त्यांना मर्यादित संकेत-कार्ड द्यावे.", action: "प्रत्येक मदतनीसाला छोटा गट द्या. प्रश्न: ‘पूर्ण समान आहे का?’ आणि ‘जास्त भाग झाले तर प्रत्येक तुकड्याचे काय होते?’", learners: learners.helpers },
      ],
      longitudinal: "Rohan ने गेल्या ३ चाचण्यांत अपूर्णांक आणि दशांश दोन्ही ठिकाणी ‘मोठा आकडा म्हणजे मोठी किंमत’ हा नमुना दाखवला आहे. कागदी दुमडीनंतर संख्या-रेषा पूल वापरा.",
    };
  }
  if (medium === "hi") {
    return {
      title: "इकाई भिन्न तुलना",
      needSupport: 18,
      assessed: 42,
      takeaway: "पहले एक साफ गलतफहमी पर काम करें: कुछ विद्यार्थी बड़ा हर देखकर भिन्न को बड़ा मानते हैं। समान पूर्ण को फिर से दृश्य बनाना जरूरी है.",
      note: "समूह आज के उत्तर, पिछली गणित जांच, चित्र प्रस्तुतीकरण और पाठ उपस्थिति पर आधारित हैं.",
      priorityGroupId: "math-misconception",
      groups: [
        { id: "math-misconception", title: "बड़ा हर मतलब बड़ा भाग वाली गलतफहमी", count: 8, color: "rose", detail: "⅛ में ८ बड़ा दिखता है, इसलिए ⅛ को ¼ से बड़ा भाग मानते हैं.", evidence: "Q3 में इन विद्यार्थियों ने एक ही आकार की दो रोटियों में ⅛ चुना। Q5 में कारण लिखा: ‘८, ४ से बड़ा है’। यानी भागों की संख्या और हर भाग के आकार का उलटा संबंध अभी साफ नहीं है.", action: "एक ही आकार के दो कागजी गोले ४ और ८ बराबर भागों में मोड़ें। बच्चों से एक-एक भाग हाथ में लेकर तुलना कराएं.", learners: learners.misconception },
        { id: "math-catchup", title: "समान पूर्ण के लिए पहले दोहराव", count: 4, color: "amber", detail: "मूल दृश्य अभ्यास में कम उपस्थिति या अधूरा उत्तर पत्रक.", evidence: "ये विद्यार्थी ७ जुलाई के रोटी-विभाजन अभ्यास में अनुपस्थित थे या Q2-Q5 खाली छोड़े। गलतफहमी तय करने से पहले उन्हें समान पूर्ण का दृश्य उदाहरण चाहिए.", action: "८ मिनट का दृश्य दोहराव लें: एक जैसी रोटी, बराबर भाग और रंगा हुआ एक भाग.", learners: learners.catchup },
        { id: "math-bridge", title: "चित्र समझते हैं, चिह्न जोड़ने में सहायता चाहिए", count: 6, color: "indigo", detail: "चित्र में बड़ा भाग पहचानते हैं, पर ¼ और ⅛ चिह्न देखते ही भ्रम होता है.", evidence: "Q2 का रंगा चित्र सही है; बिना चित्र Q3 की तुलना उलटती है। चित्र → रंगा भाग → भिन्न चिह्न का पुल स्थिर नहीं है.", action: "तीन कार्ड जोड़ें: चित्र, रंगा भाग और चिह्न। हर बच्चा जोड़ी मिलाकर कारण बताए.", learners: learners.bridge },
        { id: "math-independent", title: "स्वतंत्र चुनौती के लिए तैयार", count: 20, color: "teal", detail: "समान पूर्ण से इकाई भिन्न दिखाते, तुलना करते और कारण बताते हैं.", evidence: "Q2-Q5 में चित्र, चिह्न और कारण मेल खाते हैं। इन्हें दोबारा वही पढ़ाने के बजाय संख्या-रेखा चुनौती दें.", action: "⅓ और ⅙ संख्या-रेखा पर दिखाकर कौन सा बड़ा और क्यों, एक वाक्य लिखवाएं.", learners: learners.independent },
        { id: "math-peer-teachers", title: "दोस्तों को सोचने में मदद कर सकते हैं", count: 4, color: "green", handled: true, peerTeacher: true, detail: "चित्र, चिह्न और कारण साथ समझाते हैं। उत्तर बताए बिना संकेत प्रश्न पूछ सकते हैं.", evidence: "इन विद्यार्थियों ने Q5 में साफ लिखा कि समान पूर्ण के ज्यादा भाग हों तो हर भाग छोटा होता है, और नई तुलना सही की। इन्हें सीमित संकेत-कार्ड दें.", action: "हर मददगार को एक छोटा समूह दें। प्रश्न: ‘पूर्ण समान है?’ और ‘ज्यादा भाग हों तो हर टुकड़े का क्या होता है?’", learners: learners.helpers },
      ],
      longitudinal: "Rohan ने पिछली ३ जांचों में भिन्न और दशमलव दोनों में ‘बड़ा अंक मतलब बड़ी कीमत’ पैटर्न दिखाया है। कागज मोड़ने के बाद संख्या-रेखा पुल उपयोग करें.",
    };
  }
  return {
    title: "Comparing unit fractions",
    needSupport: 18,
    assessed: 42,
    takeaway: "Start with one specific misconception: some learners treat a larger denominator as a larger fraction. Make the same-whole condition visible again.",
    note: "Groups use today's answers, earlier mathematics checks, visual representations and whether the learner attended the lesson.",
    priorityGroupId: "math-misconception",
    groups: [
      { id: "math-misconception", title: "Bigger denominator means bigger piece", count: 8, color: "rose", detail: "They choose ⅛ over ¼ because 8 looks larger than 4.", evidence: "In Q3, these learners selected ⅛ when comparing two same-sized rotis. In Q5, they wrote reasons such as ‘8 is bigger than 4’. They have not yet connected more equal parts with a smaller size for each part.", action: "Fold two same-sized paper circles into 4 and 8 equal parts. Let learners hold one piece from each and explain which is larger.", learners: learners.misconception },
      { id: "math-catchup", title: "Catch up on the same whole first", count: 4, color: "amber", detail: "They had low lesson exposure or submitted an incomplete learning check.", evidence: "These learners were absent for the 7 July roti-sharing demonstration or left Q2-Q5 blank. Check exposure before treating the error as a misconception.", action: "Give an 8-minute visual recap: same-sized rotis, equal parts and one shaded piece.", learners: learners.catchup },
      { id: "math-bridge", title: "Connect the picture to the symbol", count: 6, color: "indigo", detail: "They identify the larger shaded piece, but become unsure when they only see ¼ and ⅛.", evidence: "Their Q2 drawing is correct, but their Q3 comparison changes when the picture is removed. The idea is visible; the picture → shaded part → fraction symbol bridge is not stable yet.", action: "Use three-card matches: whole picture, shaded part and fraction symbol. Ask each learner to explain one match.", learners: learners.bridge },
      { id: "math-independent", title: "Ready for an independent challenge", count: 20, color: "teal", detail: "They represent, compare and explain unit fractions using the same-whole condition.", evidence: "Q2-Q5 show consistent drawings, symbols and reasons. The useful next step is a number-line extension, not another repeat of the same comparison.", action: "Place ⅓ and ⅙ on a number line, then write one sentence explaining which is larger and why.", learners: learners.independent },
      { id: "math-peer-teachers", title: "Can help classmates reason aloud", count: 4, color: "green", handled: true, peerTeacher: true, detail: "They connect the drawing, symbol and reason clearly. They can ask prompts without giving the answer.", evidence: "These learners wrote that more equal parts of the same whole make each part smaller, and transferred the idea to a fresh comparison. Give them a bounded prompt card.", action: "Assign one helper to each small group. Prompts: ‘Are the wholes the same?’ and ‘What happens to each piece when there are more parts?’", learners: learners.helpers },
    ],
    longitudinal: "Rohan has repeated the ‘larger number means larger value’ pattern in fractions and decimals across 3 checks. Add a number-line bridge after paper folding.",
  };
}

function getMediumActionOptions(group: DiagnosisGroup | undefined, minutes: string, medium: Locale) {
  const options = getMarathiActionOptions(group, minutes);
  if (medium === "en") return options;
  const groupId = group?.id ?? diagnosisProfiles.marathi.priorityGroupId;
  return options.map((option, index) => {
    const label = medium === "mr"
      ? {
        inference: ["पुरावा शोधून कारण लिहिणे", "विद्यार्थी तथ्य सांगतात; आता त्यांना गोष्टीतील ओळ कारणाशी जोडायची आहे.", "प्रत्येक विद्यार्थी “मला असे वाटते कारण...” असे एक उत्तर लिहितो."],
        vocabulary: ["चित्र-शब्द अर्थ पूल", "मुख्य शब्द स्पष्ट नसल्याने वाचन अडते; उदाहरणांमुळे अर्थ कॉपी न करता समजतो.", "प्रत्येक विद्यार्थी शब्दाचा योग्य वापर करून एक वाक्य बोलतो."],
        sequence: ["घटना-कार्ड क्रम लावणे", "घटना आठवतात पण क्रम स्थिर नाही; कार्डमुळे आधी-पुढे दिसते.", "गट एक योग्य क्रम लावतो आणि गोष्ट पुन्हा सांगतो."],
        independent: ["छोटे विस्तार लेखन", "हा गट तयार आहे; तो स्वतंत्र काम करत असताना शिक्षक मदत गटावर काम करू शकतात.", "दोन वाक्यांचा नवा शेवट."],
        peer: ["मदतनीस विद्यार्थ्यांना संकेत-कार्ड", "हुशार विद्यार्थी उत्तर सांगणार नाहीत, पण योग्य प्रश्न विचारून मित्रांना विचार करायला लावतील.", "प्रत्येक मदतनीस कोणाला अजून मदत हवी ते नोंदवतो."],
      }
      : {
        inference: ["प्रमाण खोजकर कारण लिखना", "विद्यार्थी तथ्य बता रहे हैं; अब उन्हें कहानी की पंक्ति को कारण से जोड़ना है.", "हर विद्यार्थी “मुझे ऐसा लगता है क्योंकि...” वाला एक उत्तर लिखता है."],
        vocabulary: ["चित्र-शब्द अर्थ पुल", "मुख्य शब्द साफ नहीं हैं, इसलिए पढ़ना अटकता है; उदाहरण अर्थ को कॉपी करने से बेहतर बनाते हैं.", "हर विद्यार्थी शब्द का सही उपयोग करके एक वाक्य बोलता है."],
        sequence: ["घटना-कार्ड क्रम", "घटनाएं याद हैं लेकिन क्रम स्थिर नहीं; कार्ड पहले-बाद दिखाते हैं.", "समूह सही क्रम लगाता है और कहानी फिर से सुनाता है."],
        independent: ["छोटा विस्तार लेखन", "यह समूह तैयार है; शिक्षक सहायता समूह पर काम करते समय इन्हें स्वतंत्र काम दे सकते हैं.", "दो वाक्यों का नया अंत."],
        peer: ["मददगार विद्यार्थियों को संकेत-कार्ड", "तेज विद्यार्थी उत्तर नहीं बताएंगे, सही प्रश्न पूछकर दोस्तों को सोचने देंगे.", "हर मददगार लिखेगा कि किसे अभी सहायता चाहिए."],
      };
    const key = groupId.includes("vocabulary") ? "vocabulary"
      : groupId.includes("sequence") ? "sequence"
        : groupId.includes("independent") ? "independent"
          : groupId.includes("peer") ? "peer"
            : "inference";
    const [title, why, deliverable] = label[key as keyof typeof label];
    return {
      ...option,
      id: `${option.id}-${medium}`,
      title,
      mode: medium === "mr"
        ? index === 0 ? "AI ने सर्वाधिक योग्य मानलेली कृती" : "पर्यायी कृती"
        : index === 0 ? "AI ने सबसे उपयोगी मानी हुई कार्रवाई" : "वैकल्पिक कार्रवाई",
      summary: option.summary.includes("DIKSHA")
        ? medium === "mr" ? "लघु DIKSHA/MARG ऑडिओ सराव पाठवा आणि उद्या एक प्रश्न तपासा." : "छोटा DIKSHA/MARG ऑडियो अभ्यास भेजें और कल एक प्रश्न जांचें."
        : why,
      why,
      deliverable,
      timeline: option.timeline.map((item, itemIndex) => ({
        ...item,
        title: medium === "mr"
          ? ["सूचना द्या", "सराव करून घ्या", "लहान तपासणी"][Math.min(itemIndex, 2)]
          : ["निर्देश दें", "अभ्यास कराएं", "छोटी जांच"][Math.min(itemIndex, 2)],
        text: medium === "mr"
          ? ["गटाला उद्देश आणि अपेक्षित उत्तर पद्धत सांगा.", "विद्यार्थ्यांकडून बोलून/लिहून सराव करून घ्या.", "दोन विद्यार्थ्यांची उत्तरे ऐकून पुढची गरज नोंदवा."][Math.min(itemIndex, 2)]
          : ["समूह को उद्देश्य और उत्तर देने का तरीका बताएं.", "विद्यार्थियों से बोलकर/लिखकर अभ्यास कराएं.", "दो विद्यार्थियों के उत्तर सुनकर अगली जरूरत नोट करें."][Math.min(itemIndex, 2)],
      })),
    };
  });
}

type MathGroupKey = "misconception" | "catchup" | "bridge" | "independent" | "peer";

function getMathGroupKey(group: DiagnosisGroup | undefined): MathGroupKey {
  const id = group?.id ?? "math-misconception";
  if (id.includes("catchup")) return "catchup";
  if (id.includes("bridge")) return "bridge";
  if (id.includes("independent")) return "independent";
  if (id.includes("peer")) return "peer";
  return "misconception";
}

function getMathActionTimeline(medium: Locale, groupKey: MathGroupKey, minutes: string, kind: MarathiActionOption["kind"]) {
  const t = <T,>(en: T, mr: T, hi: T) => mediumLabel(medium, en, mr, hi);
  if (kind === "resource") {
    return [
      { time: "0–3", title: t("Explain the home task", "घर सराव समजवा", "घर अभ्यास समझाएं"), text: t("Tell learners they will watch one same-whole example and answer one comparison question.", "एक समान पूर्णाचे उदाहरण पाहून एक तुलना प्रश्न सोडवायचा आहे असे सांगा.", "बताएं कि एक समान पूर्ण उदाहरण देखकर एक तुलना प्रश्न हल करना है."), color: "teal" },
      { time: "3–8", title: t("Send the resource", "साधन पाठवा", "संसाधन भेजें"), text: t("Share the DIKSHA visual recap and MARG audio in the student account or parent companion.", "DIKSHA दृश्य उजळणी आणि MARG ऑडिओ विद्यार्थी खाते किंवा पालक साथीमध्ये पाठवा.", "DIKSHA दृश्य दोहराव और MARG ऑडियो विद्यार्थी खाते या अभिभावक साथी में भेजें."), color: "indigo" },
      { time: `8–${minutes}`, title: t("Keep a paper fallback", "कागदी पर्याय ठेवा", "कागजी विकल्प रखें"), text: t("Give one printed comparison question to learners without phone access and check it tomorrow.", "फोन नसलेल्या विद्यार्थ्यांना एक प्रिंट तुलना प्रश्न द्या आणि उद्या तपासा.", "फोन सुविधा न होने वाले विद्यार्थियों को एक मुद्रित तुलना प्रश्न दें और कल जांचें."), color: "amber" },
    ];
  }
  if (kind === "peer") {
    return [
      { time: "0–3", title: t("Brief the helpers", "मदतनीसांना सूचना द्या", "मददगारों को निर्देश दें"), text: t("Give two prompts: ‘Are the wholes the same?’ and ‘What happens when there are more equal parts?’", "दोन संकेत प्रश्न द्या: ‘पूर्ण समान आहेत का?’ आणि ‘समान भाग वाढले तर प्रत्येक भागाचे काय होते?’", "दो संकेत प्रश्न दें: ‘पूर्ण समान हैं?’ और ‘बराबर भाग बढ़ें तो हर भाग का क्या होता है?’"), color: "teal" },
      { time: `3–${Number(minutes) - 3}`, title: t("Guide without giving answers", "उत्तर न सांगता मार्गदर्शन", "उत्तर बताए बिना मार्गदर्शन"), text: t("Helpers ask learners to point, fold or match cards before explaining the comparison.", "तुलना सांगण्याआधी विद्यार्थी दाखवतात, दुमडतात किंवा कार्ड जुळवतात.", "तुलना बताने से पहले विद्यार्थी दिखाते, मोड़ते या कार्ड मिलाते हैं."), color: "indigo" },
      { time: `${Number(minutes) - 3}–${minutes}`, title: t("Teacher listens to two answers", "शिक्षक दोन उत्तरे ऐकतात", "शिक्षक दो उत्तर सुनते हैं"), text: t("Check that the learner mentions the same whole and smaller pieces, not only the numbers.", "विद्यार्थी फक्त आकडे नव्हे तर समान पूर्ण आणि लहान भाग सांगतो का ते तपासा.", "जांचें कि विद्यार्थी केवल अंक नहीं, समान पूर्ण और छोटे भाग बताता है."), color: "amber" },
    ];
  }
  const primary: Record<MathGroupKey, Array<{ time: string; title: string; text: string; color: string }>> = {
    misconception: minutes === "10" ? [
      { time: "0–2", title: t("Show two same-sized wholes", "दोन समान पूर्ण दाखवा", "दो समान पूर्ण दिखाएं"), text: t("Place two same-sized paper rotis side by side. Ask learners to confirm that the wholes are equal.", "दोन सारख्या कागदी पोळ्या बाजूला ठेवा. पूर्ण समान आहेत का ते विद्यार्थ्यांकडून तपासा.", "एक आकार की दो कागजी रोटियां रखें। विद्यार्थियों से पुष्टि कराएं कि पूर्ण समान हैं."), color: "indigo" },
      { time: "2–7", title: t("Fold and hold one piece", "दुमडा आणि एक तुकडा हातात घ्या", "मोड़ें और एक टुकड़ा हाथ में लें"), text: t("Fold one roti into 4 parts and one into 8. Learners hold one piece from each and compare.", "एक पोळी ४ आणि दुसरी ८ भागांत दुमडा. प्रत्येकी एक तुकडा हातात घेऊन तुलना करा.", "एक रोटी ४ और दूसरी ८ भागों में मोड़ें। हर एक का एक टुकड़ा लेकर तुलना करें."), color: "rose" },
      { time: "7–10", title: t("Say the reason", "कारण सांगा", "कारण बताएं"), text: t("Complete: ‘When the same whole has more equal parts, each part becomes…’", "वाक्य पूर्ण करा: ‘समान पूर्णाचे जास्त समान भाग केले तर प्रत्येक भाग…’", "वाक्य पूरा करें: ‘समान पूर्ण के ज्यादा बराबर भाग हों तो हर भाग…’"), color: "amber" },
    ] : minutes === "15" ? [
      { time: "0–3", title: t("Predict before folding", "दुमडण्याआधी अंदाज", "मोड़ने से पहले अनुमान"), text: t("Ask which will be bigger, ¼ or ⅛, and keep both predictions visible.", "¼ की ⅛ यापैकी मोठा कोणता हे विचारा आणि दोन्ही अंदाज दिसू द्या.", "पूछें ¼ या ⅛ में बड़ा कौन है और दोनों अनुमान दिखने दें."), color: "indigo" },
      { time: "3–11", title: t("Fold, compare and sort", "दुमडा, तुलना करा आणि वर्गीकरण", "मोड़ें, तुलना और sort करें"), text: t("Learners fold same-sized circles, then sort fraction cards from larger piece to smaller piece.", "विद्यार्थी सारखी वर्तुळे दुमडून मोठ्या तुकड्यापासून लहान तुकड्यापर्यंत कार्ड लावतात.", "विद्यार्थी समान गोले मोड़कर बड़े टुकड़े से छोटे टुकड़े तक कार्ड लगाते हैं."), color: "rose" },
      { time: "11–15", title: t("Fresh exit comparison", "नवी तुलना", "नई तुलना"), text: t("Compare ⅓ and ⅙ using one drawing and one reason sentence.", "एक चित्र आणि एका कारण वाक्याने ⅓ आणि ⅙ ची तुलना करा.", "एक चित्र और कारण वाक्य से ⅓ और ⅙ की तुलना करें."), color: "amber" },
    ] : [
      { time: "0–7", title: t("Rebuild the same-whole idea", "समान पूर्ण पुन्हा समजवा", "समान पूर्ण फिर समझाएं"), text: t("Use paper rotis and ask learners what must stay the same before fractions can be compared.", "कागदी पोळ्या वापरून तुलना करण्याआधी काय समान हवे ते विचारा.", "कागजी रोटी से पूछें कि तुलना से पहले क्या समान रहना चाहिए."), color: "indigo" },
      { time: "7–17", title: t("Move from folds to symbols", "दुमडीपासून चिन्हांपर्यंत", "मोड़ से चिह्न तक"), text: t("Match each folded piece to ½, ¼ and ⅛. Ask what changes as the denominator grows.", "प्रत्येक दुमडलेला तुकडा ½, ¼ आणि ⅛ शी जोडा. हर वाढल्यावर काय बदलते ते विचारा.", "हर मोड़े टुकड़े को ½, ¼ और ⅛ से जोड़ें। हर बढ़ने पर क्या बदलता है पूछें."), color: "rose" },
      { time: "17–25", title: t("Add a number-line bridge", "संख्या-रेषा पूल जोडा", "संख्या-रेखा पुल जोड़ें"), text: t("Place ½, ¼ and ⅛ between 0 and 1. Connect the paper pieces to their positions.", "० आणि १ मध्ये ½, ¼ आणि ⅛ दाखवा. कागदी तुकडे स्थानाशी जोडा.", "० और १ के बीच ½, ¼ और ⅛ रखें। कागजी टुकड़े स्थान से जोड़ें."), color: "teal" },
      { time: "25–30", title: t("One unseen check", "एक नवी तपासणी", "एक नया जांच प्रश्न"), text: t("Compare ⅕ and ⅒ and explain the same-whole reason independently.", "⅕ आणि ⅒ ची तुलना करून समान पूर्णाचे कारण स्वतंत्रपणे लिहा.", "⅕ और ⅒ की तुलना कर समान पूर्ण कारण खुद लिखें."), color: "amber" },
    ],
    catchup: [
      { time: "0–3", title: t("Start with one whole", "एका पूर्णापासून सुरू करा", "एक पूर्ण से शुरू करें"), text: t("Show one roti or paper circle. Confirm that a fraction is an equal share of one whole.", "एक पोळी किंवा कागदी वर्तुळ दाखवा. अपूर्णांक म्हणजे एका पूर्णाचा समान वाटा हे तपासा.", "एक रोटी या कागजी गोला दिखाएं। भिन्न एक पूर्ण का बराबर हिस्सा है यह समझाएं."), color: "amber" },
      { time: `3–${Number(minutes) - 3}`, title: t("Shade and name each part", "भाग रंगवा आणि नाव सांगा", "भाग रंगें और नाम बताएं"), text: t("Make 2, 4 and 8 equal parts. Shade one part and say ½, ¼ and ⅛ aloud.", "२, ४ आणि ८ समान भाग करा. एक भाग रंगवून ½, ¼ आणि ⅛ मोठ्याने सांगा.", "२, ४ और ८ बराबर भाग करें। एक भाग रंगकर ½, ¼ और ⅛ बोलें."), color: "indigo" },
      { time: `${Number(minutes) - 3}–${minutes}`, title: t("Quick exposure check", "लहान तपासणी", "छोटी जांच"), text: t("Ask one learner to draw ¼ and another to point to the larger piece between ¼ and ⅛.", "एका विद्यार्थ्याला ¼ काढायला आणि दुसऱ्याला ¼ व ⅛ मधील मोठा भाग दाखवायला सांगा.", "एक विद्यार्थी ¼ बनाए और दूसरा ¼ व ⅛ में बड़ा भाग दिखाए."), color: "teal" },
    ],
    bridge: [
      { time: "0–3", title: t("Lay out three card types", "तीन प्रकारची कार्डे ठेवा", "तीन प्रकार कार्ड रखें"), text: t("Use whole-picture cards, shaded-piece cards and symbol cards.", "पूर्ण चित्र, रंगवलेला भाग आणि चिन्ह अशी कार्डे वापरा.", "पूर्ण चित्र, रंगा भाग और चिह्न कार्ड उपयोग करें."), color: "indigo" },
      { time: `3–${Number(minutes) - 3}`, title: t("Match and explain", "जुळवा आणि कारण सांगा", "मिलाएं और कारण बताएं"), text: t("Learners build each picture → shaded part → symbol chain and explain one match.", "विद्यार्थी चित्र → रंगवलेला भाग → चिन्ह साखळी बनवून एक जुळणी समजावतात.", "विद्यार्थी चित्र → रंगा भाग → चिह्न chain बनाकर एक मिलान समझाते हैं."), color: "teal" },
      { time: `${Number(minutes) - 3}–${minutes}`, title: t("Remove the picture", "चित्र बाजूला ठेवा", "चित्र हटाएं"), text: t("Show only ¼ and ⅛. Ask learners to explain the comparison without relying on the picture.", "फक्त ¼ आणि ⅛ दाखवा. चित्राशिवाय तुलना सांगायला सांगा.", "केवल ¼ और ⅛ दिखाएं। चित्र के बिना तुलना समझाने को कहें."), color: "amber" },
    ],
    independent: [
      { time: "0–3", title: t("Give a number-line challenge", "संख्या-रेषा आव्हान द्या", "संख्या-रेखा चुनौती दें"), text: t("Ask learners to place ½, ⅓ and ⅙ between 0 and 1.", "० आणि १ मध्ये ½, ⅓ आणि ⅙ दाखवायला सांगा.", "० और १ के बीच ½, ⅓ और ⅙ रखने को कहें."), color: "teal" },
      { time: `3–${Number(minutes) - 3}`, title: t("Write and justify", "लिहा आणि कारण द्या", "लिखें और कारण दें"), text: t("Create two comparisons and explain one using the same-whole idea.", "दोन तुलना तयार करून एका तुलनेला समान पूर्णाचे कारण द्या.", "दो तुलना बनाकर एक में समान पूर्ण का कारण दें."), color: "indigo" },
      { time: `${Number(minutes) - 3}–${minutes}`, title: t("Share one useful example", "एक उदाहरण शेअर करा", "एक उदाहरण साझा करें"), text: t("Choose one clear example that could become tomorrow's warm-up question.", "उद्याचा warm-up प्रश्न होऊ शकेल असे एक स्पष्ट उदाहरण निवडा.", "कल का warm-up प्रश्न बन सके ऐसा एक साफ उदाहरण चुनें."), color: "amber" },
    ],
    peer: [
      { time: "0–3", title: t("Teach two safe prompts", "दोन सुरक्षित संकेत प्रश्न शिकवा", "दो सुरक्षित संकेत प्रश्न सिखाएं"), text: t("Helpers ask about the same whole and equal parts. They do not announce answers.", "मदतनीस समान पूर्ण आणि समान भागांबद्दल विचारतात. उत्तर सांगत नाहीत.", "मददगार समान पूर्ण और बराबर भाग पूछते हैं। उत्तर नहीं बताते."), color: "teal" },
      { time: `3–${Number(minutes) - 3}`, title: t("Practise helper roles", "मदतनीस भूमिकेचा सराव", "मददगार भूमिका अभ्यास"), text: t("One helper asks, one learner folds or matches cards, then they switch roles.", "एक मदतनीस विचारतो, विद्यार्थी दुमडतो किंवा कार्ड जुळवतो, मग भूमिका बदलतात.", "एक मददगार पूछता है, विद्यार्थी मोड़ता या कार्ड मिलाता है, फिर भूमिका बदलते हैं."), color: "indigo" },
      { time: `${Number(minutes) - 3}–${minutes}`, title: t("Assign bounded groups", "मर्यादित गट द्या", "सीमित समूह दें"), text: t("Give each helper one small group and one prompt card. Teacher checks the final explanation.", "प्रत्येक मदतनीसाला एक छोटा गट आणि संकेत-कार्ड द्या. अंतिम स्पष्टीकरण शिक्षक तपासतात.", "हर मददगार को छोटा समूह और संकेत-कार्ड दें। अंतिम स्पष्टीकरण शिक्षक जांचते हैं."), color: "amber" },
    ],
  };
  return primary[groupKey];
}

function getMathFlexibleTimeline(medium: Locale, minutes: string, kind: MarathiActionOption["kind"], practice: string, check: string) {
  const t = <T,>(en: T, mr: T, hi: T) => mediumLabel(medium, en, mr, hi);
  const duration = Number(minutes);
  if (kind === "resource") {
    return [
      { time: "0–3", title: t("Explain the follow-up", "पुढील सराव समजवा", "आगे का अभ्यास समझाएं"), text: practice, color: "teal" },
      { time: `3–${Math.max(6, duration - 3)}`, title: t("Send resource and fallback", "साधन आणि कागदी पर्याय पाठवा", "संसाधन और कागजी विकल्प भेजें"), text: t("Send the DIKSHA visual, MARG audio and one printed question for learners without phone access.", "DIKSHA दृश्य साधन, MARG ऑडिओ आणि फोन नसलेल्या विद्यार्थ्यांसाठी एक प्रिंट प्रश्न पाठवा.", "DIKSHA दृश्य संसाधन, MARG ऑडियो और फोन न होने वाले विद्यार्थियों के लिए एक प्रिंट प्रश्न भेजें."), color: "indigo" },
      { time: `${Math.max(6, duration - 3)}–${minutes}`, title: t("Keep tomorrow's check ready", "उद्याची तपासणी तयार ठेवा", "कल की जांच तैयार रखें"), text: check, color: "amber" },
    ];
  }
  if (kind === "peer") {
    return [
      { time: "0–3", title: t("Brief helpers", "मदतनीसांना सूचना द्या", "मददगारों को निर्देश दें"), text: t("Give a bounded prompt card: ask, listen, and point to the model. Do not announce the answer.", "मर्यादित संकेत-कार्ड द्या: प्रश्न विचारा, ऐका आणि मॉडेल दाखवा. उत्तर सांगू नका.", "सीमित संकेत-कार्ड दें: पूछें, सुनें और मॉडल दिखाएं। उत्तर न बताएं."), color: "teal" },
      { time: `3–${Math.max(6, duration - 3)}`, title: t("Run guided practice", "मार्गदर्शित सराव घ्या", "मार्गदर्शित अभ्यास कराएं"), text: practice, color: "indigo" },
      { time: `${Math.max(6, duration - 3)}–${minutes}`, title: t("Teacher spot-check", "शिक्षक तपासणी", "शिक्षक जांच"), text: check, color: "amber" },
    ];
  }
  return [
    { time: "0–3", title: t("Set the challenge", "आव्हान समजवा", "चुनौती समझाएं"), text: practice, color: "indigo" },
    { time: `3–${Math.max(6, duration - 3)}`, title: t("Learners try and explain", "विद्यार्थी सोडवतात आणि समजावतात", "विद्यार्थी हल कर समझाते हैं"), text: t("Ask learners to use the model, discuss one choice and record their reasoning.", "विद्यार्थ्यांना मॉडेल वापरून एक निवड चर्चा करायला आणि कारण नोंदवायला सांगा.", "विद्यार्थियों से मॉडल उपयोग कर एक विकल्प पर चर्चा और कारण लिखने को कहें."), color: "teal" },
    { time: `${Math.max(6, duration - 3)}–${minutes}`, title: t("Collect one exit response", "एक अंतिम उत्तर घ्या", "एक अंतिम उत्तर लें"), text: check, color: "amber" },
  ];
}

function getMediumMathActionOptions(group: DiagnosisGroup | undefined, minutes: string, medium: Locale): MarathiActionOption[] {
  const groupKey = getMathGroupKey(group);
  const t = <T,>(en: T, mr: T, hi: T) => mediumLabel(medium, en, mr, hi);
  const timed = <T,>(ten: T, fifteen: T, thirty: T) => minutes === "10" ? ten : minutes === "15" ? fifteen : thirty;
  const primaryMaterials: Record<MathGroupKey, string[]> = {
    misconception: t(["Two same-sized paper circles", "Fraction strips: ½, ¼, ⅛", "Notebook or slate"], ["दोन सारख्या आकाराची कागदी वर्तुळे", "अपूर्णांक पट्ट्या: ½, ¼, ⅛", "वही किंवा पाटी"], ["एक आकार के दो कागजी गोले", "भिन्न पट्टियां: ½, ¼, ⅛", "कॉपी या स्लेट"]),
    catchup: t(["Paper rotis or circles", "Crayons", "½, ¼ and ⅛ name cards"], ["कागदी पोळ्या किंवा वर्तुळे", "रंग", "½, ¼ आणि ⅛ नाव कार्ड"], ["कागजी रोटियां या गोले", "रंग", "½, ¼ और ⅛ नाम कार्ड"]),
    bridge: t(["Picture cards", "Shaded-part cards", "Fraction symbol cards"], ["चित्र कार्ड", "रंगवलेला भाग कार्ड", "अपूर्णांक चिन्ह कार्ड"], ["चित्र कार्ड", "रंगा भाग कार्ड", "भिन्न चिह्न कार्ड"]),
    independent: t(["Number-line strip", "Challenge cards", "Notebook"], ["संख्या-रेषा पट्टी", "आव्हान कार्ड", "वही"], ["संख्या-रेखा पट्टी", "चुनौती कार्ड", "कॉपी"]),
    peer: t(["Helper prompt cards", "Small-group learner list", "Fraction models"], ["मदतनीस संकेत-कार्ड", "लहान गटांची यादी", "अपूर्णांक मॉडेल"], ["मददगार संकेत-कार्ड", "छोटे समूह की सूची", "भिन्न मॉडल"]),
  };
  const primaryCopy: Record<MathGroupKey, Omit<MarathiActionOption, "id" | "timeline">> = {
    misconception: {
      title: timed(t("Hold and compare paper pieces", "कागदी तुकडे हातात घेऊन तुलना", "कागजी टुकड़े हाथ में लेकर तुलना"), t("Investigate with fraction strips", "अपूर्णांक पट्ट्यांनी शोध क्रिया", "भिन्न पट्टियों से खोज गतिविधि"), t("Reteach from folds to number line", "दुमडीपासून संख्या-रेषेपर्यंत पुन्हा शिकवा", "मोड़ से संख्या-रेखा तक फिर पढ़ाएं")),
      mode: t("Teacher-led concept repair", "शिक्षकांसह संकल्पना दुरुस्ती", "शिक्षक के साथ संकल्पना सुधार"),
      summary: timed(t("Compare one piece from two equal paper rotis before looking at ¼ and ⅛.", "¼ आणि ⅛ पाहण्याआधी दोन सारख्या कागदी पोळ्यांतील प्रत्येकी एक तुकडा तुलना करा.", "¼ और ⅛ देखने से पहले समान कागजी रोटियों का एक-एक टुकड़ा तुलना करें."), t("Sort ½, ¼ and ⅛ strips from larger piece to smaller piece, then explain the pattern.", "½, ¼ आणि ⅛ पट्ट्या मोठ्या तुकड्यापासून लहान तुकड्यापर्यंत लावून नियम सांगा.", "½, ¼ और ⅛ पट्टियां बड़े से छोटे टुकड़े तक लगाकर नियम बताएं."), t("Connect physical folds, fraction symbols and positions between 0 and 1.", "प्रत्यक्ष दुमडी, अपूर्णांक चिन्हे आणि ० ते १ मधील स्थाने जोडा.", "प्रत्यक्ष मोड़, भिन्न चिह्न और ० से १ के बीच स्थान जोड़ें.")),
      why: t("These learners are using the denominator as a whole-number size cue. A visible same-whole comparison directly challenges that shortcut.", "हे विद्यार्थी हराला पूर्ण संख्येसारखा आकार संकेत मानतात. समान पूर्णाची दृश्यमान तुलना हा चुकीचा नियम थेट हाताळते.", "ये विद्यार्थी हर को पूर्ण अंक जैसा आकार संकेत मानते हैं। समान पूर्ण की दृश्य तुलना इस गलत नियम को सीधे चुनौती देती है."),
      deliverable: t("Each learner compares one fresh pair and writes: more equal parts → smaller pieces.", "प्रत्येक विद्यार्थी नवी जोडी तुलना करून लिहितो: जास्त समान भाग → लहान तुकडे.", "हर विद्यार्थी नई जोड़ी तुलना कर लिखता है: ज्यादा बराबर भाग → छोटे टुकड़े."),
      kind: minutes === "30" ? "reteach" : "activity",
      materials: primaryMaterials.misconception,
      previewTitle: timed(t("Same-whole paper comparison", "समान पूर्ण कागदी तुलना", "समान पूर्ण कागजी तुलना"), t("Fraction-strip investigation", "अपूर्णांक पट्टी शोध क्रिया", "भिन्न पट्टी खोज गतिविधि"), t("Fold → symbol → number-line clinic", "दुमडी → चिन्ह → संख्या-रेषा सराव", "मोड़ → चिह्न → संख्या-रेखा अभ्यास")),
    },
    catchup: {
      title: timed(t("See, shade and name one share", "एक वाटा पाहा, रंगवा आणि नाव सांगा", "एक हिस्सा देखें, रंगें और नाम बताएं"), t("Build the same-whole idea again", "समान पूर्णाची कल्पना पुन्हा तयार करा", "समान पूर्ण का विचार फिर बनाएं"), t("Concrete-to-symbol catch-up clinic", "प्रत्यक्ष उदाहरणापासून चिन्हापर्यंत उजळणी", "प्रत्यक्ष उदाहरण से चिह्न तक दोहराव")),
      mode: t("Short teacher catch-up", "छोटी शिक्षक उजळणी", "छोटा शिक्षक दोहराव"),
      summary: t("Rebuild one whole, equal parts and one shaded share before asking for comparison.", "तुलनेपूर्वी एक पूर्ण, समान भाग आणि रंगवलेला वाटा पुन्हा समजवा.", "तुलना से पहले एक पूर्ण, बराबर भाग और रंगा हिस्सा फिर समझाएं."),
      why: t("These learners missed the original visual lesson or left too much blank. Give exposure before treating the gap as a misconception.", "हे विद्यार्थी मूळ दृश्य धड्याला गैरहजर होते किंवा जास्त प्रश्न रिकामे आहेत. गैरसमज म्हणण्याआधी दृश्य अनुभव द्या.", "ये विद्यार्थी मूल दृश्य पाठ में अनुपस्थित थे या ज्यादा प्रश्न खाली हैं। गलतफहमी कहने से पहले दृश्य अनुभव दें."),
      deliverable: t("One shaded model and one oral comparison from each learner.", "प्रत्येक विद्यार्थ्याकडून एक रंगवलेले चित्र आणि एक तोंडी तुलना.", "हर विद्यार्थी से एक रंगा मॉडल और एक मौखिक तुलना."),
      kind: "reteach",
      materials: primaryMaterials.catchup,
      previewTitle: t("Same-whole visual catch-up", "समान पूर्ण दृश्य उजळणी", "समान पूर्ण दृश्य दोहराव"),
    },
    bridge: {
      title: timed(t("Match picture, shaded part and symbol", "चित्र, रंगवलेला भाग आणि चिन्ह जुळवा", "चित्र, रंगा भाग और चिह्न मिलाएं"), t("Run a fraction-card matching relay", "अपूर्णांक कार्ड जुळवणी खेळ", "भिन्न कार्ड मिलान खेल"), t("Rotate through three representations", "तीन रूपांमधून सराव फेरी", "तीन रूपों से अभ्यास फेरी")),
      mode: t("Hands-on transfer activity", "प्रत्यक्ष जोडणी क्रिया", "हाथों से जोड़ने की गतिविधि"),
      summary: timed(t("Build two visual-to-symbol chains, then remove the pictures.", "दोन चित्र-ते-चिन्ह साखळ्या तयार करा आणि मग चित्रे बाजूला ठेवा.", "दो चित्र-से-चिह्न श्रृंखलाएं बनाएं, फिर चित्र हटाएं."), t("Match card sets against time and explain why each symbol belongs.", "वेळेत कार्ड संच जुळवा आणि प्रत्येक चिन्ह का जुळते ते सांगा.", "समय में कार्ड संच मिलाएं और हर चिह्न क्यों मिलता है बताएं."), t("Connect picture, strip and number line before comparing symbols alone.", "फक्त चिन्हे तुलना करण्याआधी चित्र, पट्टी आणि संख्या-रेषा जोडा.", "केवल चिह्न तुलना से पहले चित्र, पट्टी और संख्या-रेखा जोड़ें.")),
      why: t("The idea appears in their drawings, but it disappears when only symbols remain. Matching makes the transfer step explicit.", "कल्पना चित्रात दिसते, पण फक्त चिन्हे आल्यावर हरवते. जुळवणी जोडणीचा टप्पा स्पष्ट करते.", "विचार चित्र में दिखता है, पर केवल चिह्न पर गायब होता है। मिलान जोड़ने का चरण साफ करता है."),
      deliverable: t("Each learner explains two correct visual-to-symbol chains without copying.", "प्रत्येक विद्यार्थी न कॉपी करता दोन योग्य चित्र-ते-चिन्ह साखळ्या समजावतो.", "हर विद्यार्थी बिना नकल दो सही चित्र-से-चिह्न श्रृंखलाएं समझाता है."),
      kind: "activity",
      materials: primaryMaterials.bridge,
      previewTitle: t("Visual-to-symbol card table", "चित्र-ते-चिन्ह कार्ड गट", "चित्र-से-चिह्न कार्ड समूह"),
    },
    independent: {
      title: timed(t("Try a number-line challenge", "संख्या-रेषा आव्हान सोडवा", "संख्या-रेखा चुनौती हल करें"), t("Become fraction error detectives", "अपूर्णांक चुका शोधा", "भिन्न गलती खोजें"), t("Create tomorrow's fraction puzzle", "उद्याचे अपूर्णांक कोडे तयार करा", "कल की भिन्न पहेली बनाएं")),
      mode: t("Independent extension", "स्वतंत्र विस्तार", "स्वतंत्र विस्तार"),
      summary: timed(t("Place ½, ⅓ and ⅙ between 0 and 1 and justify one comparison.", "० आणि १ मध्ये ½, ⅓ आणि ⅙ दाखवून एका तुलनेचे कारण सांगा.", "० और १ के बीच ½, ⅓ और ⅙ रखकर एक तुलना का कारण बताएं."), t("Correct three believable mistakes and explain why each shortcut fails.", "तीन शक्य चुका दुरुस्त करून प्रत्येक चुकीचा नियम का चालत नाही ते सांगा.", "तीन संभावित गलतियां सुधारकर हर गलत नियम क्यों नहीं चलता बताएं."), t("Design a visual puzzle, answer key and one hint for tomorrow's warm-up.", "उद्याच्या warm-up साठी दृश्य कोडे, उत्तर आणि एक संकेत तयार करा.", "कल के warm-up के लिए दृश्य पहेली, उत्तर और एक संकेत बनाएं.")),
      why: t("They understand the core comparison. An extension keeps them learning while the teacher works with priority groups.", "मूळ तुलना समजली आहे. शिक्षक प्राधान्य गटासोबत काम करताना विस्तार काम त्यांना पुढे नेते.", "मुख्य तुलना समझ गई है। शिक्षक प्राथमिक समूह के साथ काम करें तब विस्तार इन्हें आगे बढ़ाता है."),
      deliverable: timed(t("One checked number line and one written reason.", "एक तपासलेली संख्या-रेषा आणि एक लिखित कारण.", "एक जांची संख्या-रेखा और एक लिखित कारण."), t("Three corrected examples with reasons.", "कारणांसह तीन दुरुस्त उदाहरणे.", "कारण सहित तीन सुधारे उदाहरण."), t("One learner-made fraction puzzle for the class.", "वर्गासाठी विद्यार्थ्यांनी तयार केलेले एक अपूर्णांक कोडे.", "कक्षा के लिए विद्यार्थी की बनाई एक भिन्न पहेली.")),
      kind: "independent",
      materials: primaryMaterials.independent,
      previewTitle: timed(t("Number-line challenge", "संख्या-रेषा आव्हान", "संख्या-रेखा चुनौती"), t("Fraction error-detective cards", "अपूर्णांक चूक-शोध कार्ड", "भिन्न गलती-खोज कार्ड"), t("Student-made fraction puzzle", "विद्यार्थ्यांचे अपूर्णांक कोडे", "विद्यार्थी की भिन्न पहेली")),
    },
    peer: {
      title: timed(t("Brief helpers with two prompts", "दोन संकेत प्रश्नांसह मदतनीस तयार करा", "दो संकेत प्रश्न से मददगार तैयार करें"), t("Rehearse a helper-led fraction station", "मदतनीस अपूर्णांक केंद्राचा सराव", "मददगार भिन्न केंद्र का अभ्यास"), t("Set up bounded peer-support rotations", "मर्यादित मित्र-मदत फेऱ्या ठरवा", "सीमित सहपाठी सहायता फेरी तय करें")),
      mode: t("Peer-support setup", "मित्र-मदत तयारी", "सहपाठी सहायता तैयारी"),
      summary: t("Teach helpers to ask, listen and point to models without giving the final answer.", "अंतिम उत्तर न सांगता प्रश्न विचारणे, ऐकणे आणि मॉडेल दाखवणे शिकवा.", "अंतिम उत्तर बताए बिना पूछना, सुनना और मॉडल दिखाना सिखाएं."),
      why: t("Strong learners can increase practice time only when the role is bounded and the teacher checks the final explanation.", "मदतनीसांची भूमिका मर्यादित असेल आणि अंतिम स्पष्टीकरण शिक्षक तपासतील तरच सराव वाढतो.", "मददगार की भूमिका सीमित हो और अंतिम स्पष्टीकरण शिक्षक जांचें तभी अभ्यास बढ़ता है."),
      deliverable: t("Each helper receives one prompt card, a small group and a teacher check-in.", "प्रत्येक मदतनीसाला एक संकेत-कार्ड, छोटा गट आणि शिक्षक तपासणी.", "हर मददगार को संकेत-कार्ड, छोटा समूह और शिक्षक जांच."),
      kind: "peer",
      materials: primaryMaterials.peer,
      previewTitle: t("Bounded helper station", "मर्यादित मदतनीस केंद्र", "सीमित मददगार केंद्र"),
    },
  };
  const varietyCopy: Record<MathGroupKey, Omit<MarathiActionOption, "id" | "timeline"> & { practice: string; check: string }> = {
    misconception: {
      title: timed(t("Peer-guided fraction sort", "मित्र-मदतीने अपूर्णांक वर्गीकरण", "सहपाठी सहायता से भिन्न वर्गीकरण"), t("Play the misconception detective game", "गैरसमज शोध खेळ", "गलतफहमी खोज खेल"), t("Run a three-station fraction clinic", "तीन केंद्रांची अपूर्णांक सराव फेरी", "तीन केंद्र का भिन्न अभ्यास")),
      mode: timed(t("Peer-supported quick practice", "मित्र-मदतीने लहान सराव", "सहपाठी सहायता से छोटा अभ्यास"), t("Reasoning game", "कारणमीमांसा खेळ", "तर्क खेल"), t("Teacher + helper rotation", "शिक्षक + मदतनीस फेरी", "शिक्षक + मददगार फेरी")),
      summary: timed(t("Helpers ask learners to order paper pieces from biggest to smallest and explain one choice.", "मदतनीस तुकडे मोठ्यापासून लहानापर्यंत लावायला आणि एक कारण सांगायला लावतात.", "मददगार टुकड़े बड़े से छोटे लगवाकर एक कारण पूछते हैं."), t("Show believable wrong claims such as ‘⅛ is bigger because 8 is bigger’ and let learners disprove them with models.", "‘८ मोठा म्हणून ⅛ मोठा’ अशा शक्य चुकीच्या विधानांना मॉडेलने खोडून काढा.", "‘८ बड़ा इसलिए ⅛ बड़ा’ जैसे गलत दावे मॉडल से गलत साबित कराएं."), t("Rotate through paper folds, symbol cards and a teacher-led number-line table.", "कागदी दुमडी, चिन्ह कार्ड आणि शिक्षकांसह संख्या-रेषा केंद्रातून फेरी घ्या.", "कागज मोड़, चिह्न कार्ड और शिक्षक संख्या-रेखा केंद्र से फेरी कराएं.")),
      why: t("A second pathway helps the teacher demonstrate that MARG does not always recommend reteaching in the same way.", "दुसरा मार्ग दाखवतो की MARG नेहमी एकाच पद्धतीने पुन्हा शिकवायला सांगत नाही.", "दूसरा तरीका दिखाता है कि MARG हमेशा एक ही ढंग से फिर पढ़ाने को नहीं कहता."),
      deliverable: t("A fresh ⅓ versus ⅙ explanation from each learner.", "प्रत्येक विद्यार्थ्याकडून ⅓ आणि ⅙ ची नवी तुलना.", "हर विद्यार्थी से ⅓ और ⅙ की नई तुलना."),
      kind: minutes === "10" ? "peer" : "activity",
      materials: timed(primaryMaterials.peer, t(["Wrong-claim cards", "Fraction strips", "Mini whiteboard"], ["चुकीचे विधान कार्ड", "अपूर्णांक पट्ट्या", "लहान फळा"], ["गलत दावा कार्ड", "भिन्न पट्टियां", "छोटा बोर्ड"]), t(["Paper-fold station", "Symbol-card station", "Number-line floor strip"], ["कागदी दुमडी केंद्र", "चिन्ह कार्ड केंद्र", "जमिनीवरील संख्या-रेषा"], ["कागज मोड़ केंद्र", "चिह्न कार्ड केंद्र", "फर्श संख्या-रेखा"])),
      previewTitle: timed(t("Helper-led fraction sort", "मदतनीस अपूर्णांक वर्गीकरण", "मददगार भिन्न वर्गीकरण"), t("Wrong-claim detective table", "चुकीचे विधान शोध गट", "गलत दावा खोज समूह"), t("Three-station fraction clinic", "तीन केंद्रांची अपूर्णांक फेरी", "तीन केंद्र की भिन्न फेरी")),
      practice: timed(t("Give helpers ½, ¼ and ⅛ pieces to sort before anyone explains.", "कोणीही कारण सांगण्याआधी मदतनीसांना ½, ¼ आणि ⅛ तुकडे वर्गीकरणासाठी द्या.", "किसी के कारण बताने से पहले मददगारों को ½, ¼ और ⅛ टुकड़े लगाने दें."), t("Place three wrong-claim cards beside the fraction strips. Learners must disprove one claim with a model.", "अपूर्णांक पट्ट्यांसोबत तीन चुकीचे विधान कार्ड ठेवा. विद्यार्थ्यांनी एक विधान मॉडेलने खोडून काढावे.", "भिन्न पट्टियों के साथ तीन गलत दावा कार्ड रखें। विद्यार्थी एक दावा मॉडल से गलत साबित करें."), t("Set up folds, symbol cards and number-line stations. Start each group at the representation it finds hardest.", "दुमडी, चिन्ह कार्ड आणि संख्या-रेषा केंद्र तयार करा. प्रत्येक गटाला सर्वात कठीण रूपापासून सुरू करा.", "मोड़, चिह्न कार्ड और संख्या-रेखा केंद्र लगाएं। हर समूह को सबसे कठिन रूप से शुरू कराएं.")),
      check: t("Ask one unseen comparison: Which is larger, ⅓ or ⅙, and why?", "नवी तुलना विचारा: ⅓ आणि ⅙ पैकी मोठा कोणता आणि का?", "नई तुलना पूछें: ⅓ और ⅙ में बड़ा कौन और क्यों?"),
    },
    catchup: {
      title: timed(t("Buddy shade-and-name cards", "मित्रासोबत रंगवा आणि नाव सांगा", "साथी के साथ रंगें और नाम बताएं"), t("Make a paper-roti mini book", "कागदी पोळीचे छोटे पुस्तक", "कागजी रोटी की छोटी किताब"), t("Run a catch-up table while others work", "इतरांचे काम सुरू असताना उजळणी गट", "दूसरों के काम के साथ दोहराव समूह")),
      mode: timed(t("Peer-supported exposure", "मित्र-मदतीने दृश्य अनुभव", "सहपाठी सहायता से दृश्य अनुभव"), t("Hands-on make-and-say activity", "तयार करा आणि सांगा क्रिया", "बनाएं और बताएं गतिविधि"), t("Small-group teacher clinic", "शिक्षकांसह लहान गट उजळणी", "शिक्षक छोटा समूह दोहराव")),
      summary: timed(t("A helper shows one model; learners shade and name the matching share.", "मदतनीस एक मॉडेल दाखवतो; विद्यार्थी जुळणारा वाटा रंगवून नाव सांगतात.", "मददगार एक मॉडल दिखाता है; विद्यार्थी मेल खाता हिस्सा रंगकर नाम बताते हैं."), t("Fold three pages into halves, fourths and eighths and label one shaded share.", "तीन पाने अर्धे, चौथाई आणि आठवे भाग करून एक वाटा रंगवा व नाव लिहा.", "तीन पन्ने आधे, चौथाई और आठवें भाग कर एक हिस्सा रंगकर नाम लिखें."), t("Teacher rebuilds equal parts with four learners while the rest of the class completes a challenge sheet.", "शिक्षक चार विद्यार्थ्यांसोबत समान भाग पुन्हा समजवतात; बाकी वर्ग आव्हान पत्रिका सोडवतो.", "शिक्षक चार विद्यार्थियों को बराबर भाग फिर समझाते हैं; बाकी कक्षा चुनौती पत्रक करती है.")),
      why: t("These learners need exposure first. The alternatives let the teacher choose between quick peer support, a tactile activity and direct catch-up.", "या विद्यार्थ्यांना आधी दृश्य अनुभव हवा. शिक्षक मित्र-मदत, प्रत्यक्ष क्रिया किंवा थेट उजळणी निवडू शकतात.", "इन विद्यार्थियों को पहले दृश्य अनुभव चाहिए। शिक्षक साथी सहायता, प्रत्यक्ष गतिविधि या सीधा दोहराव चुन सकते हैं."),
      deliverable: t("Each learner shades ¼ and orally compares ¼ with ⅛.", "प्रत्येक विद्यार्थी ¼ रंगवून ¼ आणि ⅛ ची तोंडी तुलना करतो.", "हर विद्यार्थी ¼ रंगकर ¼ और ⅛ की मौखिक तुलना करता है."),
      kind: minutes === "10" ? "peer" : "activity",
      materials: timed(primaryMaterials.peer, t(["Three paper circles per learner", "Crayons", "Stapler or thread"], ["प्रत्येक विद्यार्थ्यासाठी तीन कागदी वर्तुळे", "रंग", "स्टेपलर किंवा दोरा"], ["हर विद्यार्थी के लिए तीन कागजी गोले", "रंग", "स्टेपलर या धागा"]), primaryMaterials.catchup),
      previewTitle: timed(t("Buddy shade-and-name table", "मित्रासोबत रंगवा-नाव सांगा गट", "साथी रंगें-नाम बताएं समूह"), t("Paper-roti mini book", "कागदी पोळी छोटे पुस्तक", "कागजी रोटी छोटी किताब"), t("Focused catch-up table", "लक्ष्यित उजळणी गट", "लक्षित दोहराव समूह")),
      practice: timed(t("Pair each learner with a helper. Show one share card; the learner shades and names the same share.", "प्रत्येक विद्यार्थ्याला मदतनीसासोबत जोडा. एक वाटा कार्ड दाखवा; विद्यार्थी तसाच वाटा रंगवून नाव सांगतो.", "हर विद्यार्थी को मददगार के साथ रखें। एक हिस्सा कार्ड दिखाएं; विद्यार्थी वही हिस्सा रंगकर नाम बताए."), t("Give each learner three circles. Fold, shade and label one page each for ½, ¼ and ⅛.", "प्रत्येक विद्यार्थ्याला तीन वर्तुळे द्या. ½, ¼ आणि ⅛ साठी एकेक पान दुमडून, रंगवून नाव लिहा.", "हर विद्यार्थी को तीन गोले दें। ½, ¼ और ⅛ के लिए एक-एक पन्ना मोड़कर, रंगकर नाम लिखें."), t("Seat the four catch-up learners with the teacher. Keep one whole visible while the rest of the class starts its challenge sheet.", "चार उजळणी विद्यार्थ्यांना शिक्षकांसोबत बसवा. बाकी वर्ग आव्हान पत्रिका सुरू करताना एक पूर्ण समोर ठेवा.", "चार दोहराव विद्यार्थियों को शिक्षक के साथ बैठाएं। बाकी कक्षा चुनौती पत्रक शुरू करे तब एक पूर्ण सामने रखें.")),
      check: t("Ask learners to shade ¼ and point to the larger piece between ¼ and ⅛.", "¼ रंगवायला आणि ¼ व ⅛ मधील मोठा भाग दाखवायला सांगा.", "¼ रंगने और ¼ व ⅛ में बड़ा भाग दिखाने को कहें."),
    },
    bridge: {
      title: timed(t("Say-it, show-it symbol flash", "बोला आणि दाखवा चिन्ह सराव", "बोलें और दिखाएं चिह्न अभ्यास"), t("Use a helper-led matching relay", "मदतनीसांसह जुळवणी खेळ", "मददगार के साथ मिलान खेल"), t("Create a representation gallery", "अपूर्णांक रूपांचे प्रदर्शन तयार करा", "भिन्न रूपों की प्रदर्शनी बनाएं")),
      mode: timed(t("Oral symbol practice", "तोंडी चिन्ह सराव", "मौखिक चिह्न अभ्यास"), t("Peer-supported card game", "मित्र-मदतीचा कार्ड खेळ", "सहपाठी सहायता कार्ड खेल"), t("Collaborative extension", "सहकार्याने विस्तार", "सहयोगी विस्तार")),
      summary: timed(t("Flash ¼ or ⅛; learners point to the matching model and say the fraction aloud.", "¼ किंवा ⅛ दाखवा; विद्यार्थी जुळणारे मॉडेल दाखवून अपूर्णांक मोठ्याने म्हणतात.", "¼ या ⅛ दिखाएं; विद्यार्थी मेल मॉडल दिखाकर भिन्न बोलते हैं."), t("Teams race to build picture → shaded part → symbol chains, then justify one chain.", "गट चित्र → रंगवलेला भाग → चिन्ह साखळी तयार करून एक साखळी समजावतात.", "समूह चित्र → रंगा भाग → चिह्न श्रृंखला बनाकर एक श्रृंखला समझाते हैं."), t("Learners make posters connecting one fraction to a picture, strip, symbol and number line.", "विद्यार्थी एका अपूर्णांकाचे चित्र, पट्टी, चिन्ह आणि संख्या-रेषा जोडणारे पोस्टर तयार करतात.", "विद्यार्थी एक भिन्न का चित्र, पट्टी, चिह्न और संख्या-रेखा जोड़कर पोस्टर बनाते हैं.")),
      why: t("This group needs repeated translation between representations, not another explanation of equal parts.", "या गटाला समान भागांचे पुन्हा स्पष्टीकरण नव्हे तर रूपांमधील वारंवार जोडणी हवी.", "इस समूह को बराबर भाग का फिर स्पष्टीकरण नहीं, रूपों के बीच बार-बार जोड़ चाहिए."),
      deliverable: t("Two correct symbol matches and one explanation without a picture.", "दोन योग्य चिन्ह जुळण्या आणि चित्राशिवाय एक स्पष्टीकरण.", "दो सही चिह्न मिलान और चित्र बिना एक स्पष्टीकरण."),
      kind: minutes === "10" ? "activity" : minutes === "15" ? "peer" : "activity",
      materials: timed(t(["Fraction flash cards", "Matching paper models"], ["अपूर्णांक झटपट कार्ड", "जुळणारे कागदी मॉडेल"], ["भिन्न फ्लैश कार्ड", "मेल खाते कागजी मॉडल"]), t(["Picture cards", "Shaded-part cards", "Symbol cards", "Timer"], ["चित्र कार्ड", "रंगवलेला भाग कार्ड", "चिन्ह कार्ड", "टायमर"], ["चित्र कार्ड", "रंगे भाग के कार्ड", "चिह्न कार्ड", "टाइमर"]), t(["Chart paper", "Fraction strips", "Number-line strip", "Markers"], ["चार्ट कागद", "अपूर्णांक पट्ट्या", "संख्या-रेषा", "स्केच पेन"], ["चार्ट कागज", "भिन्न पट्टियां", "संख्या-रेखा", "स्केच पेन"])),
      previewTitle: timed(t("Symbol flash practice", "चिन्ह झटपट सराव", "चिह्न त्वरित अभ्यास"), t("Fraction-card relay", "अपूर्णांक कार्ड खेळ", "भिन्न कार्ड खेल"), t("Representation gallery", "अपूर्णांक रूप प्रदर्शन", "भिन्न रूप प्रदर्शनी")),
      practice: timed(t("Flash one symbol at a time. Learners say it aloud and hold up the matching shaded model.", "एकावेळी एक चिन्ह दाखवा. विद्यार्थी मोठ्याने नाव सांगून जुळणारे रंगवलेले मॉडेल उचलतात.", "एक बार में एक चिह्न दिखाएं। विद्यार्थी जोर से नाम बोलकर मेल रंगा मॉडल उठाएं."), t("Give each team mixed picture, shaded-part and symbol cards. Build one correct chain before starting the timed relay.", "प्रत्येक गटाला मिसळलेली चित्र, रंगवलेला भाग आणि चिन्ह कार्ड द्या. वेळेचा खेळ सुरू करण्याआधी एक योग्य साखळी तयार करा.", "हर समूह को मिले-जुले चित्र, रंगा भाग और चिह्न कार्ड दें। समय वाला खेल शुरू करने से पहले एक सही श्रृंखला बनाएं."), t("Assign each pair one fraction and chart paper. Their poster must show picture, strip, symbol and number-line position.", "प्रत्येक जोडीला एक अपूर्णांक आणि चार्ट द्या. पोस्टरमध्ये चित्र, पट्टी, चिन्ह आणि संख्या-रेषेवरील स्थान हवे.", "हर जोड़ी को एक भिन्न और चार्ट दें। पोस्टर में चित्र, पट्टी, चिह्न और संख्या-रेखा स्थान होना चाहिए.")),
      check: t("Remove the model and ask learners to explain why ¼ is larger than ⅛.", "मॉडेल बाजूला ठेवून ¼ हा ⅛ पेक्षा मोठा का ते विचारा.", "मॉडल हटाकर पूछें ¼, ⅛ से बड़ा क्यों है."),
    },
    independent: {
      title: timed(t("Create one challenge for a partner", "मित्रासाठी एक आव्हान तयार करा", "साथी के लिए एक चुनौती बनाएं"), t("Prepare helpers with question prompts", "संकेत प्रश्नांसह मदतनीस तयार करा", "संकेत प्रश्न से मददगार तैयार करें"), t("Design a fraction board game", "अपूर्णांक फळा खेळ तयार करा", "भिन्न बोर्ड गेम बनाएं")),
      mode: timed(t("Independent creation", "स्वतंत्र निर्मिती", "स्वतंत्र निर्माण"), t("Peer-helper preparation", "मित्र-मदत तयारी", "सहपाठी मदद तैयारी"), t("Collaborative extension project", "सहकार्याने विस्तार प्रकल्प", "सहयोगी विस्तार प्रकल्प")),
      summary: timed(t("Learners draw two same-sized wholes and write one comparison for a partner.", "विद्यार्थी दोन समान पूर्ण काढून मित्रासाठी एक तुलना लिहितात.", "विद्यार्थी दो समान पूर्ण बनाकर साथी के लिए तुलना लिखते हैं."), t("Practise asking ‘Are the wholes equal?’ and ‘How do the pieces change?’ without giving answers.", "उत्तर न सांगता ‘पूर्ण समान आहेत का?’ आणि ‘तुकडे कसे बदलतात?’ विचारण्याचा सराव.", "उत्तर बताए बिना ‘पूर्ण समान हैं?’ और ‘टुकड़े कैसे बदलते हैं?’ पूछने का अभ्यास."), t("Create a path game where correct comparisons move a token forward and wrong shortcuts must be explained.", "योग्य तुलना पुढे नेते आणि चुकीचा नियम समजावावा लागतो असा फळा खेळ तयार करा.", "सही तुलना आगे बढ़ाती और गलत नियम समझाना पड़ता ऐसा बोर्ड गेम बनाएं.")),
      why: t("This group can contribute useful practice while the teacher focuses on learners who need direct help.", "शिक्षक थेट मदतीच्या गटावर लक्ष देताना हा गट उपयोगी सराव तयार करू शकतो.", "शिक्षक सीधे सहायता वाले समूह पर ध्यान दें तब यह समूह उपयोगी अभ्यास बना सकता है."),
      deliverable: timed(t("One checked partner challenge.", "एक तपासलेले मित्र-आव्हान.", "एक जांची साथी-चुनौती."), t("A ready helper prompt card.", "तयार मदतनीस संकेत-कार्ड.", "तैयार मददगार संकेत-कार्ड."), t("One playable fraction board game.", "खेळता येईल असा एक अपूर्णांक फळा खेळ.", "खेलने योग्य एक भिन्न बोर्ड गेम.")),
      kind: minutes === "15" ? "peer" : "independent",
      materials: timed(t(["Notebook", "Crayons", "Partner-check card"], ["वही", "रंग", "मित्र तपासणी कार्ड"], ["कॉपी", "रंग", "साथी जांच कार्ड"]), primaryMaterials.peer, t(["Chart paper", "Markers", "Fraction challenge cards", "Bottle-cap tokens"], ["चार्ट कागद", "स्केच पेन", "अपूर्णांक आव्हान कार्ड", "बाटलीच्या झाकणांच्या सोंगट्या"], ["चार्ट कागज", "स्केच पेन", "भिन्न चुनौती कार्ड", "ढक्कन की गोटियां"])),
      previewTitle: timed(t("Partner challenge builder", "मित्र-आव्हान निर्मिती", "साथी-चुनौती निर्माण"), t("Helper prompt rehearsal", "मदतनीस संकेत सराव", "मददगार संकेत अभ्यास"), t("Fraction board-game studio", "अपूर्णांक फळा खेळ निर्मिती", "भिन्न बोर्ड गेम निर्माण")),
      practice: timed(t("Ask each learner to draw two equal wholes and write a comparison that a partner can solve.", "प्रत्येक विद्यार्थ्याला दोन समान पूर्ण काढून मित्रासाठी एक तुलना लिहायला सांगा.", "हर विद्यार्थी दो समान पूर्ण बनाकर साथी के लिए एक तुलना लिखे."), t("Give helpers two prompts and role-play one learner error before assigning a support group.", "मदतनीसांना दोन संकेत प्रश्न द्या आणि मदत गट देण्याआधी एका चुकीचे भूमिकानाट्य करा.", "मददगारों को दो संकेत प्रश्न दें और सहायता समूह देने से पहले एक गलती का भूमिका अभ्यास करें."), t("Give teams chart paper, tokens and challenge cards. First agree on one rule for moving forward and one rule for explaining a mistake.", "गटांना चार्ट, सोंगट्या आणि आव्हान कार्ड द्या. पुढे जाण्याचा आणि चूक समजावण्याचा एकेक नियम ठरवा.", "समूहों को चार्ट, गोटियां और चुनौती कार्ड दें। आगे बढ़ने और गलती समझाने का एक-एक नियम तय करें.")),
      check: t("Review one learner-created comparison before using it with classmates.", "वर्गात वापरण्याआधी विद्यार्थ्यांची एक तुलना तपासा.", "कक्षा में उपयोग से पहले विद्यार्थी की एक तुलना जांचें."),
    },
    peer: {
      title: timed(t("Role-play safe helper prompts", "सुरक्षित संकेत प्रश्नांचा भूमिकानाट्य सराव", "सुरक्षित संकेत प्रश्न का भूमिका अभ्यास"), t("Rehearse one helper station", "एक मदतनीस केंद्राचा सराव", "एक मददगार केंद्र अभ्यास"), t("Map helpers to three stations", "मदतनीस तीन केंद्रांना जोडा", "मददगार तीन केंद्र से जोड़ें")),
      mode: t("Peer-support preparation", "मित्र-मदत तयारी", "सहपाठी सहायता तैयारी"),
      summary: timed(t("Pairs practise asking without telling the answer.", "जोड्या उत्तर न सांगता प्रश्न विचारण्याचा सराव करतात.", "जोड़ियां उत्तर बताए बिना पूछने का अभ्यास करती हैं."), t("Helpers practise a card-matching station before supporting classmates.", "मित्रांना मदत करण्याआधी मदतनीस कार्ड जुळवणी केंद्राचा सराव करतात.", "साथियों की मदद से पहले मददगार कार्ड मिलान केंद्र अभ्यास करते हैं."), t("Assign one bounded task, learner list and teacher check-in to each helper.", "प्रत्येक मदतनीसाला मर्यादित काम, विद्यार्थी यादी आणि शिक्षक तपासणी द्या.", "हर मददगार को सीमित काम, विद्यार्थी सूची और शिक्षक जांच दें.")),
      why: t("Peer support should multiply practice opportunities without transferring teaching responsibility to children.", "मित्र-मदतीने मुलांवर शिकवण्याची जबाबदारी न टाकता सरावाच्या संधी वाढल्या पाहिजेत.", "सहपाठी सहायता से बच्चों पर शिक्षण जिम्मेदारी डाले बिना अभ्यास के अवसर बढ़ने चाहिए."),
      deliverable: t("One tested prompt card and one bounded assignment per helper.", "प्रत्येक मदतनीसासाठी तपासलेले संकेत-कार्ड आणि मर्यादित काम.", "हर मददगार के लिए जांचा संकेत-कार्ड और सीमित काम."),
      kind: "peer",
      materials: primaryMaterials.peer,
      previewTitle: t("Helper rehearsal circle", "मदतनीस सराव वर्तुळ", "मददगार अभ्यास circle"),
      practice: timed(t("Pair helpers. One gives a wrong answer while the other asks a safe prompt without correcting immediately.", "मदतनीसांच्या जोड्या करा. एक चुकीचे उत्तर देतो; दुसरा लगेच दुरुस्ती न सांगता सुरक्षित संकेत प्रश्न विचारतो.", "मददगारों की जोड़ी करें। एक गलत उत्तर दे; दूसरा तुरंत सुधार बताए बिना सुरक्षित संकेत प्रश्न पूछे."), t("Run one rehearsal station with symbol cards. Helpers practise asking, listening and noting who still hesitates.", "चिन्ह कार्डांसह एक सराव केंद्र घ्या. मदतनीस प्रश्न, ऐकणे आणि अजून कोण अडखळतो ते नोंदवण्याचा सराव करतात.", "चिह्न कार्ड से एक अभ्यास केंद्र चलाएं। मददगार पूछना, सुनना और कौन हिचकता है लिखना अभ्यास करें."), t("Map each helper to one station, learner list and prompt card. Teacher keeps the final explanation check.", "प्रत्येक मदतनीसाला एक केंद्र, विद्यार्थी यादी आणि संकेत-कार्ड जोडा. अंतिम स्पष्टीकरण तपासणी शिक्षकांकडे ठेवा.", "हर मददगार को केंद्र, विद्यार्थी सूची और संकेत-कार्ड दें। अंतिम स्पष्टीकरण जांच शिक्षक रखें.")),
      check: t("Teacher listens for one safe prompt and confirms the group mapping.", "शिक्षक एक सुरक्षित संकेत प्रश्न ऐकून गट मॅपिंग तपासतात.", "शिक्षक एक सुरक्षित संकेत प्रश्न सुनकर समूह मैपिंग जांचते हैं."),
    },
  };
  const resourceFocus: Record<MathGroupKey, { title: string; summary: string; practice: string; check: string }> = {
    misconception: { title: t("Send a DIKSHA same-whole visual recap", "DIKSHA समान पूर्ण दृश्य उजळणी पाठवा", "DIKSHA समान पूर्ण दृश्य दोहराव भेजें"), summary: t("Learners replay one ¼ versus ⅛ example with audio and answer a fresh comparison.", "विद्यार्थी ऑडिओसह ¼ आणि ⅛ चे उदाहरण पुन्हा पाहून नवी तुलना सोडवतात.", "विद्यार्थी ऑडियो के साथ ¼ और ⅛ उदाहरण दोबारा देखकर नई तुलना हल करते हैं."), practice: t("Tell learners to pause after each fold and say which paper piece is larger.", "प्रत्येक दुमडीनंतर थांबून कोणता तुकडा मोठा ते सांगायला सांगा.", "हर मोड़ के बाद रुककर कौन सा टुकड़ा बड़ा बताने को कहें."), check: t("Tomorrow ask: Which is larger, ⅕ or ⅒, and why?", "उद्या विचारा: ⅕ आणि ⅒ पैकी मोठा कोणता आणि का?", "कल पूछें: ⅕ और ⅒ में बड़ा कौन और क्यों?") },
    catchup: { title: t("Send a one-whole visual starter", "एका पूर्णाची दृश्य उजळणी पाठवा", "एक पूर्ण का दृश्य दोहराव भेजें"), summary: t("A short visual and audio lesson rebuilds equal shares for learners who missed the demonstration.", "प्रात्यक्षिक चुकलेल्या विद्यार्थ्यांसाठी छोटा दृश्य आणि ऑडिओ धडा समान वाटे पुन्हा समजावतो.", "प्रदर्शन छूटे विद्यार्थियों के लिए छोटा दृश्य और ऑडियो पाठ बराबर हिस्से फिर समझाता है."), practice: t("Ask learners to shade one out of four equal parts on the paper fallback.", "कागदी पर्यायावर चार समान भागांतील एक भाग रंगवायला सांगा.", "कागजी विकल्प पर चार बराबर भागों में एक रंगने को कहें."), check: t("Tomorrow ask learners to draw ¼ and name it aloud.", "उद्या ¼ काढून मोठ्याने नाव सांगायला सांगा.", "कल ¼ बनाकर जोर से नाम बताने को कहें.") },
    bridge: { title: t("Send a picture-to-symbol audio recap", "चित्र-ते-चिन्ह ऑडिओ उजळणी पाठवा", "चित्र-से-चिह्न ऑडियो दोहराव भेजें"), summary: t("Learners see a shaded model, hear its name and choose the matching symbol.", "विद्यार्थी रंगवलेले चित्र पाहून नाव ऐकतात आणि जुळणारे चिन्ह निवडतात.", "विद्यार्थी रंगा चित्र देखकर नाम सुनते और मेल चिह्न चुनते हैं."), practice: t("Ask learners to say each symbol aloud before choosing the matching model.", "जुळणारे मॉडेल निवडण्याआधी प्रत्येक चिन्ह मोठ्याने म्हणायला सांगा.", "मेल मॉडल चुनने से पहले हर चिह्न जोर से बोलने को कहें."), check: t("Tomorrow show ⅓ without a picture and ask for a quick model.", "उद्या चित्राशिवाय ⅓ दाखवून झटपट मॉडेल काढायला सांगा.", "कल चित्र बिना ⅓ दिखाकर तुरंत मॉडल बनवाएं.") },
    independent: { title: t("Send an optional DIKSHA fraction challenge", "ऐच्छिक DIKSHA अपूर्णांक आव्हान पाठवा", "वैकल्पिक DIKSHA भिन्न चुनौती भेजें"), summary: t("Confident learners try a number-line puzzle and bring one question for classmates.", "आत्मविश्वासू विद्यार्थी संख्या-रेषेचे कोडे सोडवून मित्रांसाठी एक प्रश्न आणतात.", "आत्मविश्वासी विद्यार्थी संख्या-रेखा पहेली हल कर साथियों के लिए एक प्रश्न लाते हैं."), practice: t("Tell learners this is an extension, not extra punishment or mandatory homework.", "हा विस्तार सराव आहे; शिक्षा किंवा सक्तीचे गृहपाठ नाही हे सांगा.", "बताएं यह विस्तार अभ्यास है; दंड या अनिवार्य गृहकार्य नहीं."), check: t("Invite one learner-made question into tomorrow's warm-up.", "उद्याच्या warm-up मध्ये विद्यार्थ्यांचा एक प्रश्न घ्या.", "कल के warm-up में विद्यार्थी का एक प्रश्न लें.") },
    peer: { title: t("Send helper prompt cards to student accounts", "मदतनीस संकेत-कार्ड विद्यार्थी खात्यात पाठवा", "मददगार संकेत-कार्ड विद्यार्थी खाते में भेजें"), summary: t("Helpers review two safe prompts before running a bounded station.", "मर्यादित केंद्र घेण्याआधी मदतनीस दोन सुरक्षित संकेत प्रश्न पाहतात.", "सीमित केंद्र चलाने से पहले मददगार दो सुरक्षित संकेत प्रश्न देखते हैं."), practice: t("Ask helpers to practise the prompts with a family member or class partner.", "मदतनीसांना कुटुंबातील व्यक्ती किंवा मित्रासोबत संकेत प्रश्नांचा सराव सांगावा.", "मददगारों को परिवार सदस्य या साथी के साथ संकेत प्रश्न अभ्यास कहें."), check: t("Before the station, hear each helper ask one prompt without revealing the answer.", "केंद्राआधी प्रत्येक मदतनीस उत्तर न सांगता एक संकेत प्रश्न विचारतो का ते ऐका.", "केंद्र से पहले हर मददगार उत्तर बताए बिना एक संकेत प्रश्न पूछे.") },
  };
  const primary = primaryCopy[groupKey];
  const variety = varietyCopy[groupKey];
  const resource = resourceFocus[groupKey];
  return [
    { id: `math-${groupKey}-${minutes}-primary-${medium}`, ...primary, timeline: getMathActionTimeline(medium, groupKey, minutes, primary.kind) },
    { id: `math-${groupKey}-${minutes}-variety-${medium}`, ...variety, timeline: getMathFlexibleTimeline(medium, minutes, variety.kind, variety.practice, variety.check) },
    {
      id: `math-${groupKey}-${minutes}-resource-${medium}`,
      title: resource.title,
      mode: t("Home/self-study support", "घर / स्वतंत्र सराव", "घर / स्वयं अभ्यास"),
      summary: resource.summary,
      why: t("Choose this when class time is tight, a learner needs repetition, or access varies. MARG includes audio and a one-question paper fallback.", "वर्ग वेळ कमी असेल, पुनरावृत्ती हवी असेल किंवा सुविधा वेगवेगळी असेल तर निवडा. MARG ऑडिओ आणि एक प्रश्नाचा कागदी पर्याय देतो.", "कक्षा समय कम हो, दोहराव चाहिए या सुविधा अलग हों तो चुनें। MARG ऑडियो और एक-प्रश्न कागजी विकल्प देता है."),
      deliverable: t("DIKSHA visual recap + MARG audio + one-question paper fallback.", "DIKSHA दृश्य उजळणी + MARG ऑडिओ + एक प्रश्नाचा कागदी पर्याय.", "DIKSHA दृश्य दोहराव + MARG ऑडियो + एक-प्रश्न कागजी विकल्प."),
      kind: "resource",
      materials: t(["DIKSHA visual resource", "MARG audio explanation", "One-question paper fallback"], ["DIKSHA दृश्य साधन", "MARG ऑडिओ स्पष्टीकरण", "एक प्रश्नाचा कागदी पर्याय"], ["DIKSHA दृश्य संसाधन", "MARG ऑडियो स्पष्टीकरण", "एक-प्रश्न कागजी विकल्प"]),
      previewTitle: resource.title,
      resourceDescription: resource.summary,
      timeline: getMathFlexibleTimeline(medium, minutes, "resource", resource.practice, resource.check),
    },
  ];
}

function getMediumRecheckPlans(medium: Locale): RecheckGroupPlan[] {
  if (medium === "mr") {
    return [
      { groupId: "mr-inference", question: "अनयाने शाळेपूर्वी रोपाला पाणी घातले. हे महत्त्वाचे का होते हे गोष्टीतील कोणती ओळ सांगते?", format: "पुरावा अधोरेखित + एक कारण वाक्य", checkFor: "फक्त तथ्य नाही, तर गोष्टीतील संकेत कारणाशी जोडतो का." },
      { groupId: "mr-vocabulary", question: "‘जोपासना’ वापरून एक वाक्य लिहा. मग ‘सावली’चा अर्थ तुमच्या शब्दांत सांगा.", format: "शब्द वाक्य + तोंडी अर्थ", checkFor: "पाठ्यपुस्तकातील वाक्य कॉपी न करता शब्द वापरतो का." },
      { groupId: "mr-sequence", question: "क्रम लावा: सावली मिळाली, रोप लावले, पाणी घातले, रोप वाढताना पाहिले.", format: "घटना क्रम + एकदा पुन्हा सांगणे", checkFor: "रोपाची काळजी घेण्याच्या पायऱ्या योग्य क्रमात ठेवतो का." },
      { groupId: "mr-independent", question: "दोन नवीन ओळी लिहा: अनयाने उद्या काय करावे आणि का?", format: "छोटे विस्तार लेखन", checkFor: "स्पष्ट कारणासह उतारा पुढे नेतो का." },
    ];
  }
  if (medium === "hi") {
    return [
      { groupId: "mr-inference", question: "अनयाने शाळेपूर्वी रोपाला पाणी घातले. हे महत्त्वाचे का होते हे गोष्टीतील कोणती ओळ सांगते?", format: "पुरावा अधोरेखित करा + कारणाचे एक वाक्य लिहा", checkFor: "केवल तथ्य नहीं, कहानी का संकेत कारण से जोड़ता है या नहीं." },
      { groupId: "mr-vocabulary", question: "‘जोपासना’ वापरून एक वाक्य लिहा. मग ‘सावली’चा अर्थ तुमच्या शब्दांत सांगा.", format: "शब्द वापरून वाक्य + तोंडी अर्थ", checkFor: "पाठ्यपुस्तक वाक्य कॉपी किए बिना शब्द उपयोग करता है या नहीं." },
      { groupId: "mr-sequence", question: "क्रम लावा: सावली मिळाली, रोप लावले, पाणी घातले, रोप वाढताना पाहिले.", format: "घटनांना क्रमांक द्या + एकदा पुन्हा सांगा", checkFor: "पौधे की देखभाल की पायरियां सही क्रम में रखता है या नहीं." },
      { groupId: "mr-independent", question: "दोन नवीन ओळी लिहा: अनयाने उद्या काय करावे आणि का?", format: "छोटे विस्तार लेखन", checkFor: "स्पष्ट कारण के साथ पाठ आगे बढ़ाता है या नहीं." },
    ];
  }
  return marathiRecheckPlans;
}

function getMediumRecheckResults(medium: Locale) {
  if (medium === "mr") {
    return [
      { groupId: "mr-inference", improved: 8, stillNeed: 3, insight: "बहुतेक विद्यार्थी उत्तराआधी पुरावा दाखवत आहेत. तीन विद्यार्थी अजूनही ओळ न शोधता आठवणीवरून कारण देतात." },
      { groupId: "mr-vocabulary", improved: 5, stillNeed: 2, insight: "चित्र-शब्द सरावामुळे ‘सावली’ सुधारली. दोन विद्यार्थी अजून ‘जोपासना’ कॉपी करतात, म्हणून स्थानिक उदाहरणे पुन्हा वापरा." },
      { groupId: "mr-sequence", improved: 7, stillNeed: 2, insight: "घटना-कार्डमुळे क्रम सुधारला. दोन विद्यार्थी पाणी आणि सावली उलट करतात, अजून एक तोंडी retell घ्या." },
      { groupId: "mr-independent", improved: 10, stillNeed: 1, insight: "विस्तार लेखन मजबूत झाले. एका विद्यार्थ्याला ‘कारण’ वापरून वाक्ये जोडायला मदत हवी." },
    ];
  }
  if (medium === "hi") {
    return [
      { groupId: "mr-inference", improved: 8, stillNeed: 3, insight: "अधिकांश विद्यार्थी उत्तर से पहले प्रमाण दिखा रहे हैं। तीन विद्यार्थी अभी भी पंक्ति खोजे बिना याद से कारण देते हैं." },
      { groupId: "mr-vocabulary", improved: 5, stillNeed: 2, insight: "चित्र-शब्द अभ्यास से मराठी शब्द ‘सावली’ सुधरा। दो विद्यार्थी अभी ‘जोपासना’ शब्द कॉपी करते हैं, इसलिए स्थानीय उदाहरण दोहराएं." },
      { groupId: "mr-sequence", improved: 7, stillNeed: 2, insight: "घटना कार्ड से क्रम सुधरा। दो विद्यार्थी पानी और ‘सावली’ का क्रम उलटते हैं, एक और मौखिक retell लें." },
      { groupId: "mr-independent", improved: 10, stillNeed: 1, insight: "विस्तार लेखन मजबूत हुआ। एक विद्यार्थी को ‘क्योंकि’ से वाक्य जोड़ने में सहायता चाहिए." },
    ];
  }
  return marathiRecheckResults;
}

function getMediumMathRecheckPlans(medium: Locale): RecheckGroupPlan[] {
  if (medium === "mr") {
    return [
      { groupId: "math-misconception", question: "समान आकाराच्या दोन पोळ्यांपैकी एकीचे ५ आणि दुसरीचे १० समान भाग केले. मोठा तुकडा कोणता: ⅕ की ⅒? चित्र किंवा एका वाक्याने कारण लिहा.", format: "नवी तुलना + कारण", checkFor: "मोठ्या हराकडे पाहून उत्तर न देता समान पूर्ण आणि तुकड्याचा आकार जोडतो का." },
      { groupId: "math-catchup", question: "एक वर्तुळ ४ समान भागांत विभागा. एक भाग रंगवा आणि त्याचा अपूर्णांक लिहा. नंतर ¼ आणि ⅛ मधील मोठा भाग दाखवा.", format: "चित्र + चिन्ह + तोंडी तुलना", checkFor: "समान भाग आणि एकक अपूर्णांकाची मूलभूत समज तयार झाली का." },
      { groupId: "math-bridge", question: "चित्र न काढता ⅓ आणि ⅙ मधील मोठा अपूर्णांक वर्तुळ करा. मग एका छोट्या चित्राने उत्तर तपासा.", format: "आधी चिन्ह → मग चित्र तपासणी", checkFor: "चित्राशिवाय चिन्ह तुलना करून चित्राने पडताळतो का." },
      { groupId: "math-independent", question: "० ते १ संख्या-रेषेवर ½, ¼ आणि ⅛ दाखवा. सर्वात लहान अपूर्णांक कोणता आणि का?", format: "संख्या-रेषा विस्तार", checkFor: "समान पूर्णाची कल्पना संख्या-रेषेवर वापरतो का." },
    ];
  }
  if (medium === "hi") {
    return [
      { groupId: "math-misconception", question: "एक आकार की दो रोटियों में एक के ५ और दूसरी के १० बराबर भाग किए। बड़ा टुकड़ा कौन सा है: ⅕ या ⅒? चित्र या एक वाक्य से कारण लिखो.", format: "नई तुलना + कारण", checkFor: "बड़ा हर देखकर उत्तर न देकर समान पूर्ण और टुकड़े का आकार जोड़ता है या नहीं." },
      { groupId: "math-catchup", question: "एक गोले के ४ बराबर भाग करो। एक भाग रंगो और भिन्न लिखो। फिर ¼ और ⅛ में बड़ा भाग दिखाओ.", format: "चित्र + चिह्न + मौखिक तुलना", checkFor: "बराबर भाग और इकाई भिन्न की मूल समझ बनी या नहीं." },
      { groupId: "math-bridge", question: "चित्र बनाए बिना ⅓ और ⅙ में बड़े भिन्न को घेरो। फिर छोटे चित्र से उत्तर जांचो.", format: "पहले चिह्न → फिर चित्र जांच", checkFor: "चित्र के बिना चिह्न तुलना कर चित्र से पुष्टि करता है या नहीं." },
      { groupId: "math-independent", question: "० से १ संख्या-रेखा पर ½, ¼ और ⅛ दिखाओ। सबसे छोटा भिन्न कौन सा है और क्यों?", format: "संख्या-रेखा विस्तार", checkFor: "समान पूर्ण विचार को संख्या-रेखा पर उपयोग करता है या नहीं." },
    ];
  }
  return [
    { groupId: "math-misconception", question: "Two equal-sized rotis are shared: one into 5 equal parts and one into 10 equal parts. Which piece is larger, ⅕ or ⅒? Draw or write one reason.", format: "Fresh comparison + reason", checkFor: "Uses the same whole and piece size instead of choosing the larger denominator." },
    { groupId: "math-catchup", question: "Divide one circle into 4 equal parts. Shade one part and write the fraction. Then point to the larger piece between ¼ and ⅛.", format: "Drawing + symbol + oral comparison", checkFor: "Has built the basic equal-parts and unit-fraction idea." },
    { groupId: "math-bridge", question: "Without drawing first, circle the larger fraction: ⅓ or ⅙. Then draw a quick model to check your answer.", format: "Symbol first → visual check", checkFor: "Can compare symbols before confirming with a visual model." },
    { groupId: "math-independent", question: "Place ½, ¼ and ⅛ on a 0-to-1 number line. Which is the smallest fraction, and why?", format: "Number-line extension", checkFor: "Transfers the same-whole idea to a number line." },
  ];
}

function getMediumMathRecheckResults(medium: Locale) {
  if (medium === "mr") {
    return [
      { groupId: "math-misconception", improved: 6, stillNeed: 2, insight: "६ विद्यार्थ्यांनी आता समान पूर्ण आणि लहान तुकडा हे कारण जोडले. Rohan आणि Irfan अजूनही चिन्हे पाहिल्यावर मोठा आकडा निवडतात; त्यांच्यासाठी संख्या-रेषा पूल पुन्हा वापरा." },
      { groupId: "math-catchup", improved: 3, stillNeed: 1, insight: "दृश्य catch-up मुळे तीन विद्यार्थ्यांनी ¼ बरोबर दाखवला. Nikita ला समान भाग आखताना अजून शिक्षक मदत हवी." },
      { groupId: "math-bridge", improved: 5, stillNeed: 1, insight: "कार्ड जुळवणीनंतर पाच विद्यार्थी चित्राशिवाय ⅓ आणि ⅙ ची तुलना करतात. Meera ला चिन्ह वाचताना अजून एक तोंडी तपासणी हवी." },
      { groupId: "math-independent", improved: 17, stillNeed: 3, insight: "बहुतेक स्वतंत्र गटाने संख्या-रेषा योग्य वापरली. तीन विद्यार्थ्यांना ⅛ चे स्थान ० च्या जवळ का येते हे बोलून सांगण्याचा सराव हवा." },
    ];
  }
  if (medium === "hi") {
    return [
      { groupId: "math-misconception", improved: 6, stillNeed: 2, insight: "६ विद्यार्थियों ने अब समान पूर्ण और छोटे टुकड़े का कारण जोड़ा। Rohan और Irfan चिह्न देखते ही अभी भी बड़ा अंक चुनते हैं; संख्या-रेखा पुल दोहराएं." },
      { groupId: "math-catchup", improved: 3, stillNeed: 1, insight: "दृश्य catch-up के बाद तीन विद्यार्थियों ने ¼ सही दिखाया। Nikita को बराबर भाग बनाते समय अभी शिक्षक सहायता चाहिए." },
      { groupId: "math-bridge", improved: 5, stillNeed: 1, insight: "कार्ड मिलान के बाद पांच विद्यार्थी चित्र के बिना ⅓ और ⅙ की तुलना करते हैं। Meera को चिह्न पढ़ते समय एक मौखिक जांच और चाहिए." },
      { groupId: "math-independent", improved: 17, stillNeed: 3, insight: "अधिकतर स्वतंत्र समूह ने संख्या-रेखा सही उपयोग की। तीन विद्यार्थियों को बोलकर समझाना है कि ⅛ का स्थान ० के पास क्यों आता है." },
    ];
  }
  return [
    { groupId: "math-misconception", improved: 6, stillNeed: 2, insight: "Six learners now connect the same whole with smaller pieces. Rohan and Irfan still choose the larger numeral when symbols appear alone; repeat the number-line bridge." },
    { groupId: "math-catchup", improved: 3, stillNeed: 1, insight: "The visual catch-up helped three learners represent ¼ correctly. Nikita still needs teacher support when making equal parts." },
    { groupId: "math-bridge", improved: 5, stillNeed: 1, insight: "After card matching, five learners compare ⅓ and ⅙ without a picture. Meera needs one more oral symbol-reading check." },
    { groupId: "math-independent", improved: 17, stillNeed: 3, insight: "Most independent learners used the number line accurately. Three need to explain aloud why ⅛ sits closer to 0." },
  ];
}

function getDetailedRecheckPlans(subject: SubjectId, medium: Locale) {
  return subject === "mathematics" ? getMediumMathRecheckPlans(medium) : getMediumRecheckPlans(medium);
}

function getDetailedRecheckResults(subject: SubjectId, medium: Locale) {
  return subject === "mathematics" ? getMediumMathRecheckResults(medium) : getMediumRecheckResults(medium);
}

type TeachingDiaryEntry = {
  dateLabel: string;
  summary: string;
  lessons: Array<{
    subject: string;
    lesson: string;
    focus: string;
    capture: string;
    status: string;
  }>;
};

const juneDiaryLessonSets: TeachingDiaryEntry["lessons"][] = [
  [
    { subject: "मराठी · सुलभभारती", lesson: "पाठ · आंब्याचे रोप", focus: "वाचन आकलन · शब्दसंग्रह · घटनाक्रम · अनुमान", capture: "Voice note", status: "Mapped" },
    { subject: "गणित", lesson: "प्रकरण · अपूर्णांक", focus: "सममूल्य पूर्ण · एकक अपूर्णांक · तुलना · कारणमीमांसा", capture: "Blackboard photo", status: "Mapped" },
  ],
  [
    { subject: "English", lesson: "Unit · The Little Plant", focus: "Reading aloud · New words · Sequence of growth", capture: "Typed note", status: "Mapped" },
    { subject: "परिसर अभ्यास · भाग १", lesson: "घटक · पाण्याची बचत", focus: "पाण्याचे स्रोत · दैनंदिन वापर · बचतीचे उपाय", capture: "Blackboard photo", status: "Mapped" },
    { subject: "हिंदी", lesson: "पाठ · ईमानदार बालक", focus: "पठन-बोध · शब्दार्थ · मूल्य-आधारित चर्चा", capture: "Voice note", status: "Mapped" },
  ],
  [
    { subject: "गणित", lesson: "प्रकरण · मापन", focus: "लांबी · योग्य एकक · अंदाज आणि मोजमाप", capture: "Blackboard photo", status: "Mapped" },
    { subject: "परिसर अभ्यास · भाग २", lesson: "घटक · नकाशा आणि दिशा", focus: "मुख्य दिशा · स्थान ओळख · साधा नकाशा-वाचन", capture: "Typed note", status: "Mapped" },
  ],
  [
    { subject: "मराठी · सुलभभारती", lesson: "पाठ · नदीचे गाणे", focus: "काव्यवाचन · शब्दसंग्रह · अभिव्यक्ती", capture: "Voice note", status: "Mapped" },
    { subject: "English", lesson: "Unit · Be a Good Listener", focus: "Listening · Vocabulary · Simple instructions", capture: "Typed note", status: "Mapped" },
  ],
  [
    { subject: "हिंदी", lesson: "पाठ · मेहनत का फल", focus: "पठन-बोध · शब्दार्थ · घटनाक्रम", capture: "Voice note", status: "Mapped" },
    { subject: "परिसर अभ्यास · भाग १", lesson: "घटक · आपले अन्न", focus: "अन्नाचे स्रोत · स्थानिक पदार्थ · संतुलित आहार", capture: "Typed note", status: "Mapped" },
  ],
];

const today = new Date();
const juneDiaryLastDay = today.getFullYear() === 2026 && today.getMonth() === 5
  ? today.getDate()
  : today > new Date(2026, 5, 30) ? 30 : 1;
const teachingDiaryEntries = Object.fromEntries(
  Array.from({ length: juneDiaryLastDay }, (_, index) => {
    const day = index + 1;
    const lessons = juneDiaryLessonSets[index % juneDiaryLessonSets.length];
    const date = new Date(2026, 5, day);
    const weekday = new Intl.DateTimeFormat("en-IN", { weekday: "long" }).format(date);
    return [day, {
      dateLabel: `${weekday} · ${day} June 2026`,
      summary: `${lessons.length} lessons recorded`,
      lessons,
    }];
  }),
) as Record<number, TeachingDiaryEntry>;

function buildMediumTeachingDiaryEntries(medium: Locale, ui: MediumUiCopy) {
  const details = mediumLessonDetails[medium];
  const lessonSets: TeachingDiaryEntry["lessons"][] = [
    [
      { subject: details.marathi.subject, lesson: details.marathi.lesson, focus: details.marathi.focus, capture: ui.voiceCapture, status: ui.mapped },
      { subject: details.mathematics.subject, lesson: details.mathematics.lesson, focus: details.mathematics.focus, capture: ui.boardCapture, status: ui.mapped },
    ],
    [
      { subject: details.english.subject, lesson: details.english.lesson, focus: details.english.focus, capture: ui.typedCapture, status: ui.mapped },
      { subject: details["evs-1"].subject, lesson: details["evs-1"].lesson, focus: details["evs-1"].focus, capture: ui.boardCapture, status: ui.mapped },
      { subject: details.hindi.subject, lesson: details.hindi.lesson, focus: details.hindi.focus, capture: ui.voiceCapture, status: ui.mapped },
    ],
    [
      { subject: details.mathematics.subject, lesson: mediumLessonAlternatives[medium].mathematics[2], focus: details.mathematics.focus, capture: ui.boardCapture, status: ui.mapped },
      { subject: details["evs-2"].subject, lesson: details["evs-2"].lesson, focus: details["evs-2"].focus, capture: ui.typedCapture, status: ui.mapped },
    ],
    [
      { subject: details.marathi.subject, lesson: mediumLessonAlternatives[medium].marathi[1], focus: details.marathi.focus, capture: ui.voiceCapture, status: ui.mapped },
      { subject: details.english.subject, lesson: mediumLessonAlternatives[medium].english[1], focus: details.english.focus, capture: ui.typedCapture, status: ui.mapped },
    ],
    [
      { subject: details.hindi.subject, lesson: mediumLessonAlternatives[medium].hindi[1], focus: details.hindi.focus, capture: ui.voiceCapture, status: ui.mapped },
      { subject: details["evs-1"].subject, lesson: mediumLessonAlternatives[medium]["evs-1"][1], focus: details["evs-1"].focus, capture: ui.typedCapture, status: ui.mapped },
    ],
  ];

  const diaryDayCount = Math.max(juneDiaryLastDay, Object.keys(teachingDiaryEntries).length);
  return Object.fromEntries(
    Array.from({ length: diaryDayCount }, (_, index) => {
      const day = index + 1;
      const lessons = lessonSets[index % lessonSets.length];
      const date = new Date(2026, 5, day);
      const weekday = new Intl.DateTimeFormat(medium === "en" ? "en-IN" : medium === "mr" ? "mr-IN" : "hi-IN", { weekday: "long" }).format(date);
      return [day, {
        dateLabel: `${weekday} · ${day} ${ui.june} 2026`,
        summary: `${lessons.length} ${ui.lessonsRecorded}`,
        lessons,
      }];
    }),
  ) as Record<number, TeachingDiaryEntry>;
}

function cx(...classes: Array<string | false | undefined>) {
  return classes.filter(Boolean).join(" ");
}

function App() {
  const [role, setRole] = useState<Role>("teacher");
  const [locale, setLocale] = useState<Locale>("en");
  const [offline, setOffline] = useState(false);
  const [teacherScreen, setTeacherScreen] = useState("home");
  const [studentScreen, setStudentScreen] = useState("home");
  const [headmasterScreen, setHeadmasterScreen] = useState("home");
  const [scenario, setScenario] = useState<Scenario>("fractions");
  const [teacherLoggedIn, setTeacherLoggedIn] = useState(false);
  const [studentLoggedIn, setStudentLoggedIn] = useState(false);
  const [teacherSession, setTeacherSession] = useState(0);
  const tr = copy[locale];
  const ui = mediumUi[locale];
  const narrative = roleNarratives[role];

  const reset = () => {
    setTeacherScreen("home");
    setStudentScreen("home");
    setHeadmasterScreen("home");
    setScenario("fractions");
    setTeacherLoggedIn(false);
    setStudentLoggedIn(false);
    setTeacherSession((current) => current + 1);
  };

  return (
    <main className="showcase">
      <header className="site-header">
        <Brand />
        <div className="header-actions">
          <div className="offline-control">
            <span className={cx("status-dot", offline && "is-offline")} />
            <span>{offline ? ui.lowConnectivity : ui.connected}</span>
            <button className={cx("toggle", offline && "active")} onClick={() => setOffline(!offline)} aria-label="Toggle offline mode">
              <span />
            </button>
          </div>
          <button className="icon-button" onClick={reset} aria-label="Reset app" title="Reset app">
            <RotateCcw size={17} />
          </button>
        </div>
      </header>

      <section className="workspace">
        <aside className={cx("story-panel", `story-${role}`)}>
          <div>
            <div className="prototype-pill"><Sparkles size={14} /> {ui.prototypePill}</div>
            <p className="eyebrow">{narrative.eyebrow}</p>
            <h1>{narrative.title}</h1>
            <p className="lead">{narrative.text}</p>
            <div className={`role-intro-card ${role}`}>
              <small>{roleIntroCards[role].label}</small>
              <strong>{roleIntroCards[role].title}</strong>
              <p>{roleIntroCards[role].text}</p>
            </div>
            {role === "teacher" ? (
              <div className="teacher-feature-flow">
                {teacherFeatureFlow.map((point) => (
                  <div key={point}>
                    <span><Check size={13} /></span>
                    <p>{point}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="narrative-points">
                {narrative.points.map((point) => (
                  <div key={point}><CheckCircle2 size={16} /> {point}</div>
                ))}
              </div>
            )}
          </div>

          <div className="story-bottom">
            <div className="principle-card">
              <ShieldCheck size={19} />
              <div>
                <strong>{ui.humanLoopTitle}</strong>
                <p>{ui.humanLoopText}</p>
              </div>
            </div>
            <p className="footnote">MARG · Misconception Analysis and Remediation Guide</p>
          </div>
        </aside>

        <section className="showcase-stage">
          <div className="stage-toolbar">
            <div className="role-tabs" aria-label="Choose role">
              <RoleTab active={role === "teacher"} onClick={() => setRole("teacher")} icon={<GraduationCap size={17} />} label={tr.teacher} />
              <RoleTab active={role === "student"} onClick={() => setRole("student")} icon={<BookOpen size={17} />} label={tr.student} />
              <RoleTab active={role === "headmaster"} onClick={() => setRole("headmaster")} icon={<School size={17} />} label={tr.headmaster} />
            </div>
            <div className="locale-tabs" aria-label="Choose language">
              {(["en", "mr", "hi"] as Locale[]).map((language) => (
                <button key={language} className={cx(locale === language && "active")} onClick={() => setLocale(language)}>
                  {mediumUi[language].mediumTab}
                </button>
              ))}
            </div>
          </div>

          <div className="phone-wrap">
            <div className="phone-shadow" />
            <PhoneFrame offline={offline} tr={tr} hideAppBar={(role === "teacher" && !teacherLoggedIn) || (role === "student" && !studentLoggedIn)}>
              {role === "teacher" && (
                <TeacherApp
                  key={teacherSession}
                  screen={teacherScreen}
                  setScreen={setTeacherScreen}
                  locale={locale}
                  offline={offline}
                  tr={tr}
                  scenario={scenario}
                  setScenario={setScenario}
                  switchToStudent={() => setRole("student")}
                  switchToHeadmaster={() => setRole("headmaster")}
                  loggedIn={teacherLoggedIn}
                  onLogin={() => setTeacherLoggedIn(true)}
                />
              )}
              {role === "student" && <StudentApp screen={studentScreen} setScreen={setStudentScreen} tr={tr} locale={locale} offline={offline} loggedIn={studentLoggedIn} onLogin={() => setStudentLoggedIn(true)} />}
              {role === "headmaster" && <HeadmasterApp screen={headmasterScreen} setScreen={setHeadmasterScreen} tr={tr} locale={locale} />}
            </PhoneFrame>
          </div>
        </section>
      </section>
    </main>
  );
}

function Brand() {
  return (
    <div className="brand">
      <div className="brand-mark"><span /><span /><span /></div>
      <div>
        <strong>MARG</strong>
        <small>Classroom evidence → action</small>
      </div>
    </div>
  );
}

function RoleTab({ active, onClick, icon, label }: { active: boolean; onClick: () => void; icon: ReactNode; label: string }) {
  return <button className={cx("role-tab", active && "active")} onClick={onClick}>{icon}<span>{label}</span></button>;
}

function PhoneFrame({ offline, tr, hideAppBar = false, children }: { offline: boolean; tr: typeof copy.en | typeof copy.mr | typeof copy.hi; hideAppBar?: boolean; children: ReactNode }) {
  return (
    <div className="phone">
      <div className="phone-speaker" />
      <div className="phone-screen">
        <div className="android-bar">
          <span>9:41</span>
          <div><span className="tiny-signal" /><span className="tiny-signal" /><span className="tiny-signal" /><span className="tiny-signal low" />{offline ? <CloudOff size={12} /> : <Wifi size={12} />}<strong>84%</strong></div>
        </div>
        {!hideAppBar && <div className="app-bar">
          <Brand />
          <span className={cx("sync-chip", offline && "offline")}>{offline ? <CloudOff size={12} /> : <Wifi size={12} />}{offline ? tr.queued : tr.synced}</span>
        </div>}
        <div className={cx("app-content", hideAppBar && "full-height")}>{children}</div>
      </div>
    </div>
  );
}

function TeacherApp({
  screen,
  setScreen,
  tr,
  locale,
  offline,
  scenario,
  setScenario,
  switchToStudent,
  switchToHeadmaster,
  loggedIn,
  onLogin,
}: {
  screen: string;
  setScreen: (screen: string) => void;
  tr: typeof copy.en | typeof copy.mr | typeof copy.hi;
  locale: Locale;
  offline: boolean;
  scenario: Scenario;
  setScenario: (scenario: Scenario) => void;
  switchToStudent: () => void;
  switchToHeadmaster: () => void;
  loggedIn: boolean;
  onLogin: () => void;
}) {
  const ui = mediumUi[locale];
  const mediumLessons = mediumLessonDetails[locale];
  const mediumAlternatives = mediumLessonAlternatives[locale];
  const mediumDimensions = mediumQuestionDimensions[locale];
  const mediumDiaryEntries = buildMediumTeachingDiaryEntries(locale, ui);
  const [captureMode, setCaptureMode] = useState("voice");
  const [subjectDrafts, setSubjectDrafts] = useState<Partial<Record<SubjectId, SubjectDraft>>>({});
  const [preparedChecks, setPreparedChecks] = useState<PreparedCheck[]>([]);
  const [supportTasks, setSupportTasks] = useState<SupportTask[]>([]);
  const [activeCheckId, setActiveCheckId] = useState<string | null>(null);
  const [constraint, setConstraint] = useState("15");
  const [selectedMarathiActionId, setSelectedMarathiActionId] = useState<string | null>(null);
  const [selectedSubject, setSelectedSubject] = useState<SubjectId>("mathematics");
  const [selectedDiaryDay, setSelectedDiaryDay] = useState(juneDiaryLastDay);
  const [questionMode, setQuestionMode] = useState<"generated" | "own">("generated");
  const [generatedQuestions, setGeneratedQuestions] = useState<Record<SubjectId, LearningQuestion[]>>(
    () => Object.fromEntries(subjectIds.map((subject) => [subject, generateQuestionsForLesson(subject, mediumLessons[subject].lesson, locale)])) as Record<SubjectId, LearningQuestion[]>,
  );
  const [ownQuestions, setOwnQuestions] = useState<Partial<Record<SubjectId, LearningQuestion[]>>>({});
  const [editingQuestionId, setEditingQuestionId] = useState<string | null>(null);
  const [questionDraft, setQuestionDraft] = useState({ text: "", dimension: "Recall", type: "Short answer" });
  const [ownQuestionDraft, setOwnQuestionDraft] = useState({ text: "", dimension: "Recall", type: "Short answer" });
  const [approvedReviewAnswers, setApprovedReviewAnswers] = useState<Record<string, boolean>>({});
  const [reviewAnswerEdits, setReviewAnswerEdits] = useState<Record<string, string>>({});
  const [editingReviewId, setEditingReviewId] = useState<string | null>(null);
  const [reviewDraft, setReviewDraft] = useState("");
  const [showReviewRoster, setShowReviewRoster] = useState(false);
  const [showCriticalInsights, setShowCriticalInsights] = useState(false);
  const [expandedDiagnosisGroupId, setExpandedDiagnosisGroupId] = useState<string | null>(null);
  const [selectedPlanGroupId, setSelectedPlanGroupId] = useState<string | null>(null);
  const [scrollToDiagnosisGroupId, setScrollToDiagnosisGroupId] = useState<string | null>(null);
  const [groupActionStatuses, setGroupActionStatuses] = useState<Record<string, GroupActionStatus>>({});
  const [groupWorkflowMode, setGroupWorkflowMode] = useState<"review" | "support">("review");
  const [marathiGroupingReady, setMarathiGroupingReady] = useState(false);
  const [visibleMarathiGroups, setVisibleMarathiGroups] = useState(0);
  const [animateMarathiGrouping, setAnimateMarathiGrouping] = useState(false);
  const [showScheduleOptions, setShowScheduleOptions] = useState(false);
  const [selectedScheduleSlot, setSelectedScheduleSlot] = useState(() => defaultScheduleSlot(locale));
  const [remediationReminders, setRemediationReminders] = useState<RemediationReminder[]>(seededRemediationReminders);
  const [recheckMode, setRecheckMode] = useState<"generated" | "own">("generated");
  const [recheckStates, setRecheckStates] = useState<Partial<Record<SubjectId, { prepared: boolean; scanned: boolean }>>>({});
  const [recheckPlanOverrides, setRecheckPlanOverrides] = useState<Partial<Record<SubjectId, RecheckGroupPlan[]>>>({});
  const [editingRecheckGroupId, setEditingRecheckGroupId] = useState<string | null>(null);
  const [recheckPlanDraft, setRecheckPlanDraft] = useState({ question: "", format: "", checkFor: "" });
  const [recheckScanBackScreen, setRecheckScanBackScreen] = useState("recheck-deliver");
  const [ownRecheckPrompt, setOwnRecheckPrompt] = useState(() => defaultOwnRecheckPrompt(locale));
  const [privatePin, setPrivatePin] = useState("1849");
  const [privateUnlocked, setPrivateUnlocked] = useState(false);
  const [learnerHistoryRequest, setLearnerHistoryRequest] = useState<LearnerHistoryRequest | null>(null);
  const [lessonEdits, setLessonEdits] = useState<Partial<Record<SubjectId, {
    lesson: string;
    focus: string;
    method: string;
    outcomes: string;
  }>>>({});
  const [isEditingLesson, setIsEditingLesson] = useState(false);
  const [lessonDraft, setLessonDraft] = useState({
    lesson: "",
    focus: "",
    method: "",
    outcomes: "",
  });
  const availableDimensions = mediumDimensions[selectedSubject];
  const answerFormats = mediumAnswerFormats[locale];
  const selectedQuestions = questionMode === "generated" ? generatedQuestions[selectedSubject] : ownQuestions[selectedSubject] ?? [];
  const coveredDimensionCount = new Set(selectedQuestions.map((question) => question.dimension)).size;
  const estimatedMinutes = questionMode === "generated" ? Math.max(1, selectedQuestions.length) : Math.max(2, selectedQuestions.length * 2);
  const selectedLesson = { ...mediumLessons[selectedSubject], ...lessonEdits[selectedSubject] };
  const selectedDraft = subjectDrafts[selectedSubject] ?? { evidence: { voice: false, board: false, type: false }, typedNote: "", resumeAt: "capture" };
  const capturedEvidence = selectedDraft.evidence;
  const typedLessonNote = selectedDraft.typedNote;
  const hasCapturedEvidence = Object.values(capturedEvidence).some(Boolean);
  const activePreparedCheck = preparedChecks.find((check) => check.id === activeCheckId);
  const activeReviewLesson = activePreparedCheck?.lesson ?? selectedLesson.lesson;
  const activeReviewSamples = buildReviewSamples(locale, selectedSubject, activeReviewLesson);
  const unresolvedReviewCount = activeReviewSamples.filter((sample) => !approvedReviewAnswers[sample.id]).length;
  const activeDiagnosis = useMemo(() => getMediumDiagnosisProfile(locale, selectedSubject), [locale, selectedSubject]);
  const isDetailedSubject = selectedSubject === "marathi" || selectedSubject === "mathematics";
  const detailedActionGroups = activeDiagnosis.groups.filter((group) => !group.peerTeacher);
  const allDetailedActionGroupsPlanned = detailedActionGroups.every((group) => Boolean(groupActionStatuses[group.id]));
  const detailedRecheckPlans = getDetailedRecheckPlans(selectedSubject, locale);
  const detailedRecheckResults = getDetailedRecheckResults(selectedSubject, locale);
  const editableRecheckPlans = recheckPlanOverrides[selectedSubject] ?? detailedRecheckPlans;
  const printableRecheckPlans = recheckMode === "generated"
    ? editableRecheckPlans
    : activeDiagnosis.groups.filter((group) => !group.peerTeacher).map((group) => ({
      groupId: group.id,
      question: ownRecheckPrompt,
      format: mediumLabel(locale, "Teacher-created group question", "शिक्षकांनी तयार केलेला गट प्रश्न", "शिक्षक द्वारा बनाया समूह प्रश्न"),
      checkFor: mediumLabel(locale, "Teacher will verify the skill practised by this group.", "या गटाने केलेला सराव शिक्षक तपासतील.", "शिक्षक इस समूह के अभ्यास कौशल की जांच करेंगे."),
    }));
  const recheckPrepared = Boolean(recheckStates[selectedSubject]?.prepared);
  const recheckComplete = Boolean(recheckStates[selectedSubject]?.scanned);
  const selectedPlanGroup = activeDiagnosis.groups.find((group) => group.id === selectedPlanGroupId)
    ?? (isDetailedSubject ? undefined : activeDiagnosis.groups.find((group) => group.id === activeDiagnosis.priorityGroupId));
  const detailedActionOptions = selectedSubject === "marathi"
    ? getMediumActionOptions(selectedPlanGroup, constraint, locale)
    : selectedSubject === "mathematics"
      ? getMediumMathActionOptions(selectedPlanGroup, constraint, locale)
      : [];
  const selectedDetailedAction = detailedActionOptions.find((option) => option.id === selectedMarathiActionId) ?? detailedActionOptions[0];
  const learnerHistoryProfile = getLearnerHistoryProfile(learnerHistoryRequest, locale, activeDiagnosis, selectedLesson);
  const getDiagnosisGroupActionStatus = (group: DiagnosisGroup) => groupActionStatuses[group.id];
  const isDiagnosisGroupHandled = (group: DiagnosisGroup) => Boolean(getDiagnosisGroupActionStatus(group)) || Boolean(group.handled);
  useEffect(() => {
    setLessonEdits({});
    setSubjectDrafts({});
    setPreparedChecks([]);
    setSupportTasks([]);
    setActiveCheckId(null);
    setOwnQuestions({});
    setGeneratedQuestions(Object.fromEntries(subjectIds.map((subject) => [subject, generateQuestionsForLesson(subject, mediumLessonDetails[locale][subject].lesson, locale)])) as Record<SubjectId, LearningQuestion[]>);
    setEditingQuestionId(null);
    setSelectedPlanGroupId(null);
    setSelectedMarathiActionId(null);
    setExpandedDiagnosisGroupId(null);
    setScrollToDiagnosisGroupId(null);
    setShowCriticalInsights(false);
    setGroupActionStatuses({});
    setRecheckStates({});
    setRecheckPlanOverrides({});
    setEditingRecheckGroupId(null);
    setRecheckScanBackScreen("recheck-deliver");
    setGroupWorkflowMode("review");
    setMarathiGroupingReady(false);
    setAnimateMarathiGrouping(false);
    setRecheckMode("generated");
    setSelectedScheduleSlot(defaultScheduleSlot(locale));
    setRemediationReminders(seededRemediationReminders);
    setOwnRecheckPrompt(defaultOwnRecheckPrompt(locale));
    setLearnerHistoryRequest(null);
    setScreen("home");
  }, [locale, setScreen]);
  useEffect(() => {
    if (screen !== "diagnosis" || !isDetailedSubject) return undefined;
    if (!animateMarathiGrouping) {
      setVisibleMarathiGroups(activeDiagnosis.groups.length);
      setMarathiGroupingReady(true);
      return undefined;
    }
    setMarathiGroupingReady(false);
    setVisibleMarathiGroups(0);
    const revealTimers = activeDiagnosis.groups.map((_, index) => window.setTimeout(() => setVisibleMarathiGroups(index + 1), 380 + index * 240));
    const completeTimer = window.setTimeout(() => {
      setMarathiGroupingReady(true);
      setAnimateMarathiGrouping(false);
    }, 1880);
    return () => {
      revealTimers.forEach((timer) => window.clearTimeout(timer));
      window.clearTimeout(completeTimer);
    };
  }, [activeCheckId, activeDiagnosis.groups, animateMarathiGrouping, isDetailedSubject, locale, screen, selectedSubject]);
  useEffect(() => {
    if (screen !== "diagnosis" || !scrollToDiagnosisGroupId) return undefined;
    const scrollTimer = window.setTimeout(() => {
      document.querySelector(`[data-diagnosis-group-id="${scrollToDiagnosisGroupId}"]`)?.scrollIntoView({ behavior: "smooth", block: "start" });
      setScrollToDiagnosisGroupId(null);
    }, 120);
    return () => window.clearTimeout(scrollTimer);
  }, [screen, scrollToDiagnosisGroupId]);
  const subjectCopy = {
    en: {
      marathi: { title: "Marathi", note: "Sulabhbharati · First language" },
      english: { title: "English", note: "General English" },
      hindi: { title: "Hindi", note: "Second / third language" },
      mathematics: { title: "Mathematics", note: "Numeracy & problem solving" },
      evs1: { title: "Environmental Studies · Part 1", note: "Science & civic awareness" },
      evs2: { title: "Environmental Studies · Part 2", note: "History & geography" },
    },
    mr: {
      marathi: { title: "मराठी", note: "सुलभभारती · प्रथम भाषा" },
      english: { title: "इंग्रजी", note: "सामान्य इंग्रजी" },
      hindi: { title: "हिंदी", note: "द्वितीय / तृतीय भाषा" },
      mathematics: { title: "गणित", note: "संख्याज्ञान आणि समस्या सोडवणे" },
      evs1: { title: "परिसर अभ्यास · भाग १", note: "विज्ञान आणि नागरी जाणीव" },
      evs2: { title: "परिसर अभ्यास · भाग २", note: "इतिहास आणि भूगोल" },
    },
    hi: {
      marathi: { title: "मराठी", note: "सुलभभारती · प्रथम भाषा" },
      english: { title: "अंग्रेज़ी", note: "सामान्य अंग्रेज़ी" },
      hindi: { title: "हिंदी", note: "द्वितीय / तृतीय भाषा" },
      mathematics: { title: "गणित", note: "संख्याज्ञान और समस्या समाधान" },
      evs1: { title: "पर्यावरण अध्ययन · भाग १", note: "विज्ञान और नागरिक जागरूकता" },
      evs2: { title: "पर्यावरण अध्ययन · भाग २", note: "इतिहास और भूगोल" },
    },
  }[locale];
  const workflowStepNames: Record<WorkflowScreen, string> = {
    capture: mediumLabel(locale, "lesson evidence", "धडा पुरावा", "पाठ प्रमाण"),
    "lesson-map": ui.aiMapping,
    assessment: mediumLabel(locale, "learning check", "लर्निंग चेक", "लर्निंग चेक"),
    questions: mediumLabel(locale, "question review", "प्रश्न तपासणी", "प्रश्न जांच"),
  };
  const getDraftStatus = (subject: SubjectId) => {
    const draft = subjectDrafts[subject];
    if (!draft) return undefined;
    if (draft.resumeAt === "questions") return mediumLabel(locale, "Draft · questions in progress", "मसुदा · प्रश्न तयार होत आहेत", "मसौदा · प्रश्न तैयार हो रहे हैं");
    if (draft.resumeAt === "assessment") return mediumLabel(locale, "Draft · mapping confirmed", "मसुदा · मॅपिंग निश्चित", "मसौदा · मैपिंग पक्की");
    if (draft.resumeAt === "lesson-map") return mediumLabel(locale, "Draft · evidence analyzed", "मसुदा · पुरावा विश्लेषित", "मसौदा · प्रमाण विश्लेषित");
    return Object.values(draft.evidence).some(Boolean)
      ? mediumLabel(locale, "Draft · evidence saved", "मसुदा · पुरावा जतन", "मसौदा · प्रमाण सहेजा")
      : mediumLabel(locale, "Draft started", "मसुदा सुरू", "मसौदा शुरू");
  };
  const getPreparedCheck = (subject: SubjectId) => preparedChecks.find((check) => check.subjectId === subject);
  const getSupportTask = (subject: SubjectId) => supportTasks.find((task) => task.subjectId === subject);
  const isSubjectLoopComplete = (subject: SubjectId) => Boolean(recheckStates[subject]?.scanned);
  const getSubjectStatus = (subject: SubjectId) => {
    if (isSubjectLoopComplete(subject)) return undefined;
    if (getSupportTask(subject)) return mediumLabel(locale, "Insights ready · plan support", "निरीक्षणे तयार · मदत ठरवा", "संकेत तैयार · सहायता योजना");
    if (getPreparedCheck(subject)) return mediumLabel(locale, "Prepare done · scan responses", "तयारी पूर्ण · उत्तरे स्कॅन करा", "तैयारी पूरी · उत्तर स्कैन करें");
    return getDraftStatus(subject);
  };
  const openSubject = (subject: SubjectId) => {
    setSelectedSubject(subject);
    setScenario(subject === "mathematics" || subject === "evs-1" || subject === "evs-2" ? "fractions" : "reading");
    setIsEditingLesson(false);
    setCaptureMode("voice");
    setScreen("subject-workspace");
  };
  const openPreparation = () => {
    setScreen(subjectDrafts[selectedSubject]?.resumeAt ?? "capture");
  };
  const updateSelectedDraft = (update: Partial<SubjectDraft>) => {
    setSubjectDrafts((current) => ({
      ...current,
      [selectedSubject]: {
        evidence: { voice: false, board: false, type: false },
        typedNote: "",
        resumeAt: "capture",
        ...current[selectedSubject],
        ...update,
      },
    }));
  };
  const updateSelectedEvidence = (update: Partial<SubjectDraft["evidence"]>) => {
    updateSelectedDraft({ evidence: { ...capturedEvidence, ...update } });
  };
  const captureVoiceNote = () => updateSelectedEvidence({ voice: true });
  const clearVoiceNote = () => updateSelectedEvidence({ voice: false });
  const captureBlackboard = () => updateSelectedEvidence({ board: true });
  const clearBlackboard = () => updateSelectedEvidence({ board: false });
  const fillTypedLessonNote = () => {
    if (typedLessonNote) return;
    updateSelectedDraft({ typedNote: selectedLesson.typedNote, evidence: { ...capturedEvidence, type: true } });
  };
  const updateTypedLessonNote = (note: string) => {
    updateSelectedDraft({ typedNote: note, evidence: { ...capturedEvidence, type: Boolean(note.trim()) } });
  };
  const analyzeLesson = () => {
    updateSelectedDraft({ resumeAt: "lesson-map" });
    setScreen("lesson-map");
  };
  const confirmLessonMapping = () => {
    updateSelectedDraft({ resumeAt: "assessment" });
    setScreen("assessment");
  };
  const startFreshCapture = () => {
    setSubjectDrafts((current) => {
      const next = { ...current };
      delete next[selectedSubject];
      return next;
    });
    setCaptureMode("voice");
    setIsEditingLesson(false);
  };
  const beginLessonEdit = () => {
    setLessonDraft({
      lesson: selectedLesson.lesson,
      focus: selectedLesson.focus,
      method: selectedLesson.method,
      outcomes: selectedLesson.outcomes,
    });
    setIsEditingLesson(true);
  };
  const saveLessonEdit = () => {
    setLessonEdits((current) => ({ ...current, [selectedSubject]: lessonDraft }));
    setGeneratedQuestions((current) => ({
      ...current,
      [selectedSubject]: generateQuestionsForLesson(selectedSubject, lessonDraft.lesson, locale),
    }));
    setIsEditingLesson(false);
  };
  const openGeneratedQuestions = () => {
    setQuestionMode("generated");
    setEditingQuestionId(null);
    updateSelectedDraft({ resumeAt: "questions" });
    setScreen("questions");
  };
  const openOwnQuestions = () => {
    setQuestionMode("own");
    setEditingQuestionId(null);
    setOwnQuestionDraft({ text: "", dimension: availableDimensions[0].label, type: answerFormats[0] });
    updateSelectedDraft({ resumeAt: "questions" });
    setScreen("questions");
  };
  const addOwnQuestion = () => {
    const text = ownQuestionDraft.text.trim();
    if (!text) return;
    const subjectOwnQuestions = ownQuestions[selectedSubject] ?? [];
    const nextNumber = subjectOwnQuestions.reduce((largest, question) => Math.max(largest, Number(question.id.replace("Q", "")) || 0), 0) + 1;
    const dimension = availableDimensions.find((option) => option.label === ownQuestionDraft.dimension) ?? availableDimensions[0];
    setOwnQuestions((current) => ({
      ...current,
      [selectedSubject]: [...(current[selectedSubject] ?? []), { id: `Q${nextNumber}`, text, dimension: dimension.label, type: ownQuestionDraft.type, color: dimension.color }],
    }));
    setOwnQuestionDraft({ text: "", dimension: availableDimensions[0].label, type: answerFormats[0] });
  };
  const beginQuestionEdit = (question: LearningQuestion) => {
    setEditingQuestionId(question.id);
    setQuestionDraft({ text: question.text, dimension: question.dimension, type: question.type });
  };
  const saveQuestionEdit = () => {
    if (!editingQuestionId || !questionDraft.text.trim()) return;
    const dimension = availableDimensions.find((option) => option.label === questionDraft.dimension) ?? availableDimensions[0];
    const updateQuestion = (question: LearningQuestion) => question.id === editingQuestionId
      ? { ...question, text: questionDraft.text.trim(), dimension: dimension.label, color: dimension.color, type: questionDraft.type }
      : question;
    if (questionMode === "generated") {
      setGeneratedQuestions((current) => ({ ...current, [selectedSubject]: current[selectedSubject].map(updateQuestion) }));
    } else {
      setOwnQuestions((current) => ({ ...current, [selectedSubject]: (current[selectedSubject] ?? []).map(updateQuestion) }));
    }
    setEditingQuestionId(null);
  };
  const removeQuestion = (questionId: string) => {
    if (questionMode === "generated") {
      setGeneratedQuestions((current) => ({ ...current, [selectedSubject]: current[selectedSubject].filter((question) => question.id !== questionId) }));
    } else {
      setOwnQuestions((current) => ({ ...current, [selectedSubject]: (current[selectedSubject] ?? []).filter((question) => question.id !== questionId) }));
    }
    if (editingQuestionId === questionId) setEditingQuestionId(null);
  };
  const completePreparation = (delivery: string) => {
    const id = `MARG-5-${selectedSubject.toUpperCase()}-0713`;
    setPreparedChecks((current) => [
      ...current.filter((check) => check.id !== id),
      {
        id,
        subjectId: selectedSubject,
        subject: selectedLesson.subject,
        lesson: selectedLesson.lesson,
        scenario,
        issued: "Monday · 13 July",
        delivery,
        questionCount: selectedQuestions.length,
        responseCount: 42,
      },
    ]);
    setSubjectDrafts((current) => {
      const next = { ...current };
      delete next[selectedSubject];
      return next;
    });
    setActiveCheckId(id);
    setScreen("prep-complete");
  };
  const openResponseReview = (check: PreparedCheck) => {
    const reviewGroupIds = new Set(getMediumDiagnosisProfile(locale, check.subjectId).groups.map((group) => group.id));
    setActiveCheckId(check.id);
    setSelectedSubject(check.subjectId);
    setScenario(check.scenario);
    setShowReviewRoster(false);
    setShowCriticalInsights(false);
    setExpandedDiagnosisGroupId(null);
    setScrollToDiagnosisGroupId(null);
    setSelectedPlanGroupId(null);
    setSelectedMarathiActionId(null);
    setAnimateMarathiGrouping(false);
    setGroupWorkflowMode("review");
    setGroupActionStatuses((current) => Object.fromEntries(Object.entries(current).filter(([groupId]) => !reviewGroupIds.has(groupId))));
    setRecheckStates((current) => ({ ...current, [check.subjectId]: { prepared: false, scanned: false } }));
    setRecheckPlanOverrides((current) => {
      const next = { ...current };
      delete next[check.subjectId];
      return next;
    });
    setEditingRecheckGroupId(null);
    setRecheckMode("generated");
    setShowScheduleOptions(false);
    setScreen("scan");
  };
  const saveInsightForLater = () => {
    const activeCheck = preparedChecks.find((check) => check.id === activeCheckId);
    if (activeCheck) {
      const profile = getMediumDiagnosisProfile(locale, activeCheck.subjectId);
      const supportGroupCount = profile.groups.filter((group) => !group.peerTeacher).length;
      setPreparedChecks((current) => current.filter((check) => check.id !== activeCheck.id));
      setSupportTasks((current) => [
        ...current.filter((task) => task.id !== activeCheck.id),
        {
          id: activeCheck.id,
          subjectId: activeCheck.subjectId,
          subject: activeCheck.subject,
          lesson: activeCheck.lesson,
          scenario: activeCheck.scenario,
          insight: mediumLabel(
            locale,
            `${profile.needSupport} learners need targeted support across ${supportGroupCount} groups`,
            `${profile.needSupport} विद्यार्थ्यांना ${supportGroupCount} गटांत लक्ष्यित मदत हवी`,
            `${profile.needSupport} विद्यार्थियों को ${supportGroupCount} समूहों में लक्षित सहायता चाहिए`,
          ),
        },
      ]);
    }
    setGroupWorkflowMode("support");
    setScreen("subject-workspace");
  };
  const openSupportPlanning = (task: SupportTask) => {
    setActiveCheckId(task.id);
    setSelectedSubject(task.subjectId);
    setScenario(task.scenario);
    setGroupWorkflowMode("support");
    setMarathiGroupingReady(true);
    setVisibleMarathiGroups(getMediumDiagnosisProfile(locale, task.subjectId).groups.length);
    setAnimateMarathiGrouping(false);
    setShowCriticalInsights(false);
    setScrollToDiagnosisGroupId(null);
    setScreen("diagnosis");
  };
  const openLearnerHistory = (label: string, backScreen: string, groupId?: string, subjectId = selectedSubject) => {
    setSelectedSubject(subjectId);
    setScenario(subjectId === "mathematics" || subjectId === "evs-1" || subjectId === "evs-2" ? "fractions" : "reading");
    if (backScreen === "diagnosis") {
      setGroupWorkflowMode("support");
      setMarathiGroupingReady(true);
      setVisibleMarathiGroups(getMediumDiagnosisProfile(locale, subjectId).groups.length);
      setAnimateMarathiGrouping(false);
    }
    setShowCriticalInsights(false);
    setLearnerHistoryRequest({
      key: learnerKeyFromLabel(label),
      label,
      subjectId,
      groupId,
      backScreen,
    });
    setScreen("learner-history");
  };
  const addLearnerReminder = (profile: LearnerHistoryProfile) => {
    const reminderId = `learner-history-${profile.key}-${profile.subjectId}`;
    setRemediationReminders((current) => [
      {
        id: reminderId,
        subjectId: profile.subjectId,
        groupId: profile.groupId,
        subject: profile.lesson,
        lesson: profile.currentSignal,
        groupTitle: profile.name,
        actionTitle: profile.recommendedMove,
        slot: selectedScheduleSlot,
        learners: 1,
        tone: "indigo",
        status: "upcoming",
      },
      ...current.filter((reminder) => reminder.id !== reminderId),
    ]);
    setScreen("reminders");
  };
  const planLearnerSupport = (profile: LearnerHistoryProfile) => {
    setSelectedSubject(profile.subjectId);
    setScenario(profile.subjectId === "mathematics" ? "fractions" : "reading");
    setSelectedPlanGroupId(profile.groupId);
    setSelectedMarathiActionId(null);
    setGroupWorkflowMode("support");
    setShowScheduleOptions(false);
    setScreen("learner-support-plan");
  };
  const beginSupportPlanning = () => {
    setGroupWorkflowMode("support");
    setShowScheduleOptions(false);
    setScreen("constraints");
  };
  const completeSelectedMarathiAction = (status: GroupActionStatus) => {
    const targetGroup = selectedPlanGroup ?? activeDiagnosis.groups.find((group) => group.id === activeDiagnosis.priorityGroupId);
    if (targetGroup) {
      const nextGroup = activeDiagnosis.groups.find((group) => (
        !group.peerTeacher
        && group.id !== targetGroup.id
        && !group.handled
        && !groupActionStatuses[group.id]
      ));
      setGroupActionStatuses((current) => ({ ...current, [targetGroup.id]: status }));
      setExpandedDiagnosisGroupId(nextGroup?.id ?? null);
      setSelectedPlanGroupId(nextGroup?.id ?? null);
      setSelectedMarathiActionId(null);
      setScrollToDiagnosisGroupId(nextGroup?.id ?? null);
    }
    setShowScheduleOptions(false);
    setGroupWorkflowMode("support");
    setScreen(targetGroup && activeDiagnosis.groups.some((group) => (
      !group.peerTeacher
      && group.id !== targetGroup.id
      && !group.handled
      && !groupActionStatuses[group.id]
    )) ? "diagnosis" : "subject-workspace");
  };
  const scheduleSelectedMarathiAction = () => {
    const targetGroup = selectedPlanGroup ?? activeDiagnosis.groups.find((group) => group.id === activeDiagnosis.priorityGroupId);
    if (targetGroup && selectedDetailedAction) {
      const reminderId = `reminder-${selectedSubject}-${targetGroup.id}`;
      setRemediationReminders((current) => [
        {
          id: reminderId,
          subjectId: selectedSubject,
          groupId: targetGroup.id,
          subject: selectedLesson.subject,
          lesson: selectedLesson.lesson,
          groupTitle: targetGroup.title,
          actionTitle: selectedDetailedAction.title,
          slot: selectedScheduleSlot,
          learners: targetGroup.count,
          tone: targetGroup.color,
          status: "upcoming",
        },
        ...current.filter((reminder) => reminder.id !== reminderId),
      ]);
    }
    completeSelectedMarathiAction("planned");
  };
  const approveRecheckSet = () => {
    setRecheckStates((current) => ({ ...current, [selectedSubject]: { prepared: true, scanned: false } }));
    setScreen("recheck-deliver");
  };
  const beginRecheckPlanEdit = (plan: RecheckGroupPlan) => {
    setEditingRecheckGroupId(plan.groupId);
    setRecheckPlanDraft({ question: plan.question, format: plan.format, checkFor: plan.checkFor });
  };
  const saveRecheckPlanEdit = () => {
    if (!editingRecheckGroupId || !recheckPlanDraft.question.trim()) return;
    setRecheckPlanOverrides((current) => ({
      ...current,
      [selectedSubject]: editableRecheckPlans.map((plan) => plan.groupId === editingRecheckGroupId
        ? {
          ...plan,
          question: recheckPlanDraft.question.trim(),
          format: recheckPlanDraft.format.trim() || plan.format,
          checkFor: recheckPlanDraft.checkFor.trim() || plan.checkFor,
        }
        : plan),
    }));
    setEditingRecheckGroupId(null);
  };
  const removeRecheckPlan = (groupId: string) => {
    setRecheckPlanOverrides((current) => ({
      ...current,
      [selectedSubject]: editableRecheckPlans.filter((plan) => plan.groupId !== groupId),
    }));
    if (editingRecheckGroupId === groupId) setEditingRecheckGroupId(null);
  };
  const finishRecheckDelivery = (backScreen = "recheck-deliver") => {
    setRecheckScanBackScreen(backScreen);
    setScreen("recheck-scan");
  };
  const finishRecheckScan = () => {
    setRecheckStates((current) => ({ ...current, [selectedSubject]: { prepared: true, scanned: true } }));
    setScreen("recheck-results");
  };
  const beginReviewEdit = (sample: ReviewSample) => {
    setEditingReviewId(sample.id);
    setReviewDraft(reviewAnswerEdits[sample.id] ?? sample.answer);
  };
  const saveReviewEdit = () => {
    if (!editingReviewId || !reviewDraft.trim()) return;
    setReviewAnswerEdits((current) => ({ ...current, [editingReviewId]: reviewDraft.trim() }));
    setEditingReviewId(null);
  };
  const approveReviewAnswer = (sampleId: string) => {
    setApprovedReviewAnswers((current) => ({ ...current, [sampleId]: true }));
    if (editingReviewId === sampleId) setEditingReviewId(null);
  };

  if (!loggedIn) {
    return <TeacherLogin locale={locale} onLogin={onLogin} />;
  }

  if (screen === "home") {
    return (
      <Screen>
        {offline && <OfflineNotice locale={locale} />}
        <section className="teacher-profile">
          <div className="teacher-avatar">SP</div>
          <div className="teacher-profile-main">
            <small>{ui.teacherId}</small>
            <h2>Sunita Patil</h2>
          <p><School size={12} /> {tr.schoolName}</p>
          </div>
          <span className="class-pill">5th<br /><small>{ui.classStandard}</small></span>
        </section>
        <div className="dashboard-greeting">
          <p className="tiny-label">{ui.todayLabel}</p>
          <h3>{ui.dashboardQuestion}</h3>
          <p>{ui.dashboardHint}</p>
        </div>
        <div className="section-title">
          <span>{ui.subjectSection}</span>
          <small>{ui.selectOne}</small>
        </div>
        <div className="subject-grid">
          <SubjectCard icon={<BookOpen size={18} />} color="rose" {...subjectCopy.marathi} status={getSubjectStatus("marathi")} completed={isSubjectLoopComplete("marathi")} locale={locale} onClick={() => openSubject("marathi")} />
          <SubjectCard icon={<Languages size={18} />} color="indigo" {...subjectCopy.english} status={getSubjectStatus("english")} completed={isSubjectLoopComplete("english")} locale={locale} onClick={() => openSubject("english")} />
          <SubjectCard icon={<Languages size={18} />} color="amber" {...subjectCopy.hindi} status={getSubjectStatus("hindi")} completed={isSubjectLoopComplete("hindi")} locale={locale} onClick={() => openSubject("hindi")} />
          <SubjectCard icon={<Calculator size={18} />} color="teal" {...subjectCopy.mathematics} status={getSubjectStatus("mathematics")} completed={isSubjectLoopComplete("mathematics")} locale={locale} onClick={() => openSubject("mathematics")} />
          <SubjectCard icon={<Leaf size={18} />} color="green" {...subjectCopy.evs1} status={getSubjectStatus("evs-1")} completed={isSubjectLoopComplete("evs-1")} locale={locale} onClick={() => openSubject("evs-1")} />
          <SubjectCard icon={<Leaf size={18} />} color="violet" {...subjectCopy.evs2} status={getSubjectStatus("evs-2")} completed={isSubjectLoopComplete("evs-2")} locale={locale} onClick={() => openSubject("evs-2")} />
        </div>
        <AppBottom active="home" tr={tr} onHome={() => setScreen("home")} onDiary={() => setScreen("teaching-diary")} onPrivate={() => setScreen(privateUnlocked ? "private-insights" : "private-pin")} onReminders={() => setScreen("reminders")} />
      </Screen>
    );
  }

  if (screen === "subject-workspace") {
    const preparedCheck = getPreparedCheck(selectedSubject);
    const supportTask = getSupportTask(selectedSubject);
    const draftStatus = getDraftStatus(selectedSubject);
    const prepareComplete = Boolean(preparedCheck || supportTask);
    const reviewComplete = Boolean(supportTask);
    const supportComplete = isDetailedSubject ? allDetailedActionGroupsPlanned : Boolean(supportTask);
    const topic = preparedCheck ?? supportTask;
    return (
      <Screen>
        <ScreenHeader title={ui.subjectWorkspace} onBack={() => setScreen("home")} onHome={() => setScreen("home")} />
        <div className="subject-workspace-head">
          <span><BookOpen size={18} /></span>
          <div>
            <small>{ui.workspaceToday}</small>
            <h2>{selectedLesson.subject}</h2>
            <p>{topic ? topic.lesson : ui.recordPrompt}</p>
          </div>
        </div>
        <div className="subject-flow-heading">
          <small>{ui.lessonWorkflow}</small>
          <p>{ui.lessonWorkflowHint}</p>
        </div>
        <div className="subject-workflow-list">
          <SubjectWorkflowCard
            number="1"
            icon={<BookOpen size={17} />}
            title={ui.prepare}
            note={prepareComplete ? ui.prepareDone : draftStatus ?? ui.prepareDefault}
            state={prepareComplete ? "done" : "current"}
            action={prepareComplete ? ui.completed : draftStatus ? ui.resume : ui.start}
            locale={locale}
            onClick={prepareComplete ? undefined : openPreparation}
          />
          <SubjectWorkflowCard
            number="2"
            icon={<Camera size={17} />}
            title={ui.review}
            note={reviewComplete ? ui.reviewDone : preparedCheck ? ui.reviewCurrent : ui.reviewDefault}
            state={reviewComplete ? "done" : preparedCheck ? "current" : "locked"}
            action={reviewComplete ? ui.completed : preparedCheck ? tr.scan : ui.locked}
            locale={locale}
            onClick={preparedCheck ? () => openResponseReview(preparedCheck) : undefined}
          />
          <SubjectWorkflowCard
            number="3"
            icon={<Lightbulb size={17} />}
            title={ui.support}
            note={supportTask ? supportComplete ? ui.supportDone : supportTask.insight : ui.supportDefault}
            state={supportTask ? supportComplete ? "done" : "current" : "locked"}
            action={supportTask ? supportComplete ? ui.completed : ui.planSupport : ui.locked}
            locale={locale}
            onClick={supportTask ? () => openSupportPlanning(supportTask) : undefined}
          />
          <SubjectWorkflowCard
            number="4"
            icon={<RefreshCw size={17} />}
            title={ui.recheck}
            note={recheckComplete ? ui.recheckDone : recheckPrepared ? ui.recheckReady : supportComplete ? ui.recheckCurrent : ui.recheckDefault}
            state={recheckComplete ? "done" : supportComplete ? "current" : "locked"}
            action={recheckComplete ? ui.viewResults : recheckPrepared ? ui.continue : supportComplete ? ui.recheck : ui.locked}
            locale={locale}
            onClick={supportComplete ? () => setScreen(recheckComplete ? "recheck-results" : recheckPrepared ? "recheck-deliver" : "recheck-setup") : undefined}
          />
        </div>
      </Screen>
    );
  }

  if (screen === "learner-history") {
    const profile = learnerHistoryProfile;
    const backScreen = learnerHistoryRequest?.backScreen ?? "private-insights";
    const recentChecks = profile.recentChecks ?? profile.timeline.slice(0, 3).map((item, index) => ({
      date: item.date,
      subject: item.check,
      score: Math.max(2, 4 - index),
      outOf: 5,
      note: item.issue,
      tone: item.tone,
    }));
    const latestCheck = recentChecks[0];
    const earlierCheck = recentChecks[recentChecks.length - 1];
    const latestPercent = Math.round((latestCheck.score / latestCheck.outOf) * 100);
    const earlierPercent = Math.round((earlierCheck.score / earlierCheck.outOf) * 100);
    const trendDifference = latestPercent - earlierPercent;
    return (
      <Screen>
        <ScreenHeader title={mediumLabel(locale, "Learner profile", "विद्यार्थी प्रोफाइल", "विद्यार्थी प्रोफाइल")} onBack={() => setScreen(backScreen)} onHome={() => setScreen("home")} />
        <div className="learner-profile-card">
          <div className="learner-profile-avatar">{profile.name.split(" ").map((part) => part[0]).slice(0, 2).join("")}</div>
          <div>
            <small>{mediumLabel(locale, "PRIVATE TEACHER VIEW", "खाजगी शिक्षक दृश्य", "निजी शिक्षक दृश्य")}</small>
            <h2>{profile.name}</h2>
            <p>{mediumLabel(locale, "Roll", "हजेरी क्र.", "रोल")} {profile.roll} · {profile.studentId}</p>
          </div>
          <LockKeyhole size={16} />
        </div>

        <div className="learner-ai-note">
          <span><Sparkles size={15} /></span>
          <div>
            <small>{mediumLabel(locale, "AI SNAPSHOT · TEACHER REVIEW", "AI झटपट निरीक्षण · शिक्षक तपासणी", "AI त्वरित संकेत · शिक्षक जांच")}</small>
            <strong>{profile.currentSignal}</strong>
            <p>{profile.privateNote}</p>
          </div>
        </div>

        <div className="learner-section-heading learner-recent-heading">
          <small>{mediumLabel(locale, "RECENT CHECKS", "अलीकडील तपासण्या", "हाल की जांच")}</small>
          <strong>{mediumLabel(locale, "What changed across the last few checks", "मागील काही तपासण्यांत काय बदलले", "पिछली कुछ जांचों में क्या बदला")}</strong>
        </div>
        <div className="learner-trend-card">
          <div className="learner-trend-top">
            <div>
              <small>{mediumLabel(locale, "CHECK TREND", "तपासणी ट्रेंड", "जांच ट्रेंड")}</small>
              <strong>{latestCheck.score}/{latestCheck.outOf} <span>{mediumLabel(locale, "latest score", "अलीकडील गुण", "हाल का स्कोर")}</span></strong>
            </div>
            <Badge color={trendDifference < 0 ? "amber" : "teal"}>{trendDifference > 0 ? "+" : ""}{trendDifference}%</Badge>
          </div>
          <div className="learner-trend-chart" aria-label={mediumLabel(locale, "Recent learning-check score chart", "अलीकडील तपासणी गुण तक्ता", "हाल की जांच स्कोर चार्ट")}>
            {recentChecks.slice().reverse().map((check) => (
              <div className="learner-trend-column" key={`${check.date}-${check.subject}`}>
                <div className="learner-trend-track"><span className={check.tone} style={{ height: `${Math.round((check.score / check.outOf) * 100)}%` }} /></div>
                <b>{check.score}/{check.outOf}</b>
                <small>{check.date}</small>
              </div>
            ))}
          </div>
          <div className="learner-check-list">
            {recentChecks.map((check) => (
              <div key={`${check.date}-${check.subject}`}>
                <span className={`history-dot ${check.tone}`} />
                <p><strong>{check.subject}</strong><small>{check.note}</small></p>
              </div>
            ))}
          </div>
        </div>

        <div className="learner-context-row">
          <div><small>{mediumLabel(locale, "CURRENT LESSON", "सध्याचा धडा", "वर्तमान पाठ")}</small><strong>{profile.lesson}</strong></div>
          <div><small>{mediumLabel(locale, "CURRENT GROUP", "सध्याचा गट", "वर्तमान समूह")}</small><strong>{profile.groupTitle}</strong></div>
        </div>

        <div className="learner-signal-grid">
          <div className="learner-signal-card">
            <span className="learner-signal-icon teal"><TrendingUp size={15} /></span>
            <small>{mediumLabel(locale, "LONGITUDINAL ANALYSIS", "काळानुसार विश्लेषण", "समय के साथ विश्लेषण")}</small>
            <strong>{trendDifference < 0
              ? mediumLabel(locale, "A narrow dip, not a broad decline", "नेमकी घसरण; सर्वच बाबतीत घट नाही", "सीमित गिरावट; व्यापक कमी नहीं")
              : mediumLabel(locale, "A small pattern to keep watching", "पुढे लक्ष ठेवण्यासारखा नमुना", "आगे ध्यान रखने वाला पैटर्न")}</strong>
            <p>{profile.longitudinal ?? profile.privateNote}</p>
          </div>
          <div className="learner-signal-card">
            <span className="learner-signal-icon amber"><CalendarDays size={15} /></span>
            <small>{mediumLabel(locale, "ATTENDANCE SIGNAL", "उपस्थिती संकेत", "उपस्थिति संकेत")}</small>
            <strong>{profile.attendance?.rate ?? "92%"} · {profile.attendance?.missed ?? mediumLabel(locale, "Check attendance context", "उपस्थिती संदर्भ तपासा", "उपस्थिति संदर्भ जांचें")}</strong>
            <p>{profile.attendance?.insight ?? mediumLabel(locale, "Check whether missed practice overlaps with the current gap before planning support.", "मदत ठरवण्याआधी चुकलेला सराव आणि सध्याची अडचण जुळते का ते तपासा.", "सहायता तय करने से पहले जांचें कि छूटा अभ्यास वर्तमान कठिनाई से मेल खाता है या नहीं.")}</p>
          </div>
        </div>

        <div className="learner-section-heading">
          <small>{mediumLabel(locale, "LEARNING SUMMARY", "शिकण्याचा सारांश", "सीखने का सारांश")}</small>
          <strong>{mediumLabel(locale, "Keep strengths visible while planning support", "मदत ठरवताना ताकदीही लक्षात ठेवा", "सहायता तय करते समय ताकत भी ध्यान रखें")}</strong>
        </div>
        <div className="learner-summary-grid">
          <div className="learner-strength-card">
            <div>
              <small>{mediumLabel(locale, "STRENGTHS", "ताकदी", "ताकत")}</small>
              <strong>{mediumLabel(locale, "Build from what is working", "जे जमत आहे त्यावर पुढे जा", "जो अच्छा है उसी से आगे बढ़ें")}</strong>
            </div>
            <ul>
              {profile.strengths.map((strength) => <li key={strength}><Check size={12} /> {strength}</li>)}
            </ul>
          </div>
          <div className="learner-focus-card">
            <small>{mediumLabel(locale, "FOCUS NEXT", "पुढील लक्ष", "अगला ध्यान")}</small>
            <strong>{profile.groupTitle}</strong>
            <p>{profile.supportNeed}</p>
          </div>
        </div>

        <div className="learner-next-move">
          <small>{mediumLabel(locale, "SUGGESTED 1:1 MOVE", "सुचवलेली १:१ कृती", "सुझाई १:१ कार्रवाई")}</small>
          <strong>{profile.recommendedMove}</strong>
          <p>{mediumLabel(locale, "Keep this as a short, supportive check. Revisit the profile after the next response.", "ही छोटी आणि मदतीची तपासणी ठेवा. पुढील उत्तरानंतर प्रोफाइल पुन्हा पाहा.", "इसे छोटी और सहायक जांच रखें। अगले उत्तर के बाद प्रोफाइल फिर देखें.")}</p>
        </div>

        <div className="learner-history-actions">
          <button type="button" className="execute-now" onClick={() => planLearnerSupport(profile)}><Lightbulb size={14} /> {mediumLabel(locale, "Plan 1:1 support", "१:१ मदत ठरवा", "१:१ सहायता योजना")}</button>
          <button type="button" onClick={() => addLearnerReminder(profile)}><Bell size={14} /> {mediumLabel(locale, "Add reminder", "स्मरणपत्र जोडा", "रिमाइंडर जोड़ें")}</button>
        </div>
        <div className="private-boundary-note compact">
          <ShieldCheck size={14} />
          <p>{mediumLabel(locale, "This history stays private to the teacher. Use it for support, not labelling.", "हा इतिहास शिक्षकापुरताच खाजगी राहतो. मदतीसाठी वापरा, ठप्पा लावण्यासाठी नाही.", "यह इतिहास शिक्षक तक निजी रहता है। सहायता के लिए उपयोग करें, ठप्पा लगाने के लिए नहीं.")}</p>
        </div>
      </Screen>
    );
  }

  if (screen === "learner-support-plan") {
    const profile = learnerHistoryProfile;
    const supportSteps = mediumLabel(
      locale,
      [
        { time: "0–1", title: "Lay out four picture cards", text: "Use: plant the sapling → water it → give shade → observe growth.", color: "indigo" },
        { time: "1–3", title: "Aditi arranges and retells", text: "Ask her to place the cards in order and say first, next, then and finally.", color: "teal" },
        { time: "3–5", title: "Give one fresh check", text: "Mix the cards once more. Ask what changed and why watering cannot come before planting.", color: "amber" },
      ],
      [
        { time: "०–१", title: "चार चित्र कार्ड समोर ठेवा", text: "क्रम: रोप लावा → पाणी द्या → सावली द्या → वाढ पहा.", color: "indigo" },
        { time: "१–३", title: "Aditi क्रम लावून सांगते", text: "तिला कार्ड क्रमाने ठेवून आधी, नंतर, मग आणि शेवटी असे तोंडी सांगू द्या.", color: "teal" },
        { time: "३–५", title: "एक नवा प्रश्न तपासा", text: "कार्ड पुन्हा मिसळा. काय बदलले आणि रोप लावण्याआधी पाणी का देता येत नाही ते विचारा.", color: "amber" },
      ],
      [
        { time: "०–१", title: "चार चित्र कार्ड सामने रखें", text: "क्रम: पौधा लगाओ → पानी दो → छाया दो → बढ़ना देखो.", color: "indigo" },
        { time: "१–३", title: "Aditi क्रम लगाकर सुनाती है", text: "कार्ड क्रम में रखवाकर पहले, फिर, उसके बाद और अंत में बोलने दें.", color: "teal" },
        { time: "३–५", title: "एक नया प्रश्न जांचें", text: "कार्ड फिर मिलाएं। पूछें क्या बदला और पौधा लगाने से पहले पानी क्यों नहीं दे सकते.", color: "amber" },
      ],
    );
    const materials = mediumLabel(
      locale,
      ["4 illustrated event cards", "Notebook or slate", "One fresh ordering question"],
      ["४ चित्र घटना कार्ड", "वही किंवा पाटी", "एक नवा घटनाक्रम प्रश्न"],
      ["४ चित्र घटना कार्ड", "कॉपी या स्लेट", "एक नया घटनाक्रम प्रश्न"],
    );
    return (
      <Screen>
        <ScreenHeader title={mediumLabel(locale, "1:1 support plan", "१:१ मदत योजना", "१:१ सहायता योजना")} onBack={() => setScreen("learner-history")} onHome={() => setScreen("home")} />
        <div className="plan-teacher-brief learner-support-brief">
          <small>{mediumLabel(locale, "5 MIN · INDIVIDUAL CATCH-UP", "५ मिनिटे · वैयक्तिक उजळणी", "५ मिनट · व्यक्तिगत दोहराव")}</small>
          <strong>{profile.name} · {mediumLabel(locale, "sequence-card bridge", "घटनाक्रम कार्ड पूल", "घटनाक्रम कार्ड पुल")}</strong>
          <p>{mediumLabel(locale, "Use one small catch-up before deciding whether the latest gap needs more support.", "नवीन अडचणीला अधिक मदत हवी का हे ठरवण्याआधी एक छोटी उजळणी घ्या.", "नई कठिनाई को अधिक सहायता चाहिए या नहीं तय करने से पहले छोटा दोहराव लें.")}</p>
        </div>
        <div className="activity-preview-card">
          <small>{mediumLabel(locale, "KEEP READY", "तयार ठेवा", "तैयार रखें")}</small>
          <strong>{mediumLabel(locale, "A simple picture-card retell", "सोपे चित्र-कार्ड पुनर्कथन", "सरल चित्र-कार्ड पुनर्कथन")}</strong>
          <div>{materials.map((material) => <span key={material}><Check size={11} /> {material}</span>)}</div>
        </div>
        <div className="plan-step-heading">
          <small>{mediumLabel(locale, "STEP BY STEP", "कृती क्रम", "चरण")}</small>
          <strong>{mediumLabel(locale, "Keep it short and supportive", "कृती छोटी आणि मदतीची ठेवा", "इसे छोटा और सहायक रखें")}</strong>
        </div>
        {supportSteps.map((item) => <TimelineItem key={item.time} {...item} />)}
        <div className="plan-output-card">
          <small>{mediumLabel(locale, "WHAT MARG WILL SAVE", "MARG काय जतन करेल", "MARG क्या सहेजेगा")}</small>
          <strong>{mediumLabel(locale, "Did Aditi independently place all four events in order after the catch-up?", "उजळणीनंतर Aditi ने चारही घटना स्वतंत्रपणे क्रमाने लावल्या का?", "दोहराव के बाद Aditi ने चारों घटनाएं खुद सही क्रम में लगाईं या नहीं?")}</strong>
          <p>{mediumLabel(locale, "The next profile view will compare this response with the original gap.", "पुढील प्रोफाइलमध्ये हे उत्तर मूळ अडचणीशी तुलना केले जाईल.", "अगली प्रोफाइल में इस उत्तर की मूल कठिनाई से तुलना होगी.")}</p>
        </div>
        <PrimaryButton onClick={() => addLearnerReminder(profile)}><Bell size={15} /> {mediumLabel(locale, "Add reminder for tomorrow", "उद्यासाठी स्मरणपत्र जोडा", "कल के लिए रिमाइंडर जोड़ें")}</PrimaryButton>
        <button type="button" className="secondary-action" onClick={() => setScreen("learner-history")}><ArrowLeft size={14} /> {mediumLabel(locale, "Return to Aditi's profile", "Aditi च्या प्रोफाइलवर परत जा", "Aditi की प्रोफाइल पर लौटें")}</button>
      </Screen>
    );
  }

  if (screen === "private-pin") {
    return (
      <Screen>
        <ScreenHeader title={ui.privateInsights} onBack={() => setScreen("home")} onHome={() => setScreen("home")} />
        <div className="private-lock-card">
          <div className="private-lock-orb"><LockKeyhole size={24} /></div>
          <small>{mediumLabel(locale, "TEACHER-ONLY SPACE", "फक्त शिक्षकांसाठी", "केवल शिक्षक के लिए")}</small>
          <h2>{mediumLabel(locale, "Enter your 4-digit PIN", "तुमचा ४ अंकी PIN टाका", "अपना ४ अंकी PIN डालें")}</h2>
          <p>{mediumLabel(locale, "Private insights include named learner signals and teacher reflections. They are not shown to students or cluster dashboards.", "खाजगी निरीक्षणांत विद्यार्थ्यांची नावे आणि शिक्षक चिंतन असते. हे विद्यार्थी किंवा क्लस्टर डॅशबोर्डला दिसत नाही.", "निजी संकेतों में विद्यार्थी नाम और शिक्षक चिंतन होता है। ये विद्यार्थी या क्लस्टर डैशबोर्ड को नहीं दिखते.")}</p>
          <div className="pin-boxes">
            {privatePin.padEnd(4, " ").slice(0, 4).split("").map((digit, index) => <span key={`${digit}-${index}`}>{digit.trim() ? "•" : ""}</span>)}
          </div>
          <div className="pin-keypad" aria-label="Private insights PIN keypad">
            {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((digit) => <button type="button" key={digit} onClick={() => setPrivatePin((current) => `${current}${digit}`.slice(-4))}>{digit}</button>)}
            <button type="button" onClick={() => setPrivatePin("")}>{mediumLabel(locale, "Clear", "पुसा", "मिटाएं")}</button>
            <button type="button" onClick={() => setPrivatePin((current) => `${current}0`.slice(-4))}>0</button>
            <button type="button" onClick={() => setPrivatePin((current) => current.slice(0, -1))}>⌫</button>
          </div>
          <PrimaryButton onClick={() => {
            setPrivateUnlocked(true);
            setScreen("private-insights");
          }}><ShieldCheck size={16} /> {mediumLabel(locale, "Unlock private insights", "खाजगी निरीक्षणे उघडा", "निजी संकेत खोलें")}</PrimaryButton>
        </div>
      </Screen>
    );
  }

  if (screen === "private-insights") {
    return (
      <Screen>
        <ScreenHeader title={ui.privateInsights} onBack={() => setScreen("home")} onHome={() => setScreen("home")} />
        <div className="private-insight-hero">
          <ShieldCheck size={22} />
          <div><small>{mediumLabel(locale, "SECURE · SUNITA PATIL ONLY", "सुरक्षित · फक्त Sunita Patil", "सुरक्षित · केवल Sunita Patil")}</small><strong>{mediumLabel(locale, "AI notes that need teacher judgement", "शिक्षक निर्णय आवश्यक असलेली AI निरीक्षणे", "शिक्षक निर्णय मांगने वाले AI संकेत")}</strong><p>{mediumLabel(locale, "MARG highlights patterns. You decide what is true, fair and useful.", "MARG नमुने दाखवतो. खरे, न्याय्य आणि उपयोगी काय हे तुम्ही ठरवता.", "MARG पैटर्न दिखाता है। सही, निष्पक्ष और उपयोगी क्या है यह आप तय करते हैं.")}</p></div>
        </div>
        <div className="private-insight-list">
          <div className="private-insight-card">
            <span className="insight-tone amber"><CalendarDays size={15} /></span>
            <div>
              <small>{mediumLabel(locale, "ATTENDANCE-LINKED LEARNING GAP", "उपस्थितीशी जोडलेले अंतर", "उपस्थिति से जुड़ा सीखने का अंतर")}</small>
              <strong>{mediumLabel(locale, "4 sequence-group learners missed prerequisite practice.", "क्रम गटातील ४ विद्यार्थी आधीच्या सरावाला गैरहजर होते.", "क्रम समूह के ४ विद्यार्थी पहले अभ्यास में अनुपस्थित थे.")}</strong>
              <p>{mediumLabel(locale, "Aditi, Mihir, Sara and Aman were absent on 8 July when event ordering was practised. Try a 5-minute catch-up before treating it as a misconception.", "Aditi, Mihir, Sara आणि Aman ८ जुलैला घटनाक्रम सरावाला गैरहजर होते. गैरसमज मानण्याआधी ५ मिनिटांचा catch-up घ्या.", "Aditi, Mihir, Sara और Aman ८ जुलाई को घटना क्रम अभ्यास में अनुपस्थित थे। इसे गलतफहमी मानने से पहले ५ मिनट catch-up करें.")}</p>
              <div className="private-learner-links">
                {["02 Aditi", "18 Mihir", "31 Sara", "41 Aman"].map((learner) => (
                  <button type="button" key={learner} onClick={() => openLearnerHistory(learner, "private-insights", "mr-sequence", "marathi")}>{learner}</button>
                ))}
              </div>
              <button type="button" onClick={() => {
                setSelectedSubject("marathi");
                setSelectedPlanGroupId("mr-sequence");
                setGroupWorkflowMode("support");
                setScreen("constraints");
              }}>{mediumLabel(locale, "Plan catch-up", "catch-up ठरवा", "catch-up योजना")} <ArrowRight size={13} /></button>
            </div>
          </div>
          <div className="private-insight-card">
            <span className="insight-tone rose"><RefreshCw size={15} /></span>
            <div>
              <small>{mediumLabel(locale, "REPEATED PATTERN", "पुन्हा दिसणारा नमुना", "दोहराता पैटर्न")}</small>
              <strong>{mediumLabel(locale, "Vocabulary copying is repeating for Sanika and Irfan.", "Sanika आणि Irfan शब्दार्थाऐवजी शब्द कॉपी करतात.", "Sanika और Irfan अर्थ की जगह शब्द कॉपी कर रहे हैं.")}</strong>
              <p>{mediumLabel(locale, "Both read fluently, but copy the target word instead of explaining it. A quick oral meaning check may work better than more written questions.", "दोघेही वाचतात, पण अर्थ सांगण्याऐवजी शब्द कॉपी करतात. अधिक लिखित प्रश्नांपेक्षा तोंडी अर्थ तपासणी उपयोगी ठरेल.", "दोनों पढ़ते हैं, पर अर्थ बताने की जगह शब्द कॉपी करते हैं। ज्यादा लिखित प्रश्नों से बेहतर मौखिक अर्थ जांच हो सकती है.")}</p>
              <div className="private-learner-links">
                <button type="button" onClick={() => openLearnerHistory("30 Sanika", "private-insights", "mr-vocabulary", "marathi")}>30 Sanika</button>
                <button type="button" onClick={() => openLearnerHistory("12 Irfan", "private-insights", "mr-vocabulary", "marathi")}>12 Irfan</button>
              </div>
              <button type="button" onClick={() => {
                setSelectedSubject("marathi");
                setSelectedPlanGroupId("mr-vocabulary");
                setGroupWorkflowMode("support");
                setScreen("constraints");
              }}>{mediumLabel(locale, "Plan individual word check", "वैयक्तिक शब्द तपासणी ठरवा", "व्यक्तिगत शब्द जांच योजना")} <ArrowRight size={13} /></button>
            </div>
          </div>
          <div className="private-insight-card">
            <span className="insight-tone teal"><Lightbulb size={15} /></span>
            <div>
              <small>{mediumLabel(locale, "TEACHING REFLECTION", "शिक्षक चिंतन", "शिक्षक चिंतन")}</small>
              <strong>{mediumLabel(locale, "Your evidence-prompt routine improved inference answers.", "पुरावा विचारण्याच्या पद्धतीमुळे अनुमान उत्तरे सुधारली.", "प्रमाण पूछने की routine से अनुमान उत्तर सुधरे.")}</strong>
              <p>{mediumLabel(locale, "After the recheck, 8 of 11 evidence-group learners improved. Keep the “Which line tells you?” prompt for the next passage.", "पुनर्तपासणीनंतर पुरावा गटातील ११ पैकी ८ विद्यार्थी सुधारले. पुढच्या उताऱ्यात “कोणती ओळ सांगते?” हा prompt ठेवा.", "पुनर्जांच के बाद प्रमाण समूह के ११ में से ८ विद्यार्थी सुधरे। अगले पाठ में “कौन सी पंक्ति बताती है?” prompt रखें.")}</p>
              <button type="button" onClick={() => setScreen("teaching-diary")}>{mediumLabel(locale, "Open teaching diary", "अध्यापन दैनंदिनी उघडा", "शिक्षण डायरी खोलें")} <ArrowRight size={13} /></button>
            </div>
          </div>
        </div>
        <div className="private-boundary-note">
          <LockKeyhole size={15} />
          <p>{mediumLabel(locale, "Named insights stay in the teacher workspace. Headmaster views only aggregated trends unless you choose to share a case.", "नावासह निरीक्षणे शिक्षक कार्यक्षेत्रातच राहतात. तुम्ही केस शेअर केल्याशिवाय मुख्याध्यापकांना फक्त एकत्रित ट्रेंड दिसतात.", "नाम वाले संकेत शिक्षक कार्यक्षेत्र में ही रहते हैं। आप case साझा न करें तो प्रधानाध्यापक केवल aggregated trends देखते हैं.")}</p>
        </div>
        <AppBottom active="private" tr={tr} onHome={() => setScreen("home")} onDiary={() => setScreen("teaching-diary")} onPrivate={() => setScreen("private-insights")} onReminders={() => setScreen("reminders")} />
      </Screen>
    );
  }

  if (screen === "teaching-diary") {
    const selectedEntry = mediumDiaryEntries[selectedDiaryDay];
    return (
      <Screen>
        <ScreenHeader title={tr.diary} onBack={() => setScreen("home")} />
        <div className="diary-intro">
          <div>
            <small>{mediumLabel(locale, "CLASS 5 · JUNE 2026", "इयत्ता ५ वी · जून २०२६", "कक्षा ५ · जून २०२६")}</small>
            <strong>{ui.teachingDiaryIntro}</strong>
            <p>{ui.teachingDiaryHint}</p>
          </div>
          <CalendarDays size={21} />
        </div>
        <div className="calendar-card">
          <div className="calendar-month">
            <button type="button" aria-label={mediumLabel(locale, "Previous month", "मागील महिना", "पिछला महीना")} disabled><ArrowLeft size={15} /></button>
            <strong>{ui.june} 2026</strong>
            <button type="button" aria-label={mediumLabel(locale, "Next month", "पुढील महिना", "अगला महीना")} disabled><ArrowRight size={15} /></button>
          </div>
          <div className="calendar-grid calendar-weekdays">
            {mediumLabel(locale, ["M", "T", "W", "T", "F", "S", "S"], ["सो", "मं", "बु", "गु", "शु", "श", "र"], ["सो", "मं", "बु", "गु", "शु", "श", "र"]).map((day, index) => <span key={`${day}-${index}`}>{day}</span>)}
          </div>
          <div className="calendar-grid calendar-days">
            {Array.from({ length: 30 }).map((_, index) => {
              const day = index + 1;
              const entry = mediumDiaryEntries[day];
              return (
                <button
                  type="button"
                  key={day}
                  className={cx(entry && "recorded", selectedDiaryDay === day && "selected")}
                  onClick={() => entry && setSelectedDiaryDay(day)}
                  aria-label={entry
                    ? mediumLabel(locale, `Open teaching diary for ${entry.dateLabel}`, `${entry.dateLabel} ची अध्यापन दैनंदिनी उघडा`, `${entry.dateLabel} की शिक्षण डायरी खोलें`)
                    : mediumLabel(locale, `${day} June 2026 · no entry`, `${day} जून 2026 · नोंद नाही`, `${day} जून 2026 · कोई रिकॉर्ड नहीं`)}
                  disabled={!entry}
                >
                  {day}
                  {entry && <span />}
                </button>
              );
            })}
          </div>
          <div className="calendar-key"><span /><small>{ui.lessonRecordAvailable}</small></div>
        </div>
        <div className="diary-day-heading">
          <div><small>{selectedEntry.dateLabel}</small><strong>{selectedEntry.summary}</strong></div>
          <Badge color="teal">{tr.synced}</Badge>
        </div>
        <div className="diary-lesson-list">
          {selectedEntry.lessons.map((lesson) => (
            <div className="diary-lesson" key={`${lesson.subject}-${lesson.lesson}`}>
              <div className="diary-lesson-top"><small>{lesson.subject}</small><Badge color="teal">{lesson.status}</Badge></div>
              <strong>{lesson.lesson}</strong>
              <p>{lesson.focus}</p>
              <span><FileText size={12} /> {lesson.capture}</span>
            </div>
          ))}
        </div>
        <AppBottom active="diary" tr={tr} onHome={() => setScreen("home")} onDiary={() => setScreen("teaching-diary")} onPrivate={() => setScreen(privateUnlocked ? "private-insights" : "private-pin")} onReminders={() => setScreen("reminders")} />
      </Screen>
    );
  }

  if (screen === "reminders") {
    const upcomingReminders = remediationReminders.filter((reminder) => reminder.status === "upcoming");
    const completedReminders = remediationReminders.filter((reminder) => reminder.status === "done");
    return (
      <Screen>
        <ScreenHeader title={tr.reminders} onBack={() => setScreen("home")} onHome={() => setScreen("home")} />
        <div className="reminder-hero">
          <span><Bell size={18} /></span>
          <div>
            <small>{mediumLabel(locale, "REMEDIATION FOLLOW-UPS", "मदत कृतींची स्मरणपत्रे", "सहायता कार्य के रिमाइंडर")}</small>
            <strong>{mediumLabel(locale, `${upcomingReminders.length} support plans are scheduled`, `${upcomingReminders.length} मदत कृती नियोजित आहेत`, `${upcomingReminders.length} सहायता योजनाएं तय हैं`)}</strong>
            <p>{mediumLabel(locale, "Plans you schedule while supporting a group appear here.", "गटासाठी नंतरची कृती ठरवल्यावर ती येथे दिसते.", "समूह के लिए बाद की योजना तय करने पर वह यहां दिखती है.")}</p>
          </div>
        </div>
        <div className="reminder-section-heading">
          <small>{mediumLabel(locale, "UPCOMING", "आगामी", "आगामी")}</small>
          <Badge color="teal">{upcomingReminders.length}</Badge>
        </div>
        <div className="reminder-list">
          {upcomingReminders.map((reminder) => (
            <div className="reminder-card" key={reminder.id}>
              <span className={`reminder-tone ${reminder.tone}`}><CalendarDays size={15} /></span>
              <div>
                <small>{reminderText(locale, reminder.slot)}</small>
                <strong>{reminderText(locale, reminder.groupTitle)}</strong>
                <p>{reminderText(locale, reminder.subject)} · {reminderText(locale, reminder.lesson)}</p>
                <em>{reminder.learners} {mediumLabel(locale, "learners", "विद्यार्थी", "विद्यार्थी")} · {reminderText(locale, reminder.actionTitle)}</em>
                <div className="reminder-actions">
                  <button type="button" onClick={() => {
                    setSelectedSubject(reminder.subjectId);
                    setSelectedPlanGroupId(reminder.groupId);
                    setGroupWorkflowMode("support");
                    setScreen("constraints");
                  }}>{mediumLabel(locale, "Open plan", "कृती उघडा", "योजना खोलें")} <ArrowRight size={12} /></button>
                  <button type="button" onClick={() => setRemediationReminders((current) => current.map((item) => item.id === reminder.id ? { ...item, status: "done" } : item))}><Check size={12} /> {mediumLabel(locale, "Done", "पूर्ण", "पूरा")}</button>
                </div>
              </div>
            </div>
          ))}
        </div>
        {completedReminders.length > 0 && (
          <>
            <div className="reminder-section-heading completed">
              <small>{mediumLabel(locale, "COMPLETED", "पूर्ण", "पूर्ण")}</small>
              <Badge color="teal">{completedReminders.length}</Badge>
            </div>
            <div className="reminder-list compact">
              {completedReminders.map((reminder) => (
                <div className="reminder-card completed" key={reminder.id}>
                  <span className="reminder-tone teal"><CheckCircle2 size={15} /></span>
                  <div><small>{reminderText(locale, reminder.slot)}</small><strong>{reminderText(locale, reminder.groupTitle)}</strong><p>{reminderText(locale, reminder.subject)}</p></div>
                </div>
              ))}
            </div>
          </>
        )}
        <AppBottom active="reminders" tr={tr} onHome={() => setScreen("home")} onDiary={() => setScreen("teaching-diary")} onPrivate={() => setScreen(privateUnlocked ? "private-insights" : "private-pin")} onReminders={() => setScreen("reminders")} />
      </Screen>
    );
  }

  if (screen === "capture") {
    return (
      <Screen>
        <ScreenHeader title={ui.captureTitle} onBack={() => setScreen("subject-workspace")} onHome={() => setScreen("home")} />
        <Progress current={1} locale={locale} />
        <WorkflowContext subject={selectedLesson.subject} lesson={selectedDraft.resumeAt === "capture" ? undefined : selectedLesson.lesson} locale={locale} />
        {selectedDraft.resumeAt !== "capture" && (
          <div className="resume-work">
            <div><small>{ui.evidenceSaved}</small><strong>{ui.evidenceDone}</strong><p>{mediumLabel(locale, "Continue from", "पुढे चालू ठेवा:", "जारी रखें:")} {workflowStepNames[selectedDraft.resumeAt].toLowerCase()}, {ui.reviewEvidence}</p></div>
            <div><button type="button" onClick={() => setScreen(selectedDraft.resumeAt)}>{ui.resume} {workflowStepNames[selectedDraft.resumeAt]} <ArrowRight size={13} /></button><button type="button" onClick={startFreshCapture}>{mediumLabel(locale, "Start fresh", "नवीन सुरू करा", "नया शुरू करें")}</button></div>
          </div>
        )}
        {hasCapturedEvidence && <EvidenceSummary evidence={capturedEvidence} ui={ui} locale={locale} />}
        <p className="screen-intro">{ui.screenIntro}</p>
        <div className="capture-modes">
          <ModeButton active={captureMode === "voice"} icon={<Mic size={20} />} label={ui.speak} onClick={() => setCaptureMode("voice")} />
          <ModeButton active={captureMode === "board"} icon={<Camera size={20} />} label={ui.blackboard} onClick={() => setCaptureMode("board")} />
          <ModeButton active={captureMode === "type"} icon={<Pencil size={20} />} label={ui.type} onClick={() => setCaptureMode("type")} />
        </div>
        <div className="voice-card">
          {captureMode === "voice" ? (
            capturedEvidence.voice ? (
              <>
                <button type="button" className="pulse-mic captured" onClick={clearVoiceNote} aria-label="Record voice note again"><Check size={25} /></button>
                <strong>{ui.voiceTranscribed} · {ui.mediumTab}</strong>
                <p>{selectedLesson.voiceNote}</p>
                <div className="audio-wave">{Array.from({ length: 18 }).map((_, index) => <span key={index} style={{ height: `${12 + ((index * 11) % 24)}px` }} />)}</div>
                <button className="recapture-link" type="button" onClick={clearVoiceNote}><RefreshCw size={13} /> {ui.recordAgain}</button>
              </>
            ) : (
              <div className="capture-empty">
                <button type="button" className="pulse-mic" onClick={captureVoiceNote} aria-label="Start voice recording"><Mic size={26} /></button>
                <strong>{ui.tapRecord}</strong>
                <p>{ui.speakNaturally}</p>
                <small><Mic size={13} /> {mediumLabel(locale, "Tap the microphone to start", "सुरू करण्यासाठी माइकवर टॅप करा", "शुरू करने के लिए माइक पर टैप करें")}</small>
              </div>
            )
          ) : captureMode === "board" ? (
            capturedEvidence.board ? (
              <BoardPhoto lesson={selectedLesson} onRecapture={clearBlackboard} locale={locale} />
            ) : (
              <div className="capture-empty">
                <div className="capture-empty-icon"><Camera size={27} /></div>
                <strong>{ui.captureBoard}</strong>
                <p>{ui.boardHint}</p>
                <button className="capture-evidence-button" type="button" onClick={captureBlackboard}><Camera size={15} /> {ui.captureBoardButton}</button>
              </div>
            )
          ) : (
            <div className="type-capture">
              <strong>{ui.typeTitle}</strong>
              <p>{ui.typeHint}</p>
              <textarea
                rows={7}
                placeholder={ui.typePlaceholder}
                value={typedLessonNote}
                onClick={fillTypedLessonNote}
                onChange={(event) => updateTypedLessonNote(event.target.value)}
              />
              <small>{capturedEvidence.type ? <><Check size={13} /> {ui.noteReady}</> : ui.tapBox}</small>
            </div>
          )}
        </div>
        <PrimaryButton disabled={!hasCapturedEvidence} onClick={analyzeLesson}>{ui.analyzeLesson} <Sparkles size={16} /></PrimaryButton>
      </Screen>
    );
  }

  if (screen === "lesson-map") {
    return (
      <Screen>
        <ScreenHeader title={ui.aiMapping} onBack={() => setScreen("capture")} onHome={() => setScreen("home")} />
        <Progress current={2} locale={locale} />
        <WorkflowContext subject={selectedLesson.subject} lesson={selectedLesson.lesson} locale={locale} />
        <div className="ai-banner"><Sparkles size={18} /><div><strong>{ui.likelyMatch}</strong><p>{ui.mappingHint}</p></div></div>
        {isEditingLesson ? (
          <div className="mapping-editor">
            <div className="editor-heading">
              <div><small>{ui.teacherReview}</small><strong>{ui.correctDetails}</strong></div>
              <button type="button" onClick={() => setIsEditingLesson(false)} aria-label="Cancel lesson editing"><X size={15} /></button>
            </div>
            <label>
              <span>{ui.chooseLesson}</span>
              <select value={lessonDraft.lesson} onChange={(event) => setLessonDraft({ ...lessonDraft, lesson: event.target.value })}>
                {mediumAlternatives[selectedSubject].map((lesson) => <option key={lesson}>{lesson}</option>)}
              </select>
            </label>
            <label>
              <span>{ui.competencies}</span>
              <textarea value={lessonDraft.focus} onChange={(event) => setLessonDraft({ ...lessonDraft, focus: event.target.value })} rows={2} />
            </label>
            <label>
              <span>{ui.methodObserved}</span>
              <textarea value={lessonDraft.method} onChange={(event) => setLessonDraft({ ...lessonDraft, method: event.target.value })} rows={2} />
            </label>
            <label>
              <span>{ui.outcomes}</span>
              <textarea value={lessonDraft.outcomes} onChange={(event) => setLessonDraft({ ...lessonDraft, outcomes: event.target.value })} rows={2} />
            </label>
            <button className="save-mapping" type="button" onClick={saveLessonEdit}><Check size={15} /> {ui.saveCorrected}</button>
          </div>
        ) : (
          <>
            <div className="textbook-card">
              <div className="book-cover"><BookOpen size={23} /></div>
              <div><small>{selectedLesson.subject} · {mediumLabel(locale, "CLASS 5", "इयत्ता ५ वी", "कक्षा ५")}</small><strong>{selectedLesson.lesson}</strong><p>{selectedLesson.focus}</p></div>
            </div>
            <KeyValue label={ui.methodObserved} value={selectedLesson.method} />
            <KeyValue label={ui.outcomes} value={selectedLesson.outcomes} />
            <button className="edit-mapping" type="button" onClick={beginLessonEdit}><Pencil size={14} /> {ui.editMapping}</button>
            <PrimaryButton onClick={confirmLessonMapping}>{tr.confirm} <Check size={16} /></PrimaryButton>
          </>
        )}
      </Screen>
    );
  }

  if (screen === "assessment") {
    return (
      <Screen>
        <ScreenHeader title={ui.createCheck} onBack={() => setScreen("lesson-map")} onHome={() => setScreen("home")} />
        <Progress current={3} locale={locale} />
        <WorkflowContext subject={selectedLesson.subject} lesson={selectedLesson.lesson} locale={locale} />
        <p className="screen-intro">{ui.balancedCheckIntro}</p>
        <div className="dimension-wheel">
          <div className="wheel-center"><ClipboardCheck size={23} /><strong>5</strong><small>{ui.dimensionsCovered}</small></div>
          {availableDimensions.map((dimension, index) => <span className={`wheel-dot d${index + 1}`} key={dimension.label}>{dimension.label}</span>)}
        </div>
        <PrimaryButton onClick={openGeneratedQuestions}><Sparkles size={16} /> {tr.generate}</PrimaryButton>
        <button className="secondary-action" onClick={openOwnQuestions}><Pencil size={16} /> {tr.ownQuestions}</button>
        <p className="muted-center">{ui.photoQuestionsHint}</p>
      </Screen>
    );
  }

  if (screen === "questions") {
    return (
      <Screen>
        <ScreenHeader title={questionMode === "generated" ? ui.generatedQuestions : ui.ownQuestionTitle} onBack={() => setScreen("assessment")} onHome={() => setScreen("home")} />
        <WorkflowContext subject={selectedLesson.subject} lesson={selectedLesson.lesson} locale={locale} />
        {questionMode === "own" && (
          <div className="question-composer">
            <div className="composer-heading"><Pencil size={15} /><div><strong>{ui.addQuestion}</strong><p>{ui.questionComposerHint}</p></div></div>
            <label>
              <span>{ui.question}</span>
              <textarea rows={3} placeholder={ui.questionPlaceholder} value={ownQuestionDraft.text} onChange={(event) => setOwnQuestionDraft({ ...ownQuestionDraft, text: event.target.value })} />
            </label>
            <div className="composer-fields">
              <label>
                <span>{ui.learningDimension}</span>
                <select value={ownQuestionDraft.dimension} onChange={(event) => setOwnQuestionDraft({ ...ownQuestionDraft, dimension: event.target.value })}>
                  {availableDimensions.map((dimension) => <option key={dimension.label}>{dimension.label}</option>)}
                </select>
              </label>
              <label>
                <span>{ui.answerFormat}</span>
                <select value={ownQuestionDraft.type} onChange={(event) => setOwnQuestionDraft({ ...ownQuestionDraft, type: event.target.value })}>
                  {answerFormats.map((format) => <option key={format}>{format}</option>)}
                </select>
              </label>
            </div>
            <button className="add-question" type="button" onClick={addOwnQuestion}><Plus size={15} /> {ui.addQuestionButton}</button>
          </div>
        )}
        <div className="sub-header">
          <span>{selectedQuestions.length} {selectedQuestions.length === 1 ? mediumLabel(locale, "question", "प्रश्न", "प्रश्न") : mediumLabel(locale, "questions", "प्रश्न", "प्रश्न")} · {mediumLabel(locale, "Est.", "अंदाजे", "लगभग")} {estimatedMinutes} {mediumLabel(locale, "minutes", "मिनिटे", "मिनट")}</span>
          <span className={cx("green-text", coveredDimensionCount < availableDimensions.length && "amber-text")}>
            {coveredDimensionCount === availableDimensions.length ? <Check size={13} /> : <AlertCircle size={13} />}
            {questionMode === "generated"
              ? coveredDimensionCount === availableDimensions.length ? ui.balancedCheck : `${coveredDimensionCount} / ${availableDimensions.length} ${ui.dimensionsCovered}`
              : `${coveredDimensionCount} ${ui.dimensionsTagged}`}
          </span>
        </div>
        <div className="question-list">
          {selectedQuestions.map((question) => (
            <div className={cx("question-card", editingQuestionId === question.id && "editing")} key={question.id}>
              <div className="question-meta">
                <span>{question.id}</span>
                <Badge color={question.color}>{question.dimension}</Badge>
                <div className="question-icons">
                  <button type="button" aria-label={`Edit ${question.id}`} onClick={() => beginQuestionEdit(question)}><Pencil size={13} /></button>
                  <button type="button" aria-label={`Remove ${question.id}`} onClick={() => removeQuestion(question.id)}><X size={13} /></button>
                </div>
              </div>
              {editingQuestionId === question.id ? (
                <div className="question-inline-editor">
                  <textarea aria-label={`Question text for ${question.id}`} rows={3} value={questionDraft.text} onChange={(event) => setQuestionDraft({ ...questionDraft, text: event.target.value })} />
                  <div>
                    <select aria-label={`Learning dimension for ${question.id}`} value={questionDraft.dimension} onChange={(event) => setQuestionDraft({ ...questionDraft, dimension: event.target.value })}>
                      {availableDimensions.map((dimension) => <option key={dimension.label}>{dimension.label}</option>)}
                    </select>
                    <select aria-label={`Answer format for ${question.id}`} value={questionDraft.type} onChange={(event) => setQuestionDraft({ ...questionDraft, type: event.target.value })}>
                      {!answerFormats.includes(questionDraft.type) && <option>{questionDraft.type}</option>}
                      {answerFormats.map((format) => <option key={format}>{format}</option>)}
                    </select>
                  </div>
                  <div className="inline-actions">
                    <button type="button" onClick={() => setEditingQuestionId(null)}>{mediumLabel(locale, "Cancel", "रद्द", "रद्द")}</button>
                    <button type="button" onClick={saveQuestionEdit}><Check size={13} /> {mediumLabel(locale, "Save changes", "बदल जतन करा", "बदलाव सहेजें")}</button>
                  </div>
                </div>
              ) : (
                <><p>{question.text}</p><small>{question.type}</small></>
              )}
            </div>
          ))}
        </div>
        {selectedQuestions.length > 0 ? (
          <PrimaryButton onClick={() => setScreen("delivery")}>{questionMode === "generated" ? tr.approve : ui.saveQuestionPaper} <Check size={16} /></PrimaryButton>
        ) : (
          <p className="empty-questions">{questionMode === "generated" ? ui.emptyGenerated : ui.emptyOwn}</p>
        )}
      </Screen>
    );
  }

  if (screen === "delivery") {
    return (
      <Screen>
        <ScreenHeader title={ui.deliveryTitle} onBack={() => setScreen("questions")} onHome={() => setScreen("home")} />
        <div className="success-orb"><CheckCircle2 size={28} /></div>
        <h2 className="center-title">{ui.checkReady}</h2>
        <p className="muted-center">{ui.deliveryHint}</p>
        <DeliveryOption icon={<Printer size={20} />} title={tr.print} note={`A4 PDF · 2 pages · ${selectedQuestions.length} approved questions`} onClick={() => setScreen("print-preview")} />
        <DeliveryOption icon={<ClipboardCheck size={20} />} title={tr.board} note={mediumLabel(locale, "Question list · dictate or copy to the blackboard", "प्रश्न यादी · सांगून द्या किंवा फळ्यावर लिहा", "प्रश्न सूची · बोलकर दें या बोर्ड पर लिखें")} onClick={() => setScreen("question-list")} />
        <DeliveryOption icon={<Send size={20} />} title={ui.studentAccounts} note={ui.studentAccountsNote} onClick={() => completePreparation(mediumLabel(locale, "Sent to student accounts · review after responses arrive", "विद्यार्थी खात्यांना पाठवले · उत्तरे आल्यावर तपासा", "विद्यार्थी खातों में भेजा · उत्तर आने पर जांचें"))} />
      </Screen>
    );
  }

  if (screen === "print-preview" || screen === "question-list") {
    return (
      <Screen>
        <ScreenHeader title={screen === "print-preview" ? ui.printPreview : ui.classQuestions} onBack={() => setScreen("delivery")} onHome={() => setScreen("home")} />
        {screen === "print-preview" ? <PrintableSheet subjectId={selectedSubject} subject={selectedLesson.subject} questions={selectedQuestions} lesson={selectedLesson.lesson} locale={locale} /> : <ClassQuestionList subject={selectedLesson.subject} questions={selectedQuestions} lesson={selectedLesson.lesson} locale={locale} />}
        <PrimaryButton onClick={() => completePreparation(screen === "print-preview" ? mediumLabel(locale, "42 answer sheets printed · scan after collection", "४२ उत्तरपत्रिका प्रिंट · गोळा केल्यानंतर स्कॅन", "४२ उत्तर पत्रक प्रिंट · जमा होने के बाद स्कैन") : mediumLabel(locale, "Questions dictated or written on blackboard · scan notebooks after collection", "प्रश्न सांगितले किंवा फळ्यावर लिहिले · नंतर वह्या स्कॅन", "प्रश्न बोले या बोर्ड पर लिखे · बाद में कॉपी स्कैन"))}>{screen === "print-preview" ? ui.printCopies : ui.markGiven} <ChevronRight size={16} /></PrimaryButton>
      </Screen>
    );
  }

  if (screen === "prep-complete") {
    return (
      <Screen>
        <ScreenHeader title={ui.prepComplete} onBack={() => setScreen("delivery")} onHome={() => setScreen("home")} />
        <div className="chunk-complete-orb"><CheckCircle2 size={30} /></div>
        <h2 className="center-title">{ui.prepareCompleteTitle}</h2>
        <p className="muted-center">{ui.prepareCompleteHint}</p>
        <div className="completion-flow">
          <div className="done"><Check size={13} /><strong>{ui.prepare}</strong><small>{tr.done}</small></div>
          <div className="next"><b>2</b><strong>{ui.review}</strong><small>{mediumLabel(locale, "Next", "पुढे", "आगे")}</small></div>
          <div className="locked"><b>3</b><strong>{ui.support}</strong><small>{mediumLabel(locale, "Later", "नंतर", "बाद में")}</small></div>
        </div>
        <PrimaryButton onClick={() => activePreparedCheck && openResponseReview(activePreparedCheck)}>{ui.nextScan} <ArrowRight size={16} /></PrimaryButton>
        <button className="secondary-action" onClick={() => setScreen("home")}><Home size={15} /> {ui.returnHome}</button>
      </Screen>
    );
  }

  if (screen === "scan") {
    return <ScanScreen onBack={() => setScreen("home")} onHome={() => setScreen("home")} onComplete={() => setScreen("review")} offline={offline} subjectId={selectedSubject} responseCount={activePreparedCheck?.responseCount ?? 38} locale={locale} />;
  }

  if (screen === "review") {
    return (
      <Screen>
        <ScreenHeader title={mediumLabel(locale, "Review uncertain answers", "अस्पष्ट उत्तरे तपासा", "अस्पष्ट उत्तर जांचें")} onBack={() => setScreen("scan")} onHome={() => setScreen("home")} />
        <div className="review-hero">
          <div><small>{selectedLesson.subject}</small><strong>{activeReviewLesson}</strong><p>{activePreparedCheck?.responseCount ?? 42} {mediumLabel(locale, "learner papers mapped question by question.", "विद्यार्थी पेपर प्रश्ननिहाय मॅप झाले.", "विद्यार्थी पेपर प्रश्नवार मैप हुए.")}</p></div>
          <span><b>{unresolvedReviewCount}</b><small>{mediumLabel(locale, "to verify", "तपासायचे", "जांचने हैं")}</small></span>
        </div>
        <div className="review-section-title"><div><small>{mediumLabel(locale, "AI FLAGGED FOR TEACHER CHECK", "शिक्षक तपासणीसाठी AI फ्लॅग", "शिक्षक जांच के लिए AI फ्लैग")}</small><strong>{unresolvedReviewCount === 0 ? mediumLabel(locale, "All uncertain reads verified", "सर्व अस्पष्ट वाचन पुष्टी", "सभी अस्पष्ट पढ़ाई सत्यापित") : `${unresolvedReviewCount} ${mediumLabel(locale, "uncertain reads need a quick look", "अस्पष्ट वाचन पटकन तपासा", "अस्पष्ट पढ़ाई जल्दी जांचें")}`}</strong></div><Badge color={unresolvedReviewCount === 0 ? "teal" : "amber"}>{activeReviewSamples.length} {ui.flagged}</Badge></div>
        {activeReviewSamples.map((sample) => (
          <ReviewAnswer
            key={sample.id}
            sample={sample}
            answer={reviewAnswerEdits[sample.id] ?? sample.answer}
            approved={Boolean(approvedReviewAnswers[sample.id])}
            editing={editingReviewId === sample.id}
            draft={reviewDraft}
            onDraftChange={setReviewDraft}
            onApprove={() => approveReviewAnswer(sample.id)}
            onEdit={() => beginReviewEdit(sample)}
            onCancelEdit={() => setEditingReviewId(null)}
            onSaveEdit={saveReviewEdit}
            locale={locale}
          />
        ))}
        <div className="safe-note"><ShieldCheck size={15} /> {mediumLabel(locale, "MARG asks instead of guessing when handwriting is unclear.", "हस्ताक्षर अस्पष्ट असेल तर MARG अंदाज न लावता शिक्षकांना विचारतो.", "लिखावट अस्पष्ट हो तो MARG अनुमान लगाने के बजाय शिक्षक से पूछता है.")}</div>
        <button type="button" className="review-roster-toggle" onClick={() => setShowReviewRoster(!showReviewRoster)} aria-expanded={showReviewRoster}>
          <div><small>{mediumLabel(locale, "ALL SCANNED LEARNERS", "सर्व स्कॅन विद्यार्थी", "सभी स्कैन विद्यार्थी")}</small><strong>{showReviewRoster ? mediumLabel(locale, "Hide learner roster", "विद्यार्थी यादी लपवा", "विद्यार्थी सूची छिपाएं") : mediumLabel(locale, "Show learner roster", "विद्यार्थी यादी पहा", "विद्यार्थी सूची देखें")}</strong></div>
          <span>{activePreparedCheck?.responseCount ?? 42} {ui.mappedCount} <ChevronRight size={13} /></span>
        </button>
        {showReviewRoster && <div className="review-roster">
          {classRoster.map((name, index) => <span key={name}><b>{String(index + 1).padStart(2, "0")}</b>{name}</span>)}
        </div>}
        <PrimaryButton onClick={() => {
          setAnimateMarathiGrouping(isDetailedSubject);
          setGroupWorkflowMode("review");
          setScreen("diagnosis");
        }}>{tr.diagnose} <Sparkles size={16} /></PrimaryButton>
      </Screen>
    );
  }

  if (screen === "diagnosis") {
    if (isDetailedSubject) {
      const actionGroups = activeDiagnosis.groups.filter((group) => !group.peerTeacher);
      const peerLearnerCount = activeDiagnosis.groups.filter((group) => group.peerTeacher).reduce((total, group) => total + group.count, 0);
      const plannedGroupCount = actionGroups.filter((group) => isDiagnosisGroupHandled(group)).length;
      const pendingGroupCount = actionGroups.length - plannedGroupCount;
      const learningGroupsTitle = selectedSubject === "mathematics"
        ? mediumLabel(locale, "Mathematics learning groups", "गणित शिकण्याचे गट", "गणित सीखने के समूह")
        : ui.learningGroups;
      return (
        <Screen>
          <ScreenHeader
            title={groupWorkflowMode === "support" ? ui.supportGroups : learningGroupsTitle}
            onBack={() => setScreen(groupWorkflowMode === "support" ? "subject-workspace" : "review")}
            onHome={() => setScreen("home")}
          />
          <div className="diagnosis-context">
            <div><small>{selectedLesson.subject}</small><strong>{activeReviewLesson}</strong></div>
            <Badge color="teal">{activeDiagnosis.assessed} {ui.mappedCount}</Badge>
          </div>
          {!marathiGroupingReady ? (
            <GroupFormationAnimation groups={activeDiagnosis.groups} visibleCount={visibleMarathiGroups} locale={locale} />
          ) : (
            <>
              <div className="groups-ready-banner">
                <span><CheckCircle2 size={16} /></span>
                <div><strong>{activeDiagnosis.groups.length} {ui.groupsCreated}</strong><p>{pendingGroupCount} {ui.teacherMove} {peerLearnerCount} {ui.brightSupport}</p></div>
              </div>
              {plannedGroupCount > 0 && (
                <div className="group-status-summary compact">
                  <span><b>{pendingGroupCount}</b><small>{ui.needAction}</small></span>
                  <span><b>{plannedGroupCount}</b><small>{ui.actionPlanned}</small></span>
                </div>
              )}
              <div className="diagnosis-section-title diagnosis-section-title-groups">
                <div><small>{groupWorkflowMode === "support" ? ui.supportChunk : ui.reviewChunk}</small><strong>{groupWorkflowMode === "support" ? ui.chooseGroup : ui.groupsReadyLater}</strong></div>
                <span>{ui.tapExpand}</span>
              </div>
              <div className="group-status-key">
                <span><i className="pending" /> {ui.needsAction}</span>
                <span><i className="handled" /> {ui.actionPlanned}</span>
                <span><i className="peer" /> {ui.brightHelpers}</span>
              </div>
              {groupWorkflowMode === "support" && (
                <>
                  <button type="button" className="critical-insights-trigger" onClick={() => setShowCriticalInsights(true)}>
                    <span><Lightbulb size={15} /></span>
                    <div><small>{ui.criticalInsights}</small><strong>{ui.signals}</strong></div>
                    <em>2 {ui.flagged}</em>
                    <ChevronRight size={14} />
                  </button>
                  {showCriticalInsights && (
                    <div className="critical-insights-overlay" role="dialog" aria-modal="true" aria-label={ui.criticalInsights}>
                      <button type="button" className="critical-insights-backdrop" onClick={() => setShowCriticalInsights(false)} aria-label={mediumLabel(locale, "Close critical insights", "महत्त्वाची निरीक्षणे बंद करा", "महत्वपूर्ण संकेत बंद करें")} />
                      <div className="critical-insights-popup">
                        <div className="critical-insights-popup-handle" />
                        <div className="critical-insights-head">
                          <div><small>{ui.criticalInsights}</small><strong>{ui.signals}</strong></div>
                          <div className="critical-insights-popup-actions">
                            <Badge color="amber">2 {ui.flagged}</Badge>
                            <button type="button" onClick={() => setShowCriticalInsights(false)} aria-label={mediumLabel(locale, "Close", "बंद करा", "बंद करें")}><X size={14} /></button>
                          </div>
                        </div>
                        <p className="critical-insights-intro">{mediumLabel(locale, "These signals may change how you support a group. Review them when useful, then return to group planning.", "या संकेतांमुळे गटासाठीची मदत बदलू शकते. गरजेनुसार पाहा आणि पुन्हा गट नियोजनाकडे या.", "इन संकेतों से समूह सहायता बदल सकती है। जरूरत होने पर देखें और फिर समूह योजना पर लौटें।")}</p>
                        <div className="support-signal-list">
                          <div className="support-signal">
                            <span className="signal-icon amber"><CalendarDays size={14} /></span>
                            <div>
                              <strong>{ui.exposureGap}</strong>
                              <p>{selectedSubject === "mathematics"
                                ? mediumLabel(locale, "4 catch-up learners were absent on 7 July when the class folded same-sized rotis into equal parts.", "catch-up गटातील ४ विद्यार्थी ७ जुलैला सारख्या पोळ्यांचे समान भाग करण्याच्या सरावाला गैरहजर होते.", "catch-up समूह के ४ विद्यार्थी ७ जुलाई को समान रोटी के बराबर भाग वाले अभ्यास में अनुपस्थित थे.")
                                : mediumLabel(locale, "4 learners in the sequence group were absent when “events in order” was practised last week.", "क्रम गटातील ४ विद्यार्थी गेल्या आठवड्यातील “घटना क्रम” सरावाला गैरहजर होते.", "क्रम समूह के ४ विद्यार्थी पिछले सप्ताह “घटना क्रम” अभ्यास में अनुपस्थित थे.")}</p>
                              <div className="signal-learner-links">
                                {(selectedSubject === "mathematics" ? ["07 Avani", "13 Isha", "19 Nikita", "36 Tejas"] : ["02 Aditi", "18 Mihir", "31 Sara", "41 Aman"]).map((learner) => (
                                  <button type="button" key={learner} onClick={() => openLearnerHistory(learner, "diagnosis", selectedSubject === "mathematics" ? "math-catchup" : "mr-sequence", selectedSubject)}>{learner}</button>
                                ))}
                              </div>
                            </div>
                          </div>
                          <div className="support-signal">
                            <span className="signal-icon rose"><RefreshCw size={14} /></span>
                            <div>
                              <strong>{ui.repeatedPattern}</strong>
                              <p>{selectedSubject === "mathematics"
                                ? mediumLabel(locale, "Rohan has used the ‘larger numeral means larger value’ shortcut in fractions and decimals across 3 checks.", "Rohan ने गेल्या ३ चाचण्यांत अपूर्णांक आणि दशांश दोन्हीमध्ये ‘मोठा आकडा म्हणजे मोठी किंमत’ हा चुकीचा नियम वापरला.", "Rohan ने पिछली ३ जांचों में भिन्न और दशमलव दोनों में ‘बड़ा अंक मतलब बड़ी कीमत’ गलत नियम उपयोग किया.")
                                : mediumLabel(locale, "Sanika and Irfan have copied key words without explaining meaning in 2 of the last 3 checks.", "Sanika आणि Irfan ने गेल्या ३ पैकी २ चाचण्यांत अर्थ न सांगता शब्द कॉपी केला.", "Sanika और Irfan ने पिछली ३ में से २ जांचों में अर्थ बताए बिना शब्द कॉपी किया.")}</p>
                              <div className="signal-learner-links">
                                {(selectedSubject === "mathematics" ? ["26 Rohan"] : ["30 Sanika", "12 Irfan"]).map((learner) => (
                                  <button type="button" key={learner} onClick={() => openLearnerHistory(learner, "diagnosis", selectedSubject === "mathematics" ? "math-misconception" : "mr-vocabulary", selectedSubject)}>{learner}</button>
                                ))}
                              </div>
                              <em>{selectedSubject === "mathematics"
                                ? mediumLabel(locale, "Suggest a 1:1 number-line check after the paper-folding activity.", "कागदी दुमडी क्रियेनंतर १:१ संख्या-रेषा तपासणी सुचवा.", "कागज मोड़ गतिविधि के बाद १:१ संख्या-रेखा जांच सुझाएं.")
                                : mediumLabel(locale, "Suggest 1:1 word check before assigning group activity.", "गट क्रियेआधी १:१ शब्द तपासणी सुचवा.", "समूह गतिविधि से पहले १:१ शब्द जांच सुझाएं.")}</em>
                            </div>
                          </div>
                        </div>
                        <button type="button" className="individual-followup-button" onClick={() => {
                          setShowCriticalInsights(false);
                          setScreen("individual-followup");
                        }}>
                          {ui.individualDeal} <ArrowRight size={13} />
                        </button>
                      </div>
                    </div>
                  )}
                </>
              )}
              <div className="diagnosis-group-list">
                {activeDiagnosis.groups.map((group) => {
                  const priorityRank = group.peerTeacher ? undefined : actionGroups.findIndex((item) => item.id === group.id) + 1;
                  return (
                  <DiagnosisGroupCard
                    key={group.id}
                    group={group}
                    handled={isDiagnosisGroupHandled(group)}
                    actionStatus={getDiagnosisGroupActionStatus(group)}
                    canPlan={groupWorkflowMode === "support"}
                    expanded={expandedDiagnosisGroupId === group.id}
                    selected={selectedPlanGroup?.id === group.id}
                    recommended={activeDiagnosis.priorityGroupId === group.id}
                    priorityRank={priorityRank}
                    locale={locale}
                    onToggle={() => {
                      setExpandedDiagnosisGroupId(expandedDiagnosisGroupId === group.id ? null : group.id);
                      if (expandedDiagnosisGroupId !== group.id) {
                        setSelectedPlanGroupId(group.id);
                        setSelectedMarathiActionId(null);
                      }
                    }}
                    onSelect={() => {
                      setSelectedPlanGroupId(group.id);
                      setSelectedMarathiActionId(null);
                    }}
                    onPlan={() => {
                      setSelectedPlanGroupId(group.id);
                      setSelectedMarathiActionId(null);
                      beginSupportPlanning();
                    }}
                    onOpenLearner={(learner) => openLearnerHistory(learner, "diagnosis", group.id, selectedSubject)}
                  />
                  );
                })}
              </div>
              {groupWorkflowMode === "review" ? (
                <PrimaryButton onClick={saveInsightForLater}><Check size={16} /> {ui.finishReview}</PrimaryButton>
              ) : (
                <button className="secondary-action" onClick={() => setScreen("subject-workspace")}><Home size={15} /> {ui.returnWorkspace}</button>
              )}
            </>
          )}
        </Screen>
      );
    }
    return (
      <Screen>
        <ScreenHeader title={mediumLabel(locale, "Class diagnosis", "वर्ग निदान", "कक्षा निदान")} onBack={() => setScreen("review")} onHome={() => setScreen("home")} />
        <div className="diagnosis-context">
          <div><small>{selectedLesson.subject}</small><strong>{activeReviewLesson}</strong></div>
          <Badge color="teal">{activeDiagnosis.assessed} {ui.mappedCount}</Badge>
        </div>
        <div className="diagnosis-hero">
          <div className="donut"><span>{activeDiagnosis.needSupport}</span><small>{mediumLabel(locale, "need support", "मदत हवी", "सहायता चाहिए")}</small></div>
          <div><small>{activeDiagnosis.title}</small><strong>{activeDiagnosis.takeaway}</strong><p>{activeDiagnosis.note}</p></div>
        </div>
        <div className="diagnosis-metrics">
          <div><strong>{activeDiagnosis.assessed}</strong><small>{mediumLabel(locale, "assessed", "तपासले", "आकलित")}</small></div>
          <div><strong>{activeDiagnosis.needSupport}</strong><small>{mediumLabel(locale, "targeted support", "लक्ष्यित मदत", "लक्षित सहायता")}</small></div>
          <div><strong>{activeDiagnosis.groups.length}</strong><small>{mediumLabel(locale, "action groups", "कृती गट", "कार्रवाई समूह")}</small></div>
        </div>
        <div className="diagnosis-section-title">
          <div><small>{mediumLabel(locale, "LEARNER GROUPS", "विद्यार्थी गट", "विद्यार्थी समूह")}</small><strong>{mediumLabel(locale, "Choose a group to inspect", "तपासण्यासाठी गट निवडा", "जांचने के लिए समूह चुनें")}</strong></div>
          <span>{ui.tapExpand}</span>
        </div>
        <div className="diagnosis-group-list">
          {activeDiagnosis.groups.map((group) => (
            <DiagnosisGroupCard
              key={group.id}
              group={group}
              expanded={expandedDiagnosisGroupId === group.id}
              selected={selectedPlanGroup?.id === group.id}
              recommended={activeDiagnosis.priorityGroupId === group.id}
              handled={isDiagnosisGroupHandled(group)}
              actionStatus={getDiagnosisGroupActionStatus(group)}
              canPlan
              locale={locale}
              onToggle={() => setExpandedDiagnosisGroupId(expandedDiagnosisGroupId === group.id ? null : group.id)}
              onSelect={() => setSelectedPlanGroupId(group.id)}
              onPlan={() => setSelectedPlanGroupId(group.id)}
              onOpenLearner={(learner) => openLearnerHistory(learner, "diagnosis", group.id, selectedSubject)}
            />
          ))}
        </div>
        <div className="history-insight">
          <TrendingUp size={17} />
          <div><strong>{mediumLabel(locale, "Longitudinal signal", "दीर्घकालीन संकेत", "दीर्घकालीन संकेत")}</strong><p>{activeDiagnosis.longitudinal}</p></div>
        </div>
        <div className="diagnosis-next">
          <small>{mediumLabel(locale, "START WITH", "यापासून सुरू करा", "इससे शुरू करें")}</small>
          <strong>{selectedPlanGroup?.title}</strong>
          <p>{selectedPlanGroup?.action}</p>
        </div>
        <PrimaryButton onClick={beginSupportPlanning}>{mediumLabel(locale, "Plan support for this group", "या गटासाठी मदत ठरवा", "इस समूह के लिए सहायता योजना")} <ArrowRight size={16} /></PrimaryButton>
        <button className="secondary-action" onClick={saveInsightForLater}><Home size={15} /> {mediumLabel(locale, "Save insight & return Home", "निरीक्षण जतन करून Home वर जा", "संकेत सहेजकर Home लौटें")}</button>
      </Screen>
    );
  }

  if (screen === "constraints") {
    if (isDetailedSubject) {
      const targetGroup = selectedPlanGroup ?? activeDiagnosis.groups.find((group) => group.id === activeDiagnosis.priorityGroupId);
      return (
        <Screen>
          <ScreenHeader title={ui.planAction} onBack={() => setScreen("diagnosis")} onHome={() => setScreen("home")} />
          <div className="plan-context-card">
            <small>{ui.groupToSupport}</small>
            <strong>{targetGroup?.title}</strong>
            <p>{targetGroup?.detail}</p>
            <span>{targetGroup?.count} {mediumLabel(locale, "learners", "विद्यार्थी", "विद्यार्थी")} · {targetGroup?.peerTeacher ? ui.helperGroup : ui.needsTeacherMove}</span>
          </div>
          <div className="option-section">
            <small>{ui.timeQuestion}</small>
            <div className="choice-row">{["10", "15", "30"].map((value) => (
              <button
                key={value}
                className={cx("choice-chip", constraint === value && "active")}
                onClick={() => {
                  setConstraint(value);
                  setSelectedMarathiActionId(null);
                }}
              >
                {value} min
              </button>
            ))}</div>
          </div>
          <div className="option-section">
            <small>{ui.actionKind}</small>
            <div className="plan-option-list">
              {detailedActionOptions.map((option, index) => (
                <button
                  type="button"
                  key={option.id}
                  className={cx("plan-option-card", selectedDetailedAction?.id === option.id && "active")}
                  onClick={() => setSelectedMarathiActionId(option.id)}
                >
                  <div>
                    <span className={cx("ai-rank-badge", index === 0 && "top")}>
                      {index === 0 ? ui.bestFit : index === 1 ? ui.goodFit : ui.backup}
                    </span>
                    <small>{option.mode}</small>
                    <strong>{option.title}</strong>
                    <p>{option.summary}</p>
                  </div>
                  <ChevronRight size={15} />
                </button>
              ))}
            </div>
          </div>
          {selectedDetailedAction && (
            <div className="plan-rationale">
              <Lightbulb size={16} />
              <div>
                <strong>{ui.whyFits}</strong>
                <p>{selectedDetailedAction.why}</p>
              </div>
            </div>
          )}
          <PrimaryButton onClick={() => setScreen("action-plan")}><Sparkles size={16} /> {ui.buildPlan}</PrimaryButton>
        </Screen>
      );
    }
    return (
      <Screen>
        <ScreenHeader title={mediumLabel(locale, "What is possible tomorrow?", "उद्या काय शक्य आहे?", "कल क्या संभव है?")} onBack={() => setScreen("diagnosis")} onHome={() => setScreen("home")} />
        <div className="ai-banner"><Lightbulb size={18} /><div><strong>{mediumLabel(locale, "Remediation should fit your day", "मदत कृती तुमच्या दिवसात बसली पाहिजे", "सहायता योजना आपके दिन में फिट होनी चाहिए")}</strong><p>{mediumLabel(locale, "Tell MARG what you can manage. It will adapt the plan.", "तुम्हाला काय जमेल ते MARG ला सांगा. त्यानुसार योजना बदलेल.", "MARG को बताएं कि आप क्या कर सकते हैं। योजना उसी अनुसार बदलेगी।")}</p></div></div>
        <div className="option-section">
          <small>{mediumLabel(locale, "TIME AVAILABLE", "उपलब्ध वेळ", "उपलब्ध समय")}</small>
          <div className="choice-row">{["10", "15", "30"].map((value) => <button key={value} className={cx("choice-chip", constraint === value && "active")} onClick={() => setConstraint(value)}>{value} {mediumLabel(locale, "min", "मि.", "मिनट")}</button>)}</div>
        </div>
        <div className="option-section">
          <small>{mediumLabel(locale, "TODAY'S REALITY", "आजची परिस्थिती", "आज की स्थिति")}</small>
          <label className="check-option"><input type="checkbox" defaultChecked /> {mediumLabel(locale, "I can work with one support group", "मी एका मदत गटासोबत काम करू शकते", "मैं एक सहायता समूह के साथ काम कर सकती हूं")}</label>
          <label className="check-option"><input type="checkbox" defaultChecked /> {mediumLabel(locale, "Students can use paper and crayons", "विद्यार्थी कागद आणि रंग वापरू शकतात", "विद्यार्थी कागज और रंग उपयोग कर सकते हैं")}</label>
          <label className="check-option"><input type="checkbox" defaultChecked /> {mediumLabel(locale, "Two confident learners can be peer explainers", "दोन आत्मविश्वासू विद्यार्थी मित्रांना समजावू शकतात", "दो आत्मविश्वासी विद्यार्थी साथियों को समझा सकते हैं")}</label>
          <label className="check-option"><input type="checkbox" /> {mediumLabel(locale, "I need an independent activity while I finish admin work", "प्रशासकीय काम पूर्ण करताना स्वतंत्र कृती हवी", "प्रशासनिक काम पूरा करते समय स्वतंत्र गतिविधि चाहिए")}</label>
        </div>
        <PrimaryButton onClick={() => setScreen("action-plan")}><Sparkles size={16} /> {mediumLabel(locale, "Build my plan", "माझी योजना तयार करा", "मेरी योजना बनाएं")}</PrimaryButton>
      </Screen>
    );
  }

  if (screen === "individual-followup") {
    if (selectedSubject === "mathematics") {
      return (
        <Screen>
          <ScreenHeader title={mediumLabel(locale, "Individual follow-up", "वैयक्तिक पुढील मदत", "व्यक्तिगत आगे सहायता")} onBack={() => setScreen("diagnosis")} onHome={() => setScreen("home")} />
          <div className="safe-note"><ShieldCheck size={15} /> {mediumLabel(locale, "These are verified learning signals. MARG suggests what to check; the teacher decides the reason and response.", "हे तपासलेले शिकण्याचे संकेत आहेत. MARG काय तपासायचे ते सुचवतो; कारण आणि कृती शिक्षक ठरवतात.", "ये सत्यापित सीखने के संकेत हैं। MARG क्या जांचना है सुझाता है; कारण और कार्रवाई शिक्षक तय करते हैं.")}</div>
          <div className="individual-case-list">
            <div className="individual-case-card">
              <div className="individual-case-top">
                <span className="avatar mini">AV</span>
                <div><small>ROLL 07 · Avani Deshmukh</small><strong>{mediumLabel(locale, "Missed same-whole demonstration", "समान पूर्ण प्रात्यक्षिक चुकले", "समान पूर्ण प्रदर्शन छूटा")}</strong></div>
                <Badge color="amber">{mediumLabel(locale, "Absence", "अनुपस्थिती", "अनुपस्थिति")}</Badge>
              </div>
              <p>{mediumLabel(locale, "Absent on 7 July when the class folded same-sized rotis into equal parts. Give exposure before deciding whether a misconception remains.", "७ जुलैला सारख्या पोळ्यांचे समान भाग करण्याच्या सरावाला गैरहजर. गैरसमज आहे का ते ठरवण्याआधी दृश्य उदाहरण द्या.", "७ जुलाई को समान रोटी के बराबर भाग अभ्यास में अनुपस्थित। गलतफहमी तय करने से पहले दृश्य उदाहरण दें.")}</p>
              <button type="button" onClick={() => {
                setSelectedPlanGroupId("math-catchup");
                beginSupportPlanning();
              }}>{mediumLabel(locale, "Plan visual catch-up", "दृश्य catch-up ठरवा", "दृश्य catch-up योजना")} <ArrowRight size={13} /></button>
            </div>
            <div className="individual-case-card">
              <div className="individual-case-top">
                <span className="avatar mini amber">RM</span>
                <div><small>{mediumLabel(locale, "ROLL", "हजेरी क्र.", "रोल")} 26 · Rohan More</small><strong>{mediumLabel(locale, "Repeated larger-number shortcut", "मोठ्या आकड्याचा पुन्हा चुकीचा नियम", "बड़े अंक का दोहराता गलत नियम")}</strong></div>
                <Badge color="rose">{mediumLabel(locale, "Repeat", "पुन्हा", "दोहराव")}</Badge>
              </div>
              <p>{mediumLabel(locale, "Across 3 checks, Rohan has treated the larger numeral as the larger value in fractions and decimals. Use paper folds, then a number line.", "३ चाचण्यांत Rohan ने अपूर्णांक आणि दशांशात मोठा आकडा म्हणजे मोठी किंमत मानली. कागदी दुमडी आणि मग संख्या-रेषा वापरा.", "३ जांचों में Rohan ने भिन्न और दशमलव में बड़ा अंक मतलब बड़ी कीमत माना। कागज मोड़, फिर संख्या-रेखा उपयोग करें.")}</p>
              <button type="button" onClick={() => {
                setSelectedPlanGroupId("math-misconception");
                beginSupportPlanning();
              }}>{mediumLabel(locale, "Plan 1:1 number-line bridge", "१:१ संख्या-रेषा पूल ठरवा", "१:१ संख्या-रेखा पुल योजना")} <ArrowRight size={13} /></button>
            </div>
            <div className="individual-case-card">
              <div className="individual-case-top">
                <span className="avatar mini">MK</span>
                <div><small>ROLL 17 · Meera Koli</small><strong>{mediumLabel(locale, "Visual model is not transferring to symbols", "चित्राची समज चिन्हांशी जोडली जात नाही", "चित्र समझ चिह्न से नहीं जुड़ रही")}</strong></div>
                <Badge color="indigo">{mediumLabel(locale, "Bridge", "पूल", "पुल")}</Badge>
              </div>
              <p>{mediumLabel(locale, "Meera shades the correct piece, but reverses ¼ and ⅛ when the drawing is removed. Use picture → shaded part → symbol cards.", "Meera योग्य भाग रंगवते, पण चित्र काढल्यावर ¼ आणि ⅛ उलटते. चित्र → रंगवलेला भाग → चिन्ह कार्ड वापरा.", "Meera सही भाग रंगती है, पर चित्र हटते ही ¼ और ⅛ उलटती है। चित्र → रंगा भाग → चिह्न कार्ड उपयोग करें.")}</p>
              <button type="button" onClick={() => {
                setSelectedPlanGroupId("math-bridge");
                beginSupportPlanning();
              }}>{mediumLabel(locale, "Plan symbol bridge", "चिन्ह पूल ठरवा", "चिह्न पुल योजना")} <ArrowRight size={13} /></button>
            </div>
          </div>
        </Screen>
      );
    }
    return (
      <Screen>
        <ScreenHeader title={mediumLabel(locale, "Individual follow-up", "वैयक्तिक पुढील मदत", "व्यक्तिगत आगे सहायता")} onBack={() => setScreen("diagnosis")} onHome={() => setScreen("home")} />
        <div className="safe-note"><ShieldCheck size={15} /> {mediumLabel(locale, "These are verified learning signals. MARG suggests what to check; the teacher decides the reason and response.", "हे तपासलेले शिकण्याचे संकेत आहेत. MARG काय तपासायचे ते सुचवतो; कारण आणि कृती शिक्षक ठरवतात.", "ये सत्यापित सीखने के संकेत हैं। MARG क्या जांचना है सुझाता है; कारण और कार्रवाई शिक्षक तय करते हैं.")}</div>
        <div className="individual-case-list">
          <div className="individual-case-card">
            <div className="individual-case-top">
              <span className="avatar mini">AS</span>
              <div><small>{mediumLabel(locale, "ROLL", "हजेरी क्र.", "रोल")} 02 · Aditi Shinde</small><strong>{mediumLabel(locale, "Missed prerequisite practice", "पूर्वतयारीचा सराव चुकला", "पूर्व-अभ्यास छूटा")}</strong></div>
              <Badge color="amber">{mediumLabel(locale, "Absence", "अनुपस्थिती", "अनुपस्थिति")}</Badge>
            </div>
            <p>{mediumLabel(locale, "Absent on 8 July when the class practised putting story events in order. Today’s error matches that missed skill.", "८ जुलैला वर्गाने घटनाक्रमाचा सराव केला तेव्हा गैरहजर. आजची चूक त्याच चुकलेल्या कौशल्याशी जुळते.", "८ जुलाई को कक्षा ने घटनाक्रम का अभ्यास किया तब अनुपस्थित। आज की गलती उसी छूटे कौशल से मेल खाती है.")}</p>
            <button type="button" onClick={() => {
              setSelectedPlanGroupId("mr-sequence");
              beginSupportPlanning();
            }}>{mediumLabel(locale, "Plan 5-min catch-up", "५ मिनिटांची उजळणी ठरवा", "५ मिनट का catch-up तय करें")} <ArrowRight size={13} /></button>
          </div>
          <div className="individual-case-card">
            <div className="individual-case-top">
              <span className="avatar mini amber">SJ</span>
              <div><small>{mediumLabel(locale, "ROLL", "हजेरी क्र.", "रोल")} 30 · Sanika Jadhav</small><strong>{mediumLabel(locale, "Repeated vocabulary pattern", "पुन्हा दिसणारी शब्दार्थ अडचण", "दोहराती शब्दार्थ कठिनाई")}</strong></div>
              <Badge color="rose">{mediumLabel(locale, "Repeat", "पुन्हा", "दोहराव")}</Badge>
            </div>
            <p>{mediumLabel(locale, "Copied the target word as the answer in two Marathi checks. Needs an oral meaning check before written practice.", "दोन मराठी चाचण्यांत उत्तर म्हणून ‘जोपासना’ शब्दच कॉपी केला. लिखित सरावाआधी तोंडी अर्थ तपासा.", "दो मराठी जांचों में उत्तर के रूप में लक्ष्य शब्द ही कॉपी किया। लिखित अभ्यास से पहले मौखिक अर्थ जांचें.")}</p>
            <button type="button" onClick={() => {
              setSelectedPlanGroupId("mr-vocabulary");
              beginSupportPlanning();
            }}>{mediumLabel(locale, "Plan 1:1 word check", "१:१ शब्द तपासणी ठरवा", "१:१ शब्द जांच तय करें")} <ArrowRight size={13} /></button>
          </div>
          <div className="individual-case-card">
            <div className="individual-case-top">
              <span className="avatar mini">IS</span>
              <div><small>{mediumLabel(locale, "ROLL", "हजेरी क्र.", "रोल")} 12 · Irfan Shaikh</small><strong>{mediumLabel(locale, "Same word-meaning gap", "तीच शब्दार्थ अडचण", "वही शब्दार्थ कठिनाई")}</strong></div>
              <Badge color="rose">{mediumLabel(locale, "Repeat", "पुन्हा", "दोहराव")}</Badge>
            </div>
            <p>{mediumLabel(locale, "Answers are short when key words are new, but oral reading is fluent. Try picture-word examples before rechecking.", "नवीन शब्द आले की उत्तरे छोटी होतात, पण तोंडी वाचन प्रवाही आहे. पुनर्तपासणीपूर्वी चित्र-शब्द उदाहरणे वापरा.", "नए शब्द आने पर उत्तर छोटे होते हैं, लेकिन मौखिक पठन सहज है। पुनर्जांच से पहले चित्र-शब्द उदाहरण दें.")}</p>
            <button type="button" onClick={() => {
              setSelectedPlanGroupId("mr-vocabulary");
              beginSupportPlanning();
            }}>{mediumLabel(locale, "Plan vocabulary bridge", "शब्दार्थ पूल ठरवा", "शब्दार्थ पुल तय करें")} <ArrowRight size={13} /></button>
          </div>
        </div>
      </Screen>
    );
  }

  if (screen === "action-plan") {
    if (isDetailedSubject && selectedDetailedAction) {
      const targetGroup = selectedPlanGroup ?? activeDiagnosis.groups.find((group) => group.id === activeDiagnosis.priorityGroupId);
      const isMath = selectedSubject === "mathematics";
      const isResourceAction = selectedDetailedAction.kind === "resource" || /home|resource|self-study|DIKSHA|audio/i.test(`${selectedDetailedAction.mode} ${selectedDetailedAction.title} ${selectedDetailedAction.summary}`);
      const isPeerAction = selectedDetailedAction.kind === "peer" || /peer|helper/i.test(`${selectedDetailedAction.mode} ${selectedDetailedAction.title}`);
      const peerMapping = isPeerAction ? getPeerSupportMapping(targetGroup, activeDiagnosis) : [];
      const materialList = selectedDetailedAction.materials ?? (isResourceAction
        ? isMath
          ? mediumLabel(locale, ["DIKSHA fraction visual recap", "MARG audio explanation", "One-question paper fallback for students without phone access"], ["DIKSHA अपूर्णांक दृश्य उजळणी", "MARG ऑडिओ स्पष्टीकरण", "फोन नसलेल्या विद्यार्थ्यांसाठी एक प्रश्नाचा कागदी पर्याय"], ["DIKSHA भिन्न दृश्य दोहराव", "MARG ऑडियो स्पष्टीकरण", "फोन न होने वाले विद्यार्थियों के लिए एक-प्रश्न कागजी विकल्प"])
          : mediumLabel(locale, ["DIKSHA reading resource", "MARG audio recap", "One-question paper recheck for students without phone access"], ["DIKSHA वाचन साधन", "MARG ऑडिओ उजळणी", "फोन नसलेल्या विद्यार्थ्यांसाठी एक प्रश्नाची कागदी पुनर्तपासणी"], ["DIKSHA पठन संसाधन", "MARG ऑडियो दोहराव", "फोन न होने वाले विद्यार्थियों के लिए एक-प्रश्न कागजी पुनर्जांच"])
        : isPeerAction
          ? isMath
            ? mediumLabel(locale, ["Helper prompt card", "Paper circles", "Small-group learner list"], ["मदतनीस संकेत-कार्ड", "कागदी वर्तुळे", "छोट्या गटाची विद्यार्थी यादी"], ["मददगार संकेत-कार्ड", "कागजी गोले", "छोटे समूह की विद्यार्थी सूची"])
            : mediumLabel(locale, ["Helper prompt card", "One passage copy", "Small-group learner list"], ["मदतनीस संकेत-कार्ड", "उताऱ्याची एक प्रत", "छोट्या गटाची विद्यार्थी यादी"], ["मददगार संकेत-कार्ड", "पाठ की एक प्रति", "छोटे समूह की विद्यार्थी सूची"])
          : isMath
            ? mediumLabel(locale, ["Same-sized paper circles", "Notebook or slate", "Fraction symbol cards", "Crayons or pencils"], ["सारख्या आकाराची कागदी वर्तुळे", "वही किंवा पाटी", "अपूर्णांक चिन्ह कार्ड", "रंग किंवा पेन्सिल"], ["एक आकार के कागजी गोले", "कॉपी या स्लेट", "भिन्न चिह्न कार्ड", "रंग या पेंसिल"])
            : mediumLabel(locale, ["Passage copy", "Notebook or slate", selectedDetailedAction.title.includes("card") || selectedDetailedAction.title.includes("Card") ? "Prepared clue/event cards" : "Two teacher prompts"], ["उताऱ्याची प्रत", "वही किंवा पाटी", selectedDetailedAction.title.includes("कार्ड") ? "तयार संकेत/घटना कार्ड" : "शिक्षकाचे दोन prompts"], ["पाठ की प्रति", "कॉपी या स्लेट", selectedDetailedAction.title.includes("कार्ड") ? "तैयार संकेत/घटना कार्ड" : "शिक्षक के दो prompts"]));
      return (
        <Screen>
          <ScreenHeader title={ui.actionPlan} onBack={() => setScreen("constraints")} onHome={() => setScreen("home")} />
          <div className="plan-teacher-brief">
            <small>{constraint} MIN · {selectedDetailedAction.mode}</small>
            <strong>{selectedDetailedAction.title}</strong>
            <p>{selectedDetailedAction.summary}</p>
          </div>
          <div className="plan-simple-card">
            <small>{ui.whatToDo}</small>
            <strong>{isResourceAction ? ui.sendResource : isPeerAction ? ui.briefHelpers : ui.teachGroup}</strong>
            <p>{selectedDetailedAction.why}</p>
          </div>
          {isResourceAction ? (
            <div className="resource-preview-card">
              <div className="video-preview"><span>▶</span><small>{mediumLabel(locale, "DIKSHA / YouTube preview", "DIKSHA / YouTube पूर्वदृश्य", "DIKSHA / YouTube पूर्वावलोकन")}</small></div>
              <div>
                <small>{ui.resourceToSend}</small>
                <strong>{selectedDetailedAction.previewTitle ?? (isMath
                  ? mediumLabel(locale, "Fractions · same-whole visual recap", "अपूर्णांक · समान पूर्ण दृश्य उजळणी", "भिन्न · समान पूर्ण दृश्य दोहराव")
                  : mediumLabel(locale, "आंब्याचे रोप · clue-based reading recap", "आंब्याचे रोप · पुरावा-आधारित वाचन उजळणी", "आंब्याचे रोप · प्रमाण-आधारित पठन दोहराव"))}</strong>
                <p>{selectedDetailedAction.resourceDescription ?? (isMath
                  ? mediumLabel(locale, "Short visual and audio practice matched to this group's fraction gap.", "या गटाच्या अपूर्णांक अडचणीला जुळणारा छोटा दृश्य आणि ऑडिओ सराव.", "इस समूह की भिन्न कठिनाई से मेल खाता छोटा दृश्य और ऑडियो अभ्यास.")
                  : mediumLabel(locale, "Short audio and reading practice matched to this group's gap.", "या गटाच्या अडचणीला जुळणारा छोटा ऑडिओ आणि वाचन सराव.", "इस समूह की कठिनाई से मेल खाता छोटा ऑडियो और पठन अभ्यास."))}</p>
                <button type="button" onClick={() => completeSelectedMarathiAction("completed")}><Send size={13} /> {ui.sendResourceButton}</button>
              </div>
            </div>
          ) : (
            <div className="activity-preview-card">
              <small>{ui.activitySetup}</small>
              <strong>{selectedDetailedAction.previewTitle ?? (isPeerAction
                ? mediumLabel(locale, "Prompt-card helper circle", "Prompt-card मदतनीस वर्तुळ", "Prompt-card मददगार circle")
                : isMath
                  ? mediumLabel(locale, "Same-whole fraction table", "समान पूर्ण अपूर्णांक गट", "समान पूर्ण भिन्न समूह")
                  : selectedDetailedAction.title.includes("card") || selectedDetailedAction.title.includes("Card") || selectedDetailedAction.title.includes("कार्ड")
                    ? mediumLabel(locale, "Card activity", "कार्ड क्रिया", "कार्ड गतिविधि")
                    : mediumLabel(locale, "Teacher small-group table", "शिक्षकाचा छोटा गट", "शिक्षक छोटा समूह"))}</strong>
              <div>{materialList.map((material) => <span key={material}><Check size={11} /> {material}</span>)}</div>
            </div>
          )}
          {isPeerAction && peerMapping.length > 0 && (
            <div className="peer-map-card">
              <small>{ui.peerMapping}</small>
              <strong>{ui.peerMappingTitle}</strong>
              <p>{ui.peerMappingHint}</p>
              <div>
                {peerMapping.map((mapping) => (
                  <span key={mapping.helper}>
                    <b>{mapping.helper}</b>
                    <em>{mapping.learners.join(", ")}</em>
                  </span>
                ))}
              </div>
            </div>
          )}
          <div className="plan-step-heading"><small>{ui.stepByStep}</small><strong>{ui.simpleTomorrow}</strong></div>
          {selectedDetailedAction.timeline.map((item) => (
            <TimelineItem key={`${item.time}-${item.title}`} time={item.time} title={item.title} text={item.text} color={item.color} />
          ))}
          <div className="plan-output-card">
            <small>{ui.saveOutput}</small>
            <strong>{selectedDetailedAction.deliverable}</strong>
            <p>{ui.saveOutputHint}</p>
          </div>
          <div className="execution-panel">
            <button type="button" className="execute-now" onClick={() => completeSelectedMarathiAction("completed")}><CheckCircle2 size={15} /> {ui.executeNow}</button>
            <button type="button" className="schedule-later" onClick={() => setShowScheduleOptions(!showScheduleOptions)}><CalendarDays size={15} /> {ui.scheduleLater}</button>
          </div>
          {showScheduleOptions && (
            <div className="schedule-panel">
              <small>{ui.setReminder}</small>
              <div className="schedule-chip-row">
                {mediumLabel(locale, ["Tomorrow · 10:30 AM", "Tomorrow · after lunch", "Next period"], ["उद्या · १०:३०", "उद्या · जेवणानंतर", "पुढचा तास"], ["कल · १०:३०", "कल · भोजन के बाद", "अगला पीरियड"]).map((slot) => (
                  <button type="button" key={slot} className={cx(selectedScheduleSlot === slot && "active")} onClick={() => setSelectedScheduleSlot(slot)}>{slot}</button>
                ))}
              </div>
              <label>
                {ui.chooseDate}
                <input type="datetime-local" defaultValue="2026-07-14T10:30" onChange={(event) => setSelectedScheduleSlot(event.target.value || mediumLabel(locale, "Custom time", "निवडलेली वेळ", "चुना हुआ समय"))} />
              </label>
              <button type="button" className="set-reminder-button" onClick={scheduleSelectedMarathiAction}><CalendarDays size={14} /> {ui.setReminderButton} · {selectedScheduleSlot}</button>
            </div>
          )}
        </Screen>
      );
    }
    const isReading = scenario === "reading";
    return (
      <Screen>
        <ScreenHeader title={mediumLabel(locale, "Your 15-minute action plan", "तुमची १५ मिनिटांची कृती योजना", "आपकी १५ मिनट की कार्य योजना")} onBack={() => setScreen("constraints")} onHome={() => setScreen("home")} />
        <div className="action-hero"><Sparkles size={18} /><strong>{mediumLabel(locale, "Designed for tomorrow's classroom", "उद्याच्या वर्गासाठी तयार", "कल की कक्षा के लिए तैयार")}</strong><p>{mediumLabel(locale, "Teacher-led where it matters. Peer and home support where they help.", "गरज असेल तिथे शिक्षक मदत. उपयोगी ठरेल तिथे मित्र आणि घरचा सराव.", "जहां जरूरी हो वहां शिक्षक सहायता। उपयोगी हो वहां साथी और घर अभ्यास।")}</p></div>
        <TimelineItem time="0–3" title={isReading ? mediumLabel(locale, "Shared passage recap", "सामूहिक उतारा उजळणी", "साझा पाठ दोहराव") : mediumLabel(locale, "Same-whole demonstration", "समान पूर्णाचे प्रात्यक्षिक", "समान पूर्ण प्रदर्शन")} text={isReading ? mediumLabel(locale, "Read the four-line passage aloud once. Ask learners to underline one useful clue.", "चार ओळींचा उतारा एकदा मोठ्याने वाचा. एक उपयोगी संकेत अधोरेखित करायला सांगा.", "चार पंक्तियों का पाठ एक बार पढ़ें। एक उपयोगी संकेत रेखांकित कराएं।") : mediumLabel(locale, "Draw two same-size rotis. Fold one into 4 equal parts and one into 8.", "सारख्या आकाराच्या दोन पोळ्या काढा. एकीचे ४ आणि दुसरीचे ८ समान भाग करा.", "एक आकार की दो रोटियां बनाएं। एक के ४ और दूसरी के ८ बराबर भाग करें।")} color="indigo" />
        <TimelineItem time="3–10" title={mediumLabel(locale, "Teacher focus · support group", "शिक्षक लक्ष · मदत गट", "शिक्षक ध्यान · सहायता समूह")} text={isReading ? mediumLabel(locale, "Use two prompts: What happened? Which line gives us a clue?", "दोन प्रश्न वापरा: काय झाले? कोणती ओळ संकेत देते?", "दो प्रश्न उपयोग करें: क्या हुआ? कौन सी पंक्ति संकेत देती है?") : mediumLabel(locale, "Use paper folds and a number-line bridge with the priority group.", "प्राधान्य गटासोबत कागदी दुमडी आणि संख्या-रेषा वापरा.", "प्राथमिक समूह के साथ कागज मोड़ और संख्या-रेखा उपयोग करें।")} color="rose" />
        <TimelineItem time="3–10" title={mediumLabel(locale, "Peer-supported practice", "मित्र-मदतीचा सराव", "सहपाठी सहायता अभ्यास")} text={isReading ? mediumLabel(locale, "Peer helpers guide sequence practice using four illustrated event cards.", "मदतनीस विद्यार्थी चार चित्र-कार्ड वापरून घटनाक्रमाचा सराव घेतात.", "मददगार विद्यार्थी चार चित्र कार्ड से घटनाक्रम अभ्यास कराते हैं।") : mediumLabel(locale, "Peer helpers guide picture → shade → symbol card practice.", "मदतनीस विद्यार्थी चित्र → रंगवलेला भाग → चिन्ह कार्ड सराव घेतात.", "मददगार विद्यार्थी चित्र → रंगा भाग → चिह्न कार्ड अभ्यास कराते हैं।")} color="teal" />
        <TimelineItem time="10–15" title={mediumLabel(locale, "Exit ticket · everyone", "शेवटचा प्रश्न · सर्वांसाठी", "अंतिम प्रश्न · सभी के लिए")} text={isReading ? mediumLabel(locale, "Write one clue from the passage and what it tells you.", "उताऱ्यातील एक संकेत आणि त्यातून काय समजते ते लिहा.", "पाठ से एक संकेत और उससे क्या समझ आता है लिखें।") : mediumLabel(locale, "Draw and compare ⅓ and ⅙. Explain your answer in one line.", "⅓ आणि ⅙ काढून तुलना करा. एका ओळीत कारण लिहा.", "⅓ और ⅙ बनाकर तुलना करें। एक पंक्ति में कारण लिखें।")} color="amber" />
        <div className="action-buttons">
          <button onClick={switchToStudent}><Send size={15} /> {tr.assign}</button>
          <button onClick={() => setScreen("recheck")}><RefreshCw size={15} /> {mediumLabel(locale, "Schedule recheck", "पुनर्तपासणी ठरवा", "पुनर्जांच तय करें")}</button>
        </div>
      </Screen>
    );
  }

  if (screen === "recheck-setup") {
    return (
      <Screen>
        <ScreenHeader title={ui.recheckSetupTitle} onBack={() => setScreen("subject-workspace")} onHome={() => setScreen("home")} />
        <div className="recheck-intro-card">
          <RefreshCw size={18} />
          <div>
            <strong>{ui.recheckIntroTitle}</strong>
            <p>{ui.recheckIntroText}</p>
          </div>
        </div>
        <div className="choice-row recheck-mode-row">
          <button className={cx("choice-chip", recheckMode === "generated" && "active")} onClick={() => {
            setRecheckMode("generated");
            setEditingRecheckGroupId(null);
          }}>{ui.aiGenerated}</button>
          <button className={cx("choice-chip", recheckMode === "own" && "active")} onClick={() => {
            setRecheckMode("own");
            setEditingRecheckGroupId(null);
          }}>{ui.teacherCreates}</button>
        </div>
        {recheckMode === "generated" ? (
          <div className="recheck-group-list">
            {editableRecheckPlans.map((plan) => {
              const group = activeDiagnosis.groups.find((item) => item.id === plan.groupId);
              return (
                <div className={cx("recheck-question-card", editingRecheckGroupId === plan.groupId && "editing")} key={plan.groupId}>
                  <div className="recheck-question-top">
                    <span className={`group-count ${group?.color ?? "teal"}`}>{group?.count}</span>
                    <div><small>{group?.title}</small><strong>{plan.format}</strong></div>
                    <span className="recheck-question-actions">
                      <button type="button" aria-label={mediumLabel(locale, "Edit recheck question", "पुनर्तपासणी प्रश्न बदला", "पुनर्जांच प्रश्न बदलें")} onClick={() => beginRecheckPlanEdit(plan)}><Pencil size={12} /></button>
                      <button type="button" aria-label={mediumLabel(locale, "Remove recheck question", "पुनर्तपासणी प्रश्न हटवा", "पुनर्जांच प्रश्न हटाएं")} onClick={() => removeRecheckPlan(plan.groupId)}><X size={12} /></button>
                    </span>
                  </div>
                  {editingRecheckGroupId === plan.groupId ? (
                    <div className="recheck-question-editor">
                      <label><span>{mediumLabel(locale, "QUESTION", "प्रश्न", "प्रश्न")}</span><textarea rows={3} value={recheckPlanDraft.question} onChange={(event) => setRecheckPlanDraft({ ...recheckPlanDraft, question: event.target.value })} /></label>
                      <label><span>{mediumLabel(locale, "QUESTION TYPE", "प्रश्न प्रकार", "प्रश्न प्रकार")}</span><input value={recheckPlanDraft.format} onChange={(event) => setRecheckPlanDraft({ ...recheckPlanDraft, format: event.target.value })} /></label>
                      <label><span>{mediumLabel(locale, "WHAT THIS CHECKS", "काय तपासायचे", "क्या जांचना है")}</span><textarea rows={2} value={recheckPlanDraft.checkFor} onChange={(event) => setRecheckPlanDraft({ ...recheckPlanDraft, checkFor: event.target.value })} /></label>
                      <div><button type="button" onClick={() => setEditingRecheckGroupId(null)}>{mediumLabel(locale, "Cancel", "रद्द", "रद्द")}</button><button type="button" onClick={saveRecheckPlanEdit}><Check size={12} /> {mediumLabel(locale, "Save", "जतन करा", "सहेजें")}</button></div>
                    </div>
                  ) : (
                    <><p>{plan.question}</p><em>{ui.checks}: {plan.checkFor}</em></>
                  )}
                </div>
              );
            })}
            {editableRecheckPlans.length === 0 && <p className="empty-questions">{mediumLabel(locale, "Add at least one recheck question before continuing.", "पुढे जाण्यापूर्वी किमान एक पुनर्तपासणी प्रश्न ठेवा.", "आगे बढ़ने से पहले कम से कम एक पुनर्जांच प्रश्न रखें।")}</p>}
          </div>
        ) : (
          <div className="own-recheck-box">
            <small>{ui.teacherRecheckPrompt}</small>
            <textarea value={ownRecheckPrompt} onChange={(event) => setOwnRecheckPrompt(event.target.value)} />
            <p>{ui.recheckPromptHint}</p>
          </div>
        )}
        <PrimaryButton disabled={recheckMode === "generated" ? editableRecheckPlans.length === 0 : !ownRecheckPrompt.trim()} onClick={approveRecheckSet}><Check size={16} /> {ui.approveRecheck}</PrimaryButton>
      </Screen>
    );
  }

  if (screen === "recheck-deliver") {
    return (
      <Screen>
        <ScreenHeader title={ui.giveRecheck} onBack={() => setScreen("recheck-setup")} onHome={() => setScreen("home")} />
        <div className="recheck-ready-card">
          <CheckCircle2 size={22} />
          <strong>{ui.recheckReadyTitle}</strong>
          <p>{recheckMode === "generated" ? mediumLabel(locale, `${editableRecheckPlans.length} group checks · 1-2 questions each · about 8 minutes total`, `${editableRecheckPlans.length} गट तपासण्या · प्रत्येकी १-२ प्रश्न · सुमारे ८ मिनिटे`, `${editableRecheckPlans.length} समूह जांच · हर समूह १-२ प्रश्न · करीब ८ मिनट`) : mediumLabel(locale, "Teacher-created recheck · MARG will map each answer to the group skill.", "शिक्षकांनी तयार केलेली पुनर्तपासणी · MARG प्रत्येक उत्तर गट कौशल्याशी जोडेल.", "शिक्षक द्वारा बनाई पुनर्जांच · MARG हर उत्तर को समूह कौशल से जोड़ेगा.")}</p>
        </div>
        <div className="delivery-option-list">
          <button type="button" onClick={() => setScreen("recheck-print-preview")}><Printer size={16} /><div><strong>{ui.printSlips}</strong><small>{selectedSubject === "mathematics"
            ? mediumLabel(locale, "Separate slips for misconception, catch-up, symbol bridge and extension groups", "गैरसमज, भरपाई, चिन्ह-जोड आणि विस्तार गटांसाठी वेगळ्या स्लिप्स", "गलत धारणा, भरपाई, चिह्न-जोड़ और विस्तार समूहों के लिए अलग पर्चियां")
            : mediumLabel(locale, "Separate slips for vocabulary, sequence, evidence and extension groups", "शब्दार्थ, क्रम, पुरावा आणि विस्तार गटांसाठी वेगळ्या स्लिप्स", "शब्दार्थ, क्रम, प्रमाण और विस्तार समूहों के लिए अलग पर्चियां")}</small></div><ChevronRight size={14} /></button>
          <button type="button" onClick={() => setScreen("recheck-question-list")}><BookOpen size={16} /><div><strong>{ui.readGroupQuestions}</strong><small>{mediumLabel(locale, "Teacher can dictate or write each group's question on the board", "शिक्षक प्रत्येक गटाचा प्रश्न सांगू शकतात किंवा फळ्यावर लिहू शकतात", "शिक्षक हर समूह का प्रश्न बोल सकते हैं या बोर्ड पर लिख सकते हैं")}</small></div><ChevronRight size={14} /></button>
          <button type="button" onClick={() => finishRecheckDelivery()}><Send size={16} /><div><strong>{ui.sendStudentModule}</strong><small>{mediumLabel(locale, "Only for students with linked accounts or home practice access", "जोडलेल्या खात्यांच्या किंवा घर सराव असलेल्या विद्यार्थ्यांसाठी", "लिंक खातों या घर अभ्यास सुविधा वाले विद्यार्थियों के लिए")}</small></div><ChevronRight size={14} /></button>
        </div>
        <p className="muted-center">{ui.recheckDeliveryHint}</p>
      </Screen>
    );
  }

  if (screen === "recheck-print-preview") {
    return (
      <Screen>
        <ScreenHeader title={mediumLabel(locale, "Group-slip print preview", "गट स्लिप प्रिंट पूर्वदृश्य", "समूह स्लिप प्रिंट पूर्वावलोकन")} onBack={() => setScreen("recheck-deliver")} onHome={() => setScreen("home")} />
        <RecheckPrintableSheet subjectId={selectedSubject} subject={selectedLesson.subject} lesson={selectedLesson.lesson} plans={printableRecheckPlans} diagnosis={activeDiagnosis} locale={locale} />
        <PrimaryButton onClick={() => finishRecheckDelivery("recheck-print-preview")}><Printer size={16} /> {mediumLabel(locale, "Print group slips and scan responses", "गट स्लिप प्रिंट करा आणि उत्तरे स्कॅन करा", "समूह स्लिप प्रिंट करें और उत्तर स्कैन करें")} <ChevronRight size={16} /></PrimaryButton>
      </Screen>
    );
  }

  if (screen === "recheck-question-list") {
    return (
      <Screen>
        <ScreenHeader title={mediumLabel(locale, "Read or write group questions", "गट प्रश्न वाचा किंवा लिहा", "समूह प्रश्न पढ़ें या लिखें")} onBack={() => setScreen("recheck-deliver")} onHome={() => setScreen("home")} />
        <RecheckClassQuestionList plans={printableRecheckPlans} diagnosis={activeDiagnosis} subject={selectedLesson.subject} lesson={selectedLesson.lesson} locale={locale} />
        <PrimaryButton onClick={() => finishRecheckDelivery("recheck-question-list")}><Check size={16} /> {mediumLabel(locale, "Questions given · scan responses", "प्रश्न दिले · उत्तरे स्कॅन करा", "प्रश्न दिए · उत्तर स्कैन करें")} <ChevronRight size={16} /></PrimaryButton>
      </Screen>
    );
  }

  if (screen === "recheck-scan") {
    return (
      <Screen>
        <ScreenHeader title={ui.scanRecheck} onBack={() => setScreen(recheckScanBackScreen)} onHome={() => setScreen("home")} />
        <div className="scan-area recheck-scan-area">
          <div className="notebook-page scanning">
            <span className="scan-beam" />
            {selectedSubject === "mathematics" ? (
              <>
                <small>{mediumLabel(locale, "Recheck · Roll 26 · MH-STU-05-026", "पुनर्तपासणी · हजेरी क्र. २६ · MH-STU-05-026", "पुनर्जांच · रोल २६ · MH-STU-05-026")}</small>
                <p><b>{mediumLabel(locale, "Group Q.", "गट प्रश्न", "समूह प्रश्न")}</b> {mediumLabel(locale, "Which is larger: ⅕ or ⅒? Explain using the same roti.", "⅕ आणि ⅒ यांपैकी मोठा अपूर्णांक कोणता? त्याच पोळीचे उदाहरण देऊन समजाव.", "⅕ और ⅒ में कौन-सा भिन्न बड़ा है? उसी रोटी का उदाहरण देकर समझाओ।")}</p>
                <p><b>{mediumLabel(locale, "Reason:", "कारण:", "कारण:")}</b> <span className="scribble">{mediumLabel(locale, "⅕ is larger. The same roti has fewer equal parts, so each piece is larger.", "⅕ मोठा आहे. त्याच पोळीचे कमी समान भाग झाले म्हणून प्रत्येक भाग मोठा आहे.", "⅕ बड़ा है। उसी रोटी के कम समान भाग हुए, इसलिए हर टुकड़ा बड़ा है।")}</span></p>
              </>
            ) : (
              <>
                <small>{mediumLabel(locale, "Recheck · Roll 04 · MH-STU-05-004", "पुनर्तपासणी · हजेरी क्र. ०४ · MH-STU-05-004", "पुनर्जांच · रोल ०४ · MH-STU-05-004")}</small>
                <p><b>{mediumLabel(locale, "Group Q.", "गट प्रश्न", "समूह प्रश्न")}</b> “अनयाने रोपाची काळजी घेतली कारण उताऱ्यात म्हटले आहे...”</p>
                <p><b>{mediumLabel(locale, "Clue:", "संकेत:", "संकेत:")}</b> <span className="scribble">रोपाला पाणी आणि सावली लागते...</span></p>
              </>
            )}
          </div>
          <div className="scan-corners"><span /><span /><span /><span /></div>
        </div>
        <PrimaryButton onClick={finishRecheckScan}><Sparkles size={16} /> {ui.compareInsights}</PrimaryButton>
      </Screen>
    );
  }

  if (screen === "recheck-results") {
    const totalImproved = detailedRecheckResults.reduce((total, result) => total + result.improved, 0);
    const totalStillNeed = detailedRecheckResults.reduce((total, result) => total + result.stillNeed, 0);
    const totalMapped = totalImproved + totalStillNeed;
    return (
      <Screen>
        <ScreenHeader title={ui.recheckInsights} onBack={() => setScreen("subject-workspace")} onHome={() => setScreen("home")} />
        <div className="recheck-scan-summary">
          <strong>{totalMapped} {mediumLabel(locale, "recheck responses mapped", "पुनर्तपासणी उत्तरे मॅप झाली", "पुनर्जांच उत्तर मैप हुए")}</strong>
          <p>{ui.compared}</p>
          <div><span>{detailedRecheckResults.length} {ui.groups}</span><span>{totalImproved} {ui.improved}</span><span>{totalStillNeed} {ui.followUp}</span></div>
        </div>
        <div className="recheck-hero">
          <CheckCircle2 size={25} />
          <div><strong>{totalImproved} {mediumLabel(locale, "learners improved", "विद्यार्थी सुधारले", "विद्यार्थी सुधरे")}</strong><p>{totalStillNeed} {mediumLabel(locale, "still need a smaller follow-up after group-wise support.", "विद्यार्थ्यांना गटनिहाय मदतीनंतर अजून छोटी पुढील मदत हवी.", "विद्यार्थियों को समूहवार सहायता के बाद छोटी अगली सहायता चाहिए.")}</p></div>
        </div>
        <div className="recheck-result-list">
          {detailedRecheckResults.map((result) => {
            const group = activeDiagnosis.groups.find((item) => item.id === result.groupId);
            const total = result.improved + result.stillNeed;
            return (
              <div className="recheck-result-card" key={result.groupId}>
                <div className="recheck-result-top">
                  <span className={`group-count ${group?.color ?? "teal"}`}>{group?.count}</span>
                  <div><small>{group?.title}</small><strong>{result.improved} / {total} {ui.improved}</strong></div>
                  <Badge color={result.stillNeed <= 2 ? "teal" : "amber"}>{result.stillNeed} {ui.followUp}</Badge>
                </div>
                <div className="mini-bar"><span style={{ width: `${Math.round((result.improved / total) * 100)}%` }} /></div>
                <p>{result.insight}</p>
              </div>
            );
          })}
        </div>
        <div className="loop-complete-card">
          <ShieldCheck size={16} />
          <div><strong>{ui.loopComplete}</strong><p>{ui.loopText}</p></div>
        </div>
        <PrimaryButton onClick={() => setScreen("home")}><Home size={16} /> {ui.finishLoop}</PrimaryButton>
      </Screen>
    );
  }

  if (screen === "recheck") {
    return (
      <Screen>
        <ScreenHeader title={mediumLabel(locale, "Recheck results", "पुनर्तपासणी निकाल", "पुनर्जांच परिणाम")} onBack={() => setScreen("home")} onHome={() => setScreen("home")} />
        <div className="recheck-hero"><CheckCircle2 size={25} /><div><strong>{scenario === "fractions" ? mediumLabel(locale, "11 of 14 learners improved", "१४ पैकी ११ विद्यार्थी सुधारले", "१४ में से ११ विद्यार्थी सुधरे") : mediumLabel(locale, "18 of 24 learners improved", "२४ पैकी १८ विद्यार्थी सुधारले", "२४ में से १८ विद्यार्थी सुधरे")}</strong><p>{mediumLabel(locale, "After yesterday's 15-minute remediation", "कालच्या १५ मिनिटांच्या मदत कृतीनंतर", "कल की १५ मिनट की सहायता के बाद")}</p></div></div>
        <div className="bar-chart">
          <Bar label={mediumLabel(locale, "Initial check", "पहिली चाचणी", "पहली जांच")} value={33} text={scenario === "fractions" ? mediumLabel(locale, "14 need support", "१४ विद्यार्थ्यांना मदत हवी", "१४ को सहायता चाहिए") : mediumLabel(locale, "24 need support", "२४ विद्यार्थ्यांना मदत हवी", "२४ को सहायता चाहिए")} color="rose" />
          <Bar label={mediumLabel(locale, "After recheck", "पुनर्तपासणीनंतर", "पुनर्जांच के बाद")} value={74} text={scenario === "fractions" ? mediumLabel(locale, "3 still need support", "३ विद्यार्थ्यांना अजून मदत हवी", "३ को अभी सहायता चाहिए") : mediumLabel(locale, "6 still need support", "६ विद्यार्थ्यांना अजून मदत हवी", "६ को अभी सहायता चाहिए")} color="teal" />
        </div>
        <div className="followup-card"><AlertCircle size={17} /><div><strong>{scenario === "fractions" ? mediumLabel(locale, "3 learners still need a follow-up", "३ विद्यार्थ्यांना पुढील मदत हवी", "३ विद्यार्थियों को आगे सहायता चाहिए") : mediumLabel(locale, "6 learners still need a follow-up", "६ विद्यार्थ्यांना पुढील मदत हवी", "६ विद्यार्थियों को आगे सहायता चाहिए")}</strong><p>{scenario === "fractions" ? mediumLabel(locale, "2 repeat the same misconception. 1 was absent for the remediation activity.", "२ विद्यार्थी तोच गैरसमज पुन्हा करतात. १ विद्यार्थी मदत कृतीला गैरहजर होता.", "२ विद्यार्थी वही गलतफहमी दोहराते हैं। १ विद्यार्थी सहायता गतिविधि में अनुपस्थित था।") : mediumLabel(locale, "4 still need inference practice. 2 need vocabulary catch-up before the next passage.", "४ विद्यार्थ्यांना अनुमान सराव हवा. २ विद्यार्थ्यांना पुढच्या उताऱ्याआधी शब्दार्थ उजळणी हवी.", "४ को अनुमान अभ्यास चाहिए। २ को अगले पाठ से पहले शब्दार्थ catch-up चाहिए।")}</p></div></div>
        <PrimaryButton onClick={() => setScreen("diary")}>{mediumLabel(locale, "Generate diary entry", "दैनंदिनी नोंद तयार करा", "डायरी रिकॉर्ड बनाएं")} <FileText size={16} /></PrimaryButton>
      </Screen>
    );
  }

  if (screen === "diary") {
    return (
      <Screen>
        <ScreenHeader title={mediumLabel(locale, "Teaching diary draft", "अध्यापन दैनंदिनी मसुदा", "शिक्षण डायरी मसौदा")} onBack={() => setScreen("recheck")} onHome={() => setScreen("home")} />
        <div className="diary-card">
          <div className="diary-top"><div><small>{mediumLabel(locale, "13–14 JULY 2026 · CLASS 5", "१३–१४ जुलै २०२६ · इयत्ता ५ वी", "१३–१४ जुलाई २०२६ · कक्षा ५")}</small><strong>{scenario === "fractions" ? mediumLabel(locale, "Comparing unit fractions", "एकक अपूर्णांक तुलना", "इकाई भिन्न तुलना") : mediumLabel(locale, "Reading comprehension · आंब्याचे रोप", "वाचन आकलन · आंब्याचे रोप", "पठन-बोध · आंब्याचे रोप")}</strong></div><Pencil size={16} /></div>
          <p>{scenario === "fractions" ? mediumLabel(locale, "Taught comparison of unit fractions using same-sized roti visuals. Reviewed 38 notebook responses. Identified denominator misconception, visual-to-symbol bridge needs and low-exposure catch-up learners.", "सारख्या आकाराच्या पोळीच्या चित्रांनी एकक अपूर्णांक तुलना शिकवली. ३८ वही उत्तरे तपासली. हराचा गैरसमज, चित्र-ते-चिन्ह पूल आणि कमी उपस्थितीमुळे उजळणी हवी असलेले विद्यार्थी ओळखले.", "एक आकार की रोटी के चित्र से इकाई भिन्न तुलना सिखाई। ३८ कॉपी उत्तर जांचे। हर की गलतफहमी, चित्र-से-चिह्न पुल और कम उपस्थिति के कारण catch-up वाले विद्यार्थी पहचाने।") : mediumLabel(locale, "Read and discussed the passage. Reviewed 38 notebook responses. Identified vocabulary, sequencing and inference support needs.", "उतारा वाचून चर्चा केली. ३८ वही उत्तरे तपासली. शब्दार्थ, घटनाक्रम आणि अनुमान मदतीची गरज ओळखली.", "पाठ पढ़कर चर्चा की। ३८ कॉपी उत्तर जांचे। शब्दार्थ, घटनाक्रम और अनुमान सहायता की जरूरत पहचानी।")}</p>
          <p>{scenario === "fractions" ? mediumLabel(locale, "Conducted paper-folding remediation with peer support. Recheck shows 11 of 14 learners improved. Three require follow-up.", "मित्र-मदतीसह कागदी दुमडी कृती घेतली. पुनर्तपासणीत १४ पैकी ११ विद्यार्थी सुधारले. तिघांना पुढील मदत हवी.", "सहपाठी सहायता के साथ कागज मोड़ गतिविधि की। पुनर्जांच में १४ में से ११ विद्यार्थी सुधरे। तीन को आगे सहायता चाहिए।") : mediumLabel(locale, "Conducted an inference activity and peer-led sequence cards. Recheck shows 18 of 24 learners improved. Six require follow-up.", "अनुमान कृती आणि मित्रांच्या मदतीने घटना-कार्ड सराव घेतला. पुनर्तपासणीत २४ पैकी १८ विद्यार्थी सुधारले. सहा विद्यार्थ्यांना पुढील मदत हवी.", "अनुमान गतिविधि और साथी सहायता से घटना-कार्ड अभ्यास किया। पुनर्जांच में २४ में से १८ विद्यार्थी सुधरे। छह को आगे सहायता चाहिए।")}</p>
        </div>
        <div className="private-card"><ShieldCheck size={16} /><div><strong>{mediumLabel(locale, "Private reflection · only you can see this", "खाजगी चिंतन · फक्त तुम्हाला दिसेल", "निजी चिंतन · केवल आपको दिखेगा")}</strong><p>{scenario === "fractions" ? mediumLabel(locale, "The visual example worked. Next time, add a number-line bridge before moving to symbols.", "दृश्य उदाहरण उपयोगी ठरले. पुढच्या वेळी चिन्हांपूर्वी संख्या-रेषा पूल जोडा.", "दृश्य उदाहरण उपयोगी रहा। अगली बार चिह्नों से पहले संख्या-रेखा पुल जोड़ें।") : mediumLabel(locale, "Most learners found facts in the passage. Next time, pause after each paragraph and model one evidence-based inference.", "बहुतेक विद्यार्थ्यांनी उताऱ्यातील माहिती शोधली. पुढच्या वेळी प्रत्येक परिच्छेदानंतर थांबून एक पुरावा-आधारित अनुमान दाखवा.", "अधिकतर विद्यार्थियों ने पाठ की जानकारी खोजी। अगली बार हर अनुच्छेद के बाद रुककर एक प्रमाण-आधारित अनुमान दिखाएं।")}</p></div></div>
        <PrimaryButton onClick={switchToHeadmaster}>{mediumLabel(locale, "Save to ledger", "दैनंदिन नोंदीत जतन करा", "डायरी में सहेजें")} <Check size={16} /></PrimaryButton>
      </Screen>
    );
  }

  return null;
}

function StudentApp({ screen, setScreen, tr, locale, offline, loggedIn, onLogin }: { screen: string; setScreen: (screen: string) => void; tr: typeof copy.en | typeof copy.mr | typeof copy.hi; locale: Locale; offline: boolean; loggedIn: boolean; onLogin: () => void }) {
  const [completed, setCompleted] = useState<Record<string, boolean>>({});
  const [selectedAnswer, setSelectedAnswer] = useState("");
  const [resourceWatched, setResourceWatched] = useState(false);
  const markComplete = (id: string) => setCompleted((current) => ({ ...current, [id]: true }));
  const actionDone = (id: string) => completed[id];
  const dueCount = ["resource", "practice", "homework", "parent"].filter((id) => !completed[id]).length;

  const studentUi = {
    en: {
      loginTitle: "Student sign in",
      loginSub: "Use your APAAR ID to open learning actions assigned by your teacher.",
      apaar: "APAAR ID",
      pin: "Learning PIN",
      signIn: "Open my learning actions",
      greeting: "Hi, Aditi",
      identityLine: "APAAR ID · 3456 7890 1202",
      schoolLine: "Class 5 · Z P School Bhor",
      todayTitle: "Learning actions for today",
      todaySub: "Sunita Patil has sent short practice based on your latest class check.",
      dueText: `${dueCount} actions still open`,
      summaryTitle: "Why these actions?",
      summaryText: "MARG saw that fraction comparison needs a same-whole reminder. Do the visual recap first, then try the short practice.",
      teacherBadge: "Assigned by Sunita Patil",
      resourceTitle: "Watch DIKSHA visual recap",
      resourceText: "Same-sized rotis: why ¼ is bigger than ⅛.",
      resourceTime: "8 min · video + audio",
      practiceTitle: "Try MARG practice",
      practiceText: "Choose, explain and get a hint without seeing the answer first.",
      homeworkTitle: "Personalized homework",
      homeworkText: "Draw two same-sized circles and write one reason.",
      parentTitle: "Parent companion",
      parentText: "A simple roti or paper-circle activity for home.",
      progressTitle: "My progress",
      parentLink: "Parent can listen, ask two questions and tell teacher if help is needed.",
      download: "Download offline practice pack",
      resourceScreen: "DIKSHA resource",
      resourceNote: "Teacher-selected · opens offline if cached",
      resourcePrompt: "Watch the short recap, then say the rule aloud once.",
      resourceButton: "Mark watched",
      practiceScreen: "Practice · Fractions",
      step: "Question 1 of 3",
      concept: "SAME-WHOLE COMPARISON",
      question: "Both rotis are the same size. Which piece is bigger?",
      helpHint: "MARG explains the idea. It will not reveal the answer.",
      explainTitle: "Small hint",
      audioLabel: "AUDIO EXPLANATION · ENGLISH",
      audioTitle: "More parts means smaller pieces",
      audioText: "If the whole is the same size, cutting it into more equal parts makes each piece smaller. First check: are both wholes equal?",
      visualText: "Same whole",
      visualStrong: "More parts → smaller piece",
      tryAgain: "Back to practice",
      correct: "Good. ¼ is larger because 4 equal parts make bigger pieces than 8 equal parts.",
      chooseHint: "Choose an answer to continue.",
      homeworkScreen: "Personalized homework",
      homeworkPrompt: "Draw two same-sized circles. Shade ¼ in one and ⅛ in the other. Write: “¼ is larger because…”",
      homeworkCheck: "Upload later or show notebook tomorrow",
      submitHomework: "Mark homework done",
      parentHero: "Parent companion",
      parentSub: "No textbook needed · 5 minutes · works on shared phone",
      activityLabel: "HOME ACTIVITY",
      activityTitle: "Use one roti or paper circle",
      steps: ["Fold once and again to show 4 equal parts.", "Fold another circle to show 8 equal parts.", "Ask Aditi to hold one piece from each and explain which is larger."],
      playInstructions: "Play parent instructions",
      helpText: "Tell the teacher if there is no device, no material, or Aditi is still confused.",
      completeParent: "Mark parent activity done",
      done: "Done",
      start: "Start",
      continue: "Continue",
    },
    mr: {
      loginTitle: "विद्यार्थी प्रवेश",
      loginSub: "शिक्षकांनी दिलेल्या शिकण्याच्या कृती पाहण्यासाठी APAAR ID वापरा.",
      apaar: "APAAR ID",
      pin: "शिकण्याचा PIN",
      signIn: "माझ्या कृती उघडा",
      greeting: "नमस्कार, Aditi",
      identityLine: "APAAR ID · 3456 7890 1202",
      schoolLine: "इयत्ता ५ वी · जि. प. शाळा भोर",
      todayTitle: "आजच्या शिकण्याच्या कृती",
      todaySub: "Sunita Patil यांनी अलीकडील वर्ग तपासणीवरून छोटा सराव पाठवला आहे.",
      dueText: `${dueCount} कृती अजून बाकी`,
      summaryTitle: "या कृती का?",
      summaryText: "अपूर्णांक तुलना करताना समान पूर्ण आठवणे गरजेचे आहे. आधी दृश्य उजळणी करा, मग छोटा सराव सोडवा.",
      teacherBadge: "Sunita Patil यांनी दिले",
      resourceTitle: "DIKSHA दृश्य उजळणी पाहा",
      resourceText: "सारख्या आकाराच्या पोळ्या: ¼ हा ⅛ पेक्षा मोठा का.",
      resourceTime: "८ मिनिटे · व्हिडिओ + ऑडिओ",
      practiceTitle: "MARG सराव करा",
      practiceText: "उत्तर निवडा, कारण सांगा आणि आधी संकेत घ्या.",
      homeworkTitle: "वैयक्तिक गृहपाठ",
      homeworkText: "दोन समान वर्तुळे काढा आणि एक कारण लिहा.",
      parentTitle: "पालक साथी",
      parentText: "घरी पोळी किंवा कागदी वर्तुळाचा सोपा उपक्रम.",
      progressTitle: "माझी प्रगती",
      parentLink: "पालक ऐकू शकतात, दोन प्रश्न विचारू शकतात आणि मदत हवी असल्यास शिक्षकांना कळवू शकतात.",
      download: "ऑफलाइन सराव पॅक डाउनलोड करा",
      resourceScreen: "DIKSHA साधन",
      resourceNote: "शिक्षकांनी निवडलेले · कॅश असल्यास ऑफलाइन चालते",
      resourcePrompt: "छोटी उजळणी पाहा, मग नियम एकदा मोठ्याने सांगा.",
      resourceButton: "पाहिले म्हणून नोंदवा",
      practiceScreen: "सराव · अपूर्णांक",
      step: "प्रश्न १ / ३",
      concept: "समान पूर्णाची तुलना",
      question: "दोन्ही पोळ्या सारख्या आकाराच्या आहेत. कोणता तुकडा मोठा आहे?",
      helpHint: "MARG संकल्पना समजावतो. तो थेट उत्तर सांगणार नाही.",
      explainTitle: "छोटा संकेत",
      audioLabel: "ऑडिओ स्पष्टीकरण · मराठी",
      audioTitle: "भाग जास्त झाले की तुकडे लहान होतात",
      audioText: "पूर्ण आकार समान असेल, तर जास्त समान भाग केले की प्रत्येक तुकडा लहान होतो. आधी तपासा: दोन्ही पूर्ण समान आहेत का?",
      visualText: "समान पूर्ण",
      visualStrong: "जास्त भाग → लहान तुकडा",
      tryAgain: "सरावाकडे परत",
      correct: "छान. ¼ मोठा आहे कारण ४ समान भागांचे तुकडे ८ भागांच्या तुकड्यांपेक्षा मोठे असतात.",
      chooseHint: "पुढे जाण्यासाठी उत्तर निवडा.",
      homeworkScreen: "वैयक्तिक गृहपाठ",
      homeworkPrompt: "दोन समान वर्तुळे काढा. एका वर्तुळात ¼ आणि दुसऱ्यात ⅛ रंगवा. लिहा: “¼ मोठा आहे कारण...”",
      homeworkCheck: "नंतर अपलोड करा किंवा उद्या वही दाखवा",
      submitHomework: "गृहपाठ पूर्ण म्हणून नोंदवा",
      parentHero: "पालक साथी",
      parentSub: "पाठ्यपुस्तक नको · ५ मिनिटे · शेअर्ड फोनवर चालते",
      activityLabel: "घरचा उपक्रम",
      activityTitle: "एक पोळी किंवा कागदी वर्तुळ वापरा",
      steps: ["४ समान भाग दाखवण्यासाठी एकदा आणि पुन्हा दुमडा.", "दुसरे वर्तुळ ८ समान भागांसाठी दुमडा.", "प्रत्येकातून एक तुकडा हातात देऊन कोणता मोठा ते Aditi ला सांगायला सांगा."],
      playInstructions: "पालक सूचना ऐका",
      helpText: "डिव्हाइस, साहित्य नसेल किंवा Aditi अजून गोंधळली असेल तर शिक्षकांना कळवा.",
      completeParent: "पालक उपक्रम पूर्ण",
      done: "पूर्ण",
      start: "सुरू करा",
      continue: "पुढे",
    },
    hi: {
      loginTitle: "विद्यार्थी लॉगिन",
      loginSub: "शिक्षक द्वारा भेजी सीखने की कार्रवाइयां खोलने के लिए APAAR ID उपयोग करें.",
      apaar: "APAAR ID",
      pin: "सीखने का PIN",
      signIn: "मेरी सीखने की कार्रवाइयां खोलें",
      greeting: "नमस्ते, Aditi",
      identityLine: "APAAR ID · 3456 7890 1202",
      schoolLine: "कक्षा ५ · जि. प. विद्यालय भोर",
      todayTitle: "आज की सीखने की कार्रवाइयां",
      todaySub: "Sunita Patil ने हाल की कक्षा जांच के आधार पर छोटा अभ्यास भेजा है.",
      dueText: `${dueCount} कार्य अभी खुले हैं`,
      summaryTitle: "ये कार्य क्यों?",
      summaryText: "भिन्न तुलना में समान पूर्ण याद रखना जरूरी है। पहले दृश्य दोहराव करें, फिर छोटा अभ्यास करें.",
      teacherBadge: "Sunita Patil ने दिया",
      resourceTitle: "DIKSHA दृश्य दोहराव देखें",
      resourceText: "एक जैसी रोटियां: ¼, ⅛ से बड़ा क्यों है.",
      resourceTime: "८ मिनट · वीडियो + ऑडियो",
      practiceTitle: "MARG अभ्यास करें",
      practiceText: "उत्तर चुनें, कारण बताएं और पहले संकेत लें.",
      homeworkTitle: "व्यक्तिगत गृहकार्य",
      homeworkText: "दो समान वृत्त बनाएं और एक कारण लिखें.",
      parentTitle: "अभिभावक साथी",
      parentText: "घर पर रोटी या कागज के वृत्त से सरल गतिविधि.",
      progressTitle: "मेरी प्रगति",
      parentLink: "अभिभावक सुन सकते हैं, दो प्रश्न पूछ सकते हैं और जरूरत हो तो शिक्षक को बता सकते हैं.",
      download: "ऑफलाइन अभ्यास पैक डाउनलोड करें",
      resourceScreen: "DIKSHA संसाधन",
      resourceNote: "शिक्षक द्वारा चुना गया · कैश हो तो ऑफलाइन चलता है",
      resourcePrompt: "छोटा दोहराव देखें, फिर नियम एक बार बोलकर बताएं.",
      resourceButton: "देख लिया",
      practiceScreen: "अभ्यास · भिन्न",
      step: "प्रश्न १ / ३",
      concept: "समान पूर्ण तुलना",
      question: "दोनों रोटियां एक ही आकार की हैं। कौन सा टुकड़ा बड़ा है?",
      helpHint: "MARG विचार समझाता है। वह सीधा उत्तर नहीं बताएगा.",
      explainTitle: "छोटा संकेत",
      audioLabel: "ऑडियो स्पष्टीकरण · हिंदी",
      audioTitle: "भाग अधिक तो टुकड़े छोटे",
      audioText: "अगर पूरा आकार समान है, तो अधिक बराबर भाग करने पर हर टुकड़ा छोटा होता है। पहले जांचें: दोनों पूर्ण समान हैं?",
      visualText: "समान पूर्ण",
      visualStrong: "अधिक भाग → छोटा टुकड़ा",
      tryAgain: "अभ्यास पर लौटें",
      correct: "अच्छा. ¼ बड़ा है क्योंकि ४ बराबर भागों के टुकड़े ८ भागों के टुकड़ों से बड़े होते हैं.",
      chooseHint: "आगे बढ़ने के लिए उत्तर चुनें.",
      homeworkScreen: "व्यक्तिगत गृहकार्य",
      homeworkPrompt: "दो समान वृत्त बनाएं। एक में ¼ और दूसरे में ⅛ रंगें। लिखें: “¼ बड़ा है क्योंकि...”",
      homeworkCheck: "बाद में अपलोड करें या कल कॉपी दिखाएं",
      submitHomework: "गृहकार्य पूरा करें",
      parentHero: "अभिभावक साथी",
      parentSub: "पाठ्यपुस्तक जरूरी नहीं · ५ मिनट · साझा फोन पर चलता है",
      activityLabel: "घर की गतिविधि",
      activityTitle: "एक रोटी या कागज का गोला उपयोग करें",
      steps: ["४ बराबर भाग दिखाने के लिए एक बार और फिर मोड़ें.", "दूसरे गोले को ८ बराबर भागों के लिए मोड़ें.", "हर एक से एक टुकड़ा हाथ में देकर Aditi से पूछें कौन सा बड़ा है."],
      playInstructions: "अभिभावक निर्देश सुनें",
      helpText: "डिवाइस, सामग्री न हो या Aditi अभी भी उलझी हो तो शिक्षक को बताएं.",
      completeParent: "अभिभावक गतिविधि पूरी",
      done: "पूरा",
      start: "शुरू करें",
      continue: "आगे",
    },
  }[locale];

  const actionCards = [
    { id: "resource", color: "teal", icon: <BookOpen size={18} />, title: studentUi.resourceTitle, text: studentUi.resourceText, meta: studentUi.resourceTime, screen: "resource" },
    { id: "practice", color: "indigo", icon: <Calculator size={18} />, title: studentUi.practiceTitle, text: studentUi.practiceText, meta: mediumLabel(locale, "10 min · 3 questions", "१० मिनिटे · ३ प्रश्न", "१० मिनट · ३ प्रश्न"), screen: "practice" },
    { id: "homework", color: "amber", icon: <Pencil size={18} />, title: studentUi.homeworkTitle, text: studentUi.homeworkText, meta: mediumLabel(locale, "Due tomorrow", "उद्या द्यायचे", "कल देना है"), screen: "homework" },
    { id: "parent", color: "rose", icon: <CircleUserRound size={18} />, title: studentUi.parentTitle, text: studentUi.parentText, meta: mediumLabel(locale, "5 min", "५ मिनिटे", "५ मिनट"), screen: "parent" },
  ];

  if (!loggedIn) {
    return (
      <div className="student-login">
        <div className="student-login-hero">
          <Brand />
          <span>{mediumLabel(locale, "APAAR-linked learner workspace", "APAAR जोडलेले विद्यार्थी कार्यक्षेत्र", "APAAR-लिंक विद्यार्थी कार्यक्षेत्र")}</span>
          <h2>{studentUi.loginTitle}</h2>
          <p>{studentUi.loginSub}</p>
        </div>
        <div className="student-login-card">
          <label><span>{studentUi.apaar}</span><input value="3456 7890 1202" readOnly /></label>
          <label><span>{studentUi.pin}</span><input value="2806" readOnly type="password" /></label>
          <button onClick={onLogin}><LogIn size={15} /> {studentUi.signIn}</button>
          <p>{mediumLabel(locale, "Aditi Shinde · Class 5 · Z P School Bhor", "Aditi Shinde · इयत्ता ५ वी · जि. प. शाळा भोर", "Aditi Shinde · कक्षा ५ · जि. प. विद्यालय भोर")}</p>
        </div>
      </div>
    );
  }

  if (screen === "resource") {
    return (
      <Screen>
        <ScreenHeader title={studentUi.resourceScreen} onBack={() => setScreen("home")} onHome={() => setScreen("home")} />
        <div className="student-resource-hero">
          <div className="video-preview student-video"><span>▶</span><small>DIKSHA<br />Grade 5 Math</small></div>
          <div><small>{studentUi.resourceNote}</small><strong>{studentUi.resourceTitle}</strong><p>{studentUi.resourcePrompt}</p></div>
        </div>
        <div className="student-rule-card">
          <small>{mediumLabel(locale, "REMEMBER", "लक्षात ठेवा", "याद रखें")}</small>
          <strong>{mediumLabel(locale, "Same whole first. More equal parts means each part is smaller.", "आधी समान पूर्ण. जास्त समान भाग म्हणजे प्रत्येक तुकडा लहान.", "पहले समान पूर्ण। अधिक बराबर भाग मतलब हर टुकड़ा छोटा.")}</strong>
          <div className="student-mini-visual"><FractionVisual slices={4} /><ArrowRight size={16} /><FractionVisual slices={8} /></div>
        </div>
        <PrimaryButton onClick={() => { setResourceWatched(true); markComplete("resource"); setScreen("practice"); }}>{resourceWatched || actionDone("resource") ? studentUi.continue : studentUi.resourceButton} <ArrowRight size={15} /></PrimaryButton>
      </Screen>
    );
  }

  if (screen === "practice") {
    const answered = selectedAnswer !== "";
    const correct = selectedAnswer === "¼";
    return (
      <Screen>
        <ScreenHeader title={studentUi.practiceScreen} onBack={() => setScreen("home")} onHome={() => setScreen("home")} />
        <div className="practice-step">{studentUi.step} <span>{actionDone("practice") ? studentUi.done : "1 / 3"}</span></div>
        <div className="practice-card">
          <small>{studentUi.concept}</small>
          <h2>{studentUi.question}</h2>
          <div className="roti-row"><FractionVisual slices={4} /><strong>{mediumLabel(locale, "OR", "किंवा", "या")}</strong><FractionVisual slices={8} /></div>
          <div className="answer-row">
            {["¼", "⅛"].map((answer) => <button key={answer} className={cx(selectedAnswer === answer && "selected", answered && answer === "¼" && "correct", selectedAnswer === answer && !correct && "wrong")} onClick={() => setSelectedAnswer(answer)}>{answer}</button>)}
          </div>
        </div>
        {answered ? <div className={cx("student-feedback", correct ? "correct" : "wrong")}><CheckCircle2 size={16} /><p>{correct ? studentUi.correct : studentUi.audioText}</p></div> : <button className="ai-help" onClick={() => setScreen("explain")}><Sparkles size={16} /> {tr.explain}</button>}
        <p className="muted-center">{answered ? mediumLabel(locale, "MARG saves the explanation, not just the answer.", "MARG फक्त उत्तर नाही तर कारणही जतन करतो.", "MARG केवल उत्तर नहीं, कारण भी सहेजता है.") : studentUi.helpHint}</p>
        <PrimaryButton onClick={() => { markComplete("practice"); setScreen("home"); }} disabled={!answered}>{answered ? studentUi.done : studentUi.chooseHint}</PrimaryButton>
      </Screen>
    );
  }

  if (screen === "explain") {
    return (
      <Screen>
        <ScreenHeader title={studentUi.explainTitle} onBack={() => setScreen("practice")} onHome={() => setScreen("home")} />
        <div className="audio-lesson">
          <div className="audio-icon"><Headphones size={25} /></div>
          <div><small>{studentUi.audioLabel}</small><strong>{studentUi.audioTitle}</strong><p>{studentUi.audioText}</p></div>
          <button><Headphones size={15} /> {tr.listen} · 0:42</button>
        </div>
        <div className="visual-explanation"><FractionVisual slices={4} /><ArrowRight size={18} /><span>{studentUi.visualText}<br /><strong>{studentUi.visualStrong}</strong></span></div>
        <PrimaryButton onClick={() => setScreen("practice")}>{studentUi.tryAgain} <RefreshCw size={16} /></PrimaryButton>
      </Screen>
    );
  }

  if (screen === "homework") {
    return (
      <Screen>
        <ScreenHeader title={studentUi.homeworkScreen} onBack={() => setScreen("home")} onHome={() => setScreen("home")} />
        <div className="student-homework-card">
          <small>{mediumLabel(locale, "PERSONALIZED BY TEACHER", "शिक्षकांनी वैयक्तिक केलेले", "शिक्षक द्वारा व्यक्तिगत")}</small>
          <strong>{studentUi.homeworkPrompt}</strong>
          <div className="homework-paper-preview"><span>¼</span><span>⅛</span><p>{mediumLabel(locale, "My reason: ____________________", "माझे कारण: ____________________", "मेरा कारण: ____________________")}</p></div>
          <p>{studentUi.homeworkCheck}</p>
        </div>
        <PrimaryButton onClick={() => { markComplete("homework"); setScreen("home"); }}><Check size={15} /> {studentUi.submitHomework}</PrimaryButton>
      </Screen>
    );
  }

  if (screen === "parent") {
    return (
      <Screen>
        <ScreenHeader title={tr.parentMode} onBack={() => setScreen("home")} onHome={() => setScreen("home")} />
        <div className="parent-hero"><CircleUserRound size={30} /><div><strong>{studentUi.parentHero}</strong><p>{studentUi.parentSub}</p></div></div>
        <div className="home-activity"><small>{studentUi.activityLabel}</small><h3>{studentUi.activityTitle}</h3><ol>{studentUi.steps.map((step) => <li key={step}>{step}</li>)}</ol><button><Headphones size={15} /> {studentUi.playInstructions}</button></div>
        <button className="help-box"><HelpCircle size={17} /><div><strong>{tr.needsHelp}</strong><p>{studentUi.helpText}</p></div><ChevronRight size={16} /></button>
        <PrimaryButton onClick={() => { markComplete("parent"); setScreen("home"); }}><Check size={15} /> {studentUi.completeParent}</PrimaryButton>
      </Screen>
    );
  }

  return (
    <Screen>
      {offline && <OfflineNotice locale={locale} />}
      <div className="student-profile-hero">
        <div className="avatar">AS</div>
        <div><small>{studentUi.identityLine}</small><h2>{studentUi.greeting}</h2><p>{studentUi.schoolLine}</p></div>
      </div>
      <div className="student-today-card">
        <div className="task-top"><Badge color="indigo">{studentUi.teacherBadge}</Badge><span>{studentUi.dueText}</span></div>
        <h3>{studentUi.todayTitle}</h3>
        <p>{studentUi.todaySub}</p>
      </div>
      <div className="student-why-card">
        <Sparkles size={16} />
        <div><strong>{studentUi.summaryTitle}</strong><p>{studentUi.summaryText}</p></div>
      </div>
      <div className="student-action-list">
        {actionCards.map((item) => (
          <button key={item.id} className={cx("student-action-card", item.color, actionDone(item.id) && "done")} onClick={() => setScreen(item.screen)}>
            <span>{actionDone(item.id) ? <CheckCircle2 size={18} /> : item.icon}</span>
            <div><small>{item.meta}</small><strong>{item.title}</strong><p>{item.text}</p></div>
            <em>{actionDone(item.id) ? studentUi.done : studentUi.start}</em>
          </button>
        ))}
      </div>
      <div className="section-title"><span>{studentUi.progressTitle}</span></div>
      <div className="skill-list student-progress-list">
        <Skill label={mediumLabel(locale, "Watched visual recap", "दृश्य उजळणी पाहिली", "दृश्य दोहराव देखा")} status={actionDone("resource") ? studentUi.done : studentUi.start} color={actionDone("resource") ? "teal" : "indigo"} />
        <Skill label={mediumLabel(locale, "Tried fraction practice", "अपूर्णांक सराव केला", "भिन्न अभ्यास किया")} status={actionDone("practice") ? studentUi.done : studentUi.start} color={actionDone("practice") ? "teal" : "amber"} />
        <Skill label={mediumLabel(locale, "Home activity with parent", "पालकांसोबत घरचा उपक्रम", "अभिभावक के साथ घर गतिविधि")} status={actionDone("parent") ? studentUi.done : mediumLabel(locale, "Optional support", "ऐच्छिक मदत", "वैकल्पिक सहायता")} color="indigo" />
      </div>
      <button className="parent-link" onClick={() => setScreen("parent")}><CircleUserRound size={18} /><div><strong>{tr.parentMode}</strong><p>{studentUi.parentLink}</p></div><ChevronRight size={16} /></button>
      <button className="download-link"><Download size={15} /> {studentUi.download}</button>
    </Screen>
  );
}

function TeacherLogin({ locale, onLogin }: { locale: Locale; onLogin: () => void }) {
  const [shalarthId, setShalarthId] = useState("1029384756");
  const [password, setPassword] = useState("Marg@2026");
  const [showPassword, setShowPassword] = useState(false);
  const loginCopy = {
    en: {
      ministry: "MINISTRY OF EDUCATION",
      department: "Department of School Education & Literacy",
      title: "Teacher sign in",
      subtitle: "Access MARG securely with your existing Shalarth staff identity.",
      workspace: "Teacher workspace",
      welcome: "Welcome back",
      account: "Use the account linked to your school profile.",
      shalarthId: "Shalarth ID",
      password: "Password",
      remember: "Remember this device",
      forgot: "Forgot password?",
      signIn: "Sign in securely",
      linkedSchool: "LINKED SCHOOL PROFILE",
      showPassword: "Show password",
      hidePassword: "Hide password",
    },
    mr: {
      ministry: "शिक्षण मंत्रालय",
      department: "शालेय शिक्षण आणि साक्षरता विभाग",
      title: "शिक्षक प्रवेश",
      subtitle: "तुमच्या शालार्थ कर्मचारी ओळखीद्वारे MARG मध्ये सुरक्षितपणे प्रवेश करा.",
      workspace: "शिक्षक कार्यक्षेत्र",
      welcome: "पुन्हा स्वागत आहे",
      account: "तुमच्या शाळेशी जोडलेले खाते वापरा.",
      shalarthId: "शालार्थ आयडी",
      password: "पासवर्ड",
      remember: "हे उपकरण लक्षात ठेवा",
      forgot: "पासवर्ड विसरलात?",
      signIn: "सुरक्षितपणे प्रवेश करा",
      linkedSchool: "जोडलेली शाळा",
      showPassword: "पासवर्ड दाखवा",
      hidePassword: "पासवर्ड लपवा",
    },
    hi: {
      ministry: "शिक्षा मंत्रालय",
      department: "स्कूल शिक्षा और साक्षरता विभाग",
      title: "शिक्षक लॉगिन",
      subtitle: "अपनी मौजूदा शालार्थ कर्मचारी पहचान से MARG में सुरक्षित रूप से प्रवेश करें।",
      workspace: "शिक्षक कार्यक्षेत्र",
      welcome: "पुनः स्वागत है",
      account: "अपने विद्यालय से जुड़ा खाता उपयोग करें।",
      shalarthId: "शालार्थ आईडी",
      password: "पासवर्ड",
      remember: "इस डिवाइस को याद रखें",
      forgot: "पासवर्ड भूल गए?",
      signIn: "सुरक्षित रूप से लॉगिन करें",
      linkedSchool: "जुड़ा हुआ विद्यालय",
      showPassword: "पासवर्ड दिखाएं",
      hidePassword: "पासवर्ड छिपाएं",
    },
  }[locale];

  return (
    <div className="teacher-login">
      <div className="login-hero">
        <div className="login-gov-mark"><span /><span /><span /></div>
        <small>{loginCopy.ministry}</small>
        <strong className="login-department">{loginCopy.department}</strong>
        <h2>{loginCopy.title}</h2>
        <p>{loginCopy.subtitle}</p>
      </div>

      <div className="login-body">
        <div className="login-brand"><Brand /><span>{loginCopy.workspace}</span></div>
        <div className="login-intro">
          <h3>{loginCopy.welcome}</h3>
          <p>{loginCopy.account}</p>
        </div>

        <label className="login-label">
          <span>{loginCopy.shalarthId}</span>
          <div className="login-input"><CircleUserRound size={16} /><input value={shalarthId} onChange={(event) => setShalarthId(event.target.value)} inputMode="numeric" aria-label="Shalarth ID" /></div>
        </label>
        <label className="login-label">
          <span>{loginCopy.password}</span>
          <div className="login-input"><LockKeyhole size={16} /><input value={password} onChange={(event) => setPassword(event.target.value)} type={showPassword ? "text" : "password"} aria-label="Password" /><button type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? loginCopy.hidePassword : loginCopy.showPassword}>{showPassword ? <EyeOff size={15} /> : <Eye size={15} />}</button></div>
        </label>

        <div className="login-meta">
          <label><input type="checkbox" defaultChecked /> {loginCopy.remember}</label>
          <button>{loginCopy.forgot}</button>
        </div>

        <button className="login-button" onClick={onLogin}><LogIn size={16} /> {loginCopy.signIn}</button>

        <div className="linked-school"><ShieldCheck size={15} /><div><small>{loginCopy.linkedSchool}</small><strong>UDISE · 27250808301</strong></div></div>
      </div>
    </div>
  );
}

function HeadmasterApp({ screen, setScreen, tr, locale }: { screen: string; setScreen: (screen: string) => void; tr: typeof copy.en | typeof copy.mr | typeof copy.hi; locale: Locale }) {
  const dashboard = {
    title: mediumLabel(locale, "Headmaster dashboard", "मुख्याध्यापक डॅशबोर्ड", "प्रधानाध्यापक डैशबोर्ड"),
    subtitle: mediumLabel(locale, "Z P School Bhor · UDISE 27250808301", "जि. प. शाळा भोर · UDISE 27250808301", "जि. प. विद्यालय भोर · UDISE 27250808301"),
    aiTitle: mediumLabel(locale, "AI priority for this week", "या आठवड्याची AI प्राधान्य सूचना", "इस सप्ताह की AI प्राथमिकता"),
    aiText: mediumLabel(
      locale,
      "Class 5 maths support is active, but only 58% of follow-up tasks are complete at home. Ask teachers to keep one in-school fallback for learners without steady device access.",
      "इयत्ता ५ वी गणित मदत सुरू आहे, पण घरच्या follow-up पैकी फक्त ५८% पूर्ण झाले आहेत. नियमित डिव्हाइस नसलेल्या विद्यार्थ्यांसाठी शाळेत एक fallback सराव ठेवा.",
      "कक्षा ५ गणित सहायता चल रही है, लेकिन घर follow-up के केवल ५८% कार्य पूरे हैं। स्थिर device access न होने वाले विद्यार्थियों के लिए स्कूल में एक fallback अभ्यास रखें.",
    ),
  };
  const localizedBarriers = locale === "en" ? barriers : locale === "mr"
    ? [
      { count: 7, label: "घरी सराव वारंवार अपूर्ण", note: "गेल्या ३ आठवड्यांचा नमुना; शिक्षक पुष्टी आवश्यक", color: "rose" },
      { count: 4, label: "सामायिक फोन मर्यादा कळवली", note: "पालक साथी मदत विनंत्या", color: "amber" },
      { count: 3, label: "शाळेनंतर घरकामाची माहिती", note: "शिक्षकांनी तपासलेल्या नोंदी", color: "indigo" },
      { count: 2, label: "हंगामी प्रवास अपेक्षित", note: "पालक माहिती; catch-up पॅक तयार करा", color: "teal" },
    ]
    : [
      { count: 7, label: "घर अभ्यास बार-बार अधूरा", note: "पिछले ३ सप्ताह का पैटर्न; शिक्षक पुष्टि जरूरी", color: "rose" },
      { count: 4, label: "साझा फोन सीमा बताई गई", note: "अभिभावक साथी सहायता अनुरोध", color: "amber" },
      { count: 3, label: "स्कूल के बाद घरकाम की सूचना", note: "शिक्षक द्वारा सत्यापित नोट्स", color: "indigo" },
      { count: 2, label: "मौसमी यात्रा अपेक्षित", note: "अभिभावक सूचना; catch-up pack तैयार करें", color: "teal" },
    ];
  const teacherActions = [
    {
      name: "Sunita Patil",
      klass: mediumLabel(locale, "Class 5 · Mathematics", "इयत्ता ५ वी · गणित", "कक्षा ५ · गणित"),
      status: mediumLabel(locale, "Support loop active", "मदत चक्र सुरू", "सहायता चक्र सक्रिय"),
      note: mediumLabel(locale, "18 learners grouped; DIKSHA + paper fallback assigned", "१८ विद्यार्थी गटबद्ध; DIKSHA + कागदी fallback दिले", "१८ विद्यार्थी समूहित; DIKSHA + paper fallback भेजा"),
      percent: 76,
      color: "teal",
    },
    {
      name: "Ramesh Jadhav",
      klass: mediumLabel(locale, "Class 4 · Marathi", "इयत्ता ४ थी · मराठी", "कक्षा ४ · मराठी"),
      status: mediumLabel(locale, "Needs recheck", "पुनर्तपासणी हवी", "पुनर्जांच चाहिए"),
      note: mediumLabel(locale, "Inference group planned; scan not completed", "अनुमान गट नियोजित; scan पूर्ण नाही", "अनुमान समूह तय; scan पूरा नहीं"),
      percent: 48,
      color: "amber",
    },
    {
      name: "Farida Shaikh",
      klass: mediumLabel(locale, "Class 3 · Mathematics", "इयत्ता ३ री · गणित", "कक्षा ३ · गणित"),
      status: mediumLabel(locale, "On track", "योग्य मार्गावर", "सही चल रहा"),
      note: mediumLabel(locale, "Place-value misconceptions reduced after retest", "पुनर्तपासणीनंतर स्थानिक किंमत चुका कमी", "पुनर्जांच के बाद स्थान-मूल्य गलतियां कम"),
      percent: 83,
      color: "indigo",
    },
  ];

  if (screen === "balance") {
    return (
      <Screen>
        <ScreenHeader title={tr.assessment} onBack={() => setScreen("home")} onHome={() => setScreen("home")} />
        <p className="screen-intro">{mediumLabel(locale, "Are classroom checks developing a broad range of learning dimensions?", "वर्गातील चाचण्या शिकण्याचे विविध पैलू विकसित करत आहेत का?", "क्या कक्षा जांच सीखने के अलग-अलग पहलुओं को विकसित कर रही हैं?")}</p>
        <div className="balance-card hm-balance-card">
          <div className="balance-top"><div><small>{mediumLabel(locale, "SCHOOL · LAST 30 DAYS", "शाळा · गेले ३० दिवस", "स्कूल · पिछले ३० दिन")}</small><strong>214 {mediumLabel(locale, "questions reviewed", "प्रश्न तपासले", "प्रश्न जांचे")}</strong></div><Badge color="amber">{mediumLabel(locale, "Nudge teachers", "शिक्षकांना सूचना", "शिक्षक सुझाव")}</Badge></div>
          <BalanceRow label={mediumLabel(locale, "Recall / identify", "आठवण / ओळख", "स्मरण / पहचान")} value={88} />
          <BalanceRow label={mediumLabel(locale, "Conceptual understanding", "संकल्पना समज", "संकल्पना समझ")} value={71} />
          <BalanceRow label={mediumLabel(locale, "Visual representation", "चित्रात्मक मांडणी", "चित्र प्रस्तुतीकरण")} value={56} />
          <BalanceRow label={mediumLabel(locale, "Real-world application", "दैनंदिन उपयोग", "दैनिक उपयोग")} value={44} />
          <BalanceRow label={mediumLabel(locale, "Reasoning & explanation", "कारण आणि स्पष्टीकरण", "कारण और स्पष्टीकरण")} value={31} />
        </div>
        <div className="hm-recommendation"><Lightbulb size={18} /><div><strong>{mediumLabel(locale, "Academic mentor nudge", "शैक्षणिक मार्गदर्शक सूचना", "शैक्षणिक मार्गदर्शक सुझाव")}</strong><p>{mediumLabel(locale, "In the next teacher meeting, ask each teacher to add one “why” question and one “show with a drawing” question to every 5-minute check.", "पुढील शिक्षक बैठकीत प्रत्येक ५ मिनिटांच्या चाचणीत एक “का?” आणि एक “चित्राने दाखवा” प्रश्न जोडायला सांगा.", "अगली शिक्षक बैठक में हर ५ मिनट जांच में एक “क्यों?” और एक “चित्र से दिखाओ” प्रश्न जोड़ने को कहें.")}</p></div></div>
        <button className="secondary-action"><Send size={15} /> {mediumLabel(locale, "Share balanced question examples", "संतुलित प्रश्न उदाहरणे शेअर करा", "संतुलित प्रश्न उदाहरण साझा करें")}</button>
      </Screen>
    );
  }

  if (screen === "teachers") {
    return (
      <Screen>
        <ScreenHeader title={mediumLabel(locale, "Teacher action tracker", "शिक्षक कृती ट्रॅकर", "शिक्षक कार्रवाई ट्रैकर")} onBack={() => setScreen("home")} onHome={() => setScreen("home")} />
        <div className="hm-summary-card">
          <ClipboardCheck size={18} />
          <div><small>{mediumLabel(locale, "THIS WEEK", "हा आठवडा", "इस सप्ताह")}</small><strong>{mediumLabel(locale, "11 of 14 learning gaps have a planned support action", "१४ पैकी ११ शिकण्याच्या अंतरांसाठी मदत कृती ठरली", "१४ में से ११ सीखने की कमियों के लिए सहायता तय")}</strong><p>{mediumLabel(locale, "MARG flags gaps without action so school leaders can support teachers early.", "कृती नसलेली अंतरं MARG दाखवतो, जेणेकरून मुख्याध्यापक शिक्षकांना लवकर मदत करू शकतात.", "बिना कार्रवाई वाली कमियां MARG दिखाता है ताकि प्रधानाध्यापक शिक्षक को जल्दी सहायता दे सकें.")}</p></div>
        </div>
        <div className="hm-teacher-list">
          {teacherActions.map((item) => (
            <div className="hm-teacher-card" key={item.name}>
              <div className="hm-teacher-top"><div className="avatar small">{item.name.split(" ").map((word) => word[0]).join("")}</div><div><strong>{item.name}</strong><small>{item.klass}</small></div><Badge color={item.color}>{item.status}</Badge></div>
              <p>{item.note}</p>
              <div className="hm-progress"><span style={{ width: `${item.percent}%` }} /></div>
            </div>
          ))}
        </div>
      </Screen>
    );
  }

  if (screen === "barriers") {
    return (
      <Screen>
        <ScreenHeader title={mediumLabel(locale, "Participation signals", "सहभाग संकेत", "भागीदारी संकेत")} onBack={() => setScreen("home")} onHome={() => setScreen("home")} />
        <div className="safe-note"><ShieldCheck size={15} /> {mediumLabel(locale, "Verified signals only. MARG asks the school to investigate; it does not guess sensitive reasons.", "फक्त तपासलेले संकेत. MARG शाळेला चौकशी सुचवतो; संवेदनशील कारणांचा अंदाज लावत नाही.", "केवल सत्यापित संकेत। MARG स्कूल को जांच करने को कहता है; संवेदनशील कारणों का अनुमान नहीं लगाता.")}</div>
        <div className="barrier-list">{localizedBarriers.map((barrier) => <Barrier key={barrier.label} {...barrier} />)}</div>
        <div className="hm-recommendation"><Lightbulb size={18} /><div><strong>{mediumLabel(locale, "Suggested school response", "सुचवलेली शाळा कृती", "सुझाई गई स्कूल कार्रवाई")}</strong><p>{mediumLabel(locale, "Offer printed weekly packs to shared-device households. Keep one supervised practice slot after lunch for learners whose home tasks repeatedly remain incomplete.", "सामायिक फोन असलेल्या कुटुंबांना साप्ताहिक प्रिंट पॅक द्या. घरी काम वारंवार अपूर्ण राहणाऱ्या विद्यार्थ्यांसाठी जेवणानंतर एक शाळेतील सराव वेळ ठेवा.", "साझा फोन वाले परिवारों को साप्ताहिक print pack दें। जिनका घर अभ्यास बार-बार अधूरा रहता है उनके लिए भोजन के बाद एक स्कूल अभ्यास समय रखें.")}</p></div></div>
      </Screen>
    );
  }

  if (screen === "case") {
    return (
      <Screen>
        <ScreenHeader title={mediumLabel(locale, "Guarded learner view", "मर्यादित विद्यार्थी दृश्य", "सीमित विद्यार्थी दृश्य")} onBack={() => setScreen("intervention")} onHome={() => setScreen("home")} />
        <div className="case-profile hm-aditi-case"><div className="avatar">AS</div><div><h3>Aditi Shinde</h3><p>APAAR ID · 3456 7890 1202</p><small>{mediumLabel(locale, "Class 5 · Roll 02 · Sunita Patil", "इयत्ता ५ वी · हजेरी क्र. ०२ · Sunita Patil", "कक्षा ५ · रोल ०२ · Sunita Patil")}</small></div></div>
        <div className="case-status"><AlertCircle size={17} /><div><strong>{mediumLabel(locale, "School-level follow-up suggested", "शाळास्तरीय follow-up सुचवला", "स्कूल-स्तर follow-up सुझाया")}</strong><p>{mediumLabel(locale, "Learning gap plus missed prerequisite practice; not a label on the child.", "शिकण्याचे अंतर + चुकलेला पूर्वसराव; मुलावर ठप्पा नाही.", "सीखने की कमी + छूटा पूर्व-अभ्यास; बच्चे पर ठप्पा नहीं.")}</p></div></div>
        <KeyValue label={mediumLabel(locale, "Learning signal", "शिकण्याचा संकेत", "सीखने का संकेत")} value={mediumLabel(locale, "Fraction visual recap assigned; teacher will check explanation after practice", "अपूर्णांक दृश्य उजळणी दिली; सरावानंतर शिक्षक स्पष्टीकरण तपासतील", "भिन्न दृश्य दोहराव दिया; अभ्यास के बाद शिक्षक कारण जांचेंगे")} />
        <KeyValue label={mediumLabel(locale, "Attendance signal", "उपस्थिती संकेत", "उपस्थिति संकेत")} value={mediumLabel(locale, "One prerequisite activity missed; short catch-up planned", "एक पूर्वतयारी कृती चुकली; छोटी उजळणी नियोजित", "एक पूर्व-अभ्यास गतिविधि छूटी; छोटा दोहराव तय")} />
        <KeyValue label={mediumLabel(locale, "Home support", "घरची मदत", "घर सहायता")} value={mediumLabel(locale, "Parent companion sent with paper-circle fallback", "कागदी वर्तुळ fallback सह पालक साथी पाठवला", "कागज गोला fallback के साथ अभिभावक साथी भेजा")} />
        <KeyValue label={mediumLabel(locale, "Headmaster action", "मुख्याध्यापक कृती", "प्रधानाध्यापक कार्रवाई")} value={mediumLabel(locale, "Ensure device-free practice pack is available before Friday", "शुक्रवारपूर्वी device-free सराव पॅक उपलब्ध आहे याची खात्री करा", "शुक्रवार से पहले device-free अभ्यास pack उपलब्ध करें")} />
        <div className="safe-note"><ShieldCheck size={15} /> {mediumLabel(locale, "Named case is visible only inside the school. Cluster view receives anonymous counts.", "नावासह केस फक्त शाळेत दिसते. क्लस्टर दृश्यात अनामिक संख्या जाते.", "नाम वाला मामला केवल स्कूल में दिखता है। क्लस्टर view में anonymous counts जाते हैं.")}</div>
      </Screen>
    );
  }

  if (screen === "intervention") {
    return (
      <Screen>
        <ScreenHeader title={tr.intervention} onBack={() => setScreen("home")} onHome={() => setScreen("home")} />
        <p className="screen-intro">{mediumLabel(locale, "Flagged after repeated or connected signals. A single wrong answer never creates a case.", "वारंवार किंवा जोडलेल्या संकेतांनंतरच फ्लॅग. एका चुकीच्या उत्तराने केस तयार होत नाही.", "दोहराते या जुड़े संकेतों के बाद ही फ्लैग। एक गलत उत्तर से मामला नहीं बनता.")}</p>
        <CaseRow name="Aditi Shinde" id="APAAR · 3456 7890 1202" note={mediumLabel(locale, "Class 5 maths · prerequisite catch-up + home fallback", "इयत्ता ५ गणित · पूर्वतयारी उजळणी + घर fallback", "कक्षा ५ गणित · पूर्व-अभ्यास दोहराव + घर fallback")} badge={tr.review} onClick={() => setScreen("case")} />
        <CaseRow name="Ravi Vitthal Wagh" id="APAAR · 3456 7890 1237" note={mediumLabel(locale, "Low exposure · printed pack needed before travel", "कमी उपस्थिती · प्रवासापूर्वी प्रिंट पॅक हवा", "कम exposure · यात्रा से पहले print pack चाहिए")} badge={mediumLabel(locale, "School action", "शाळा कृती", "स्कूल कार्रवाई")} />
        <CaseRow name="Saniya Shaikh" id="APAAR · 3456 7890 1219" note={mediumLabel(locale, "Reading catch-up · 3 tasks pending", "वाचन catch-up · ३ कृती बाकी", "पठन catch-up · ३ कार्य बाकी")} badge={mediumLabel(locale, "Teacher action", "शिक्षक कृती", "शिक्षक कार्रवाई")} />
        <div className="private-card"><ShieldCheck size={16} /><div><strong>{mediumLabel(locale, "Role-gated detail", "भूमिकेनुसार मर्यादित तपशील", "भूमिका-सीमित विवरण")}</strong><p>{mediumLabel(locale, "Headmaster sees named cases only to coordinate support. Sensitive explanations require teacher or parent verification.", "मदत समन्वयासाठीच मुख्याध्यापकांना नावासह केस दिसतात. संवेदनशील कारणांसाठी शिक्षक किंवा पालक पुष्टी आवश्यक.", "प्रधानाध्यापक नाम वाले मामले केवल सहायता समन्वय के लिए देखते हैं। संवेदनशील कारणों के लिए शिक्षक या अभिभावक पुष्टि जरूरी.")}</p></div></div>
      </Screen>
    );
  }

  return (
    <Screen>
      <div className="headmaster-hero">
        <div><small>{dashboard.subtitle}</small><h2>{dashboard.title}</h2><p>{mediumLabel(locale, "School support view · today", "शाळा मदत दृश्य · आज", "स्कूल सहायता दृश्य · आज")}</p></div>
        <div className="avatar">PK</div>
      </div>
      <div className="hm-ai-priority"><Sparkles size={17} /><div><strong>{dashboard.aiTitle}</strong><p>{dashboard.aiText}</p></div></div>
      <div className="pulse-grid hm-metrics">
        <Metric value="76%" label={mediumLabel(locale, "Checks followed by action", "कृती जोडलेल्या चाचण्या", "कार्रवाई वाली जांच")} trend="+12%" />
        <Metric value="18" label={mediumLabel(locale, "Learners needing follow-up", "पुढील मदत हवी असलेले विद्यार्थी", "आगे सहायता वाले विद्यार्थी")} trend={mediumLabel(locale, "3 school cases", "३ शाळा केस", "३ स्कूल मामले")} />
        <Metric value="58%" label={mediumLabel(locale, "Home tasks completed", "घरची कामे पूर्ण", "घर कार्य पूरे")} trend={mediumLabel(locale, "needs fallback", "fallback हवा", "fallback चाहिए")} />
      </div>
      <div className="section-title"><span>{mediumLabel(locale, "Learning pulse", "शिकण्याचा आढावा", "सीखने का सार")}</span><small>{mediumLabel(locale, "Last 30 days", "गेले ३० दिवस", "पिछले ३० दिन")}</small></div>
      <TrendRow subject={mediumLabel(locale, "Class 5 · Mathematics", "इयत्ता ५ वी · गणित", "कक्षा ५ · गणित")} topic={mediumLabel(locale, "Fractions comparison", "अपूर्णांक तुलना", "भिन्न तुलना")} count={`18 ${mediumLabel(locale, "need support", "मदत हवी", "सहायता चाहिए")}`} color="rose" />
      <TrendRow subject={mediumLabel(locale, "Class 5 · Marathi", "इयत्ता ५ वी · मराठी", "कक्षा ५ · मराठी")} topic={mediumLabel(locale, "Reading sequence and evidence", "घटनाक्रम आणि पुरावा", "घटनाक्रम और प्रमाण")} count={`27 ${mediumLabel(locale, "improved after support", "मदतीनंतर सुधारले", "सहायता के बाद सुधरे")}`} color="teal" />
      <TrendRow subject={mediumLabel(locale, "Class 4 · EVS", "इयत्ता ४ थी · परिसर अभ्यास", "कक्षा ४ · पर्यावरण अध्ययन")} topic={mediumLabel(locale, "Water-use reasoning", "पाणी वापर कारणमीमांसा", "पानी उपयोग कारण")} count={`9 ${mediumLabel(locale, "need recheck", "पुनर्तपासणी हवी", "पुनर्जांच चाहिए")}`} color="indigo" />
      <div className="leader-actions hm-actions">
        <button onClick={() => setScreen("teachers")}><ClipboardCheck size={17} /><span><strong>{mediumLabel(locale, "Teacher action tracker", "शिक्षक कृती ट्रॅकर", "शिक्षक कार्रवाई ट्रैकर")}</strong><small>{mediumLabel(locale, "Which gaps have a planned next move?", "कोणत्या अंतरांसाठी पुढची कृती ठरली?", "किस कमी के लिए अगला कदम तय है?")}</small></span><ChevronRight size={16} /></button>
        <button onClick={() => setScreen("balance")}><BarChart3 size={17} /><span><strong>{tr.assessment}</strong><small>{mediumLabel(locale, "Reasoning questions are underused", "कारण प्रश्न कमी वापरले", "कारण प्रश्न कम उपयोग हुए")}</small></span><ChevronRight size={16} /></button>
        <button onClick={() => setScreen("intervention")}><UserRoundCheck size={17} /><span><strong>{tr.intervention}</strong><small>{mediumLabel(locale, "3 learners need school coordination", "३ विद्यार्थ्यांना शाळा समन्वय हवा", "३ विद्यार्थियों को स्कूल समन्वय चाहिए")}</small></span><ChevronRight size={16} /></button>
        <button onClick={() => setScreen("barriers")}><Lightbulb size={17} /><span><strong>{mediumLabel(locale, "Participation signals", "सहभाग संकेत", "भागीदारी संकेत")}</strong><small>{mediumLabel(locale, "Investigate verified barriers", "तपासलेले अडथळे पहा", "सत्यापित बाधाएं जांचें")}</small></span><ChevronRight size={16} /></button>
      </div>
    </Screen>
  );
}

function Screen({ children }: { children: ReactNode }) {
  return <div className="screen">{children}</div>;
}

function ScreenHeader({ title, onBack, onHome }: { title: string; onBack: () => void; onHome?: () => void }) {
  return <div className="screen-header"><button onClick={onBack} aria-label="Go back"><ArrowLeft size={18} /></button><h3>{title}</h3>{onHome ? <button onClick={onHome} aria-label="Go to home"><Home size={17} /></button> : <button aria-label="More options"><MoreHorizontal size={18} /></button>}</div>;
}

function OfflineNotice({ locale }: { locale: Locale }) {
  return <div className="offline-banner"><CloudOff size={15} /><span>{mediumLabel(locale, "Offline ready · your work will sync when connected", "ऑफलाइन तयार · कनेक्शन आल्यावर काम सिंक होईल", "ऑफलाइन तैयार · कनेक्शन आने पर काम सिंक होगा")}</span></div>;
}

function Progress({ current, locale }: { current: number; locale: Locale }) {
  const labels = mediumLabel(locale, ["Evidence", "Map", "Check", "Deliver"], ["पुरावा", "मॅपिंग", "चाचणी", "वितरण"], ["प्रमाण", "मैपिंग", "जांच", "वितरण"]);
  return <div className="progress">{labels.map((label, index) => <span key={label} className={cx(index + 1 <= current && "active", index + 1 === current && "current")}><i />{label}</span>)}</div>;
}

function PrimaryButton({ children, onClick, disabled = false }: { children: ReactNode; onClick: () => void; disabled?: boolean }) {
  return <button className="primary-button" onClick={onClick} disabled={disabled}>{children}</button>;
}

function SubjectCard({ icon, color, title, note, status, completed = false, locale, onClick }: { icon: ReactNode; color: string; title: string; note: string; status?: string; completed?: boolean; locale: Locale; onClick: () => void }) {
  return <button className={cx("subject-card", completed && "completed")} onClick={onClick}><span className={`subject-icon ${color}`}>{icon}</span><strong>{title}</strong><small>{note}</small>{status && !completed && <em>{status}</em>}{completed ? <span className="subject-complete-mark" role="img" aria-label={mediumLabel(locale, "Completed", "पूर्ण", "पूरा")}><Check size={15} /></span> : <ChevronRight size={13} />}</button>;
}

function SubjectWorkflowCard({ number, icon, title, note, state, action, onClick, locale }: { number: string; icon: ReactNode; title: string; note: string; state: "current" | "done" | "locked"; action: string; onClick?: () => void; locale: Locale }) {
  return <button className={`subject-workflow-card ${state}`} onClick={onClick} disabled={!onClick}><span className="workflow-card-icon">{state === "done" ? <CheckCircle2 size={18} /> : icon}</span><div><small>{mediumLabel(locale, "STEP", "पायरी", "पायरी")} {number}</small><strong>{title}</strong><p>{note}</p><em>{action}{onClick && <ChevronRight size={13} />}</em></div></button>;
}

function WorkflowContext({ subject, lesson, locale }: { subject: string; lesson?: string; locale: Locale }) {
  return <div className="workflow-context"><span><BookOpen size={13} /></span><div><small>{mediumLabel(locale, "CURRENT LESSON WORKSPACE", "सध्याचे धडा कार्यक्षेत्र", "वर्तमान पाठ कार्यक्षेत्र")}</small><strong>{subject}</strong>{lesson && <p>{lesson}</p>}</div></div>;
}

function EvidenceSummary({ evidence, ui, locale }: { evidence: SubjectDraft["evidence"]; ui: MediumUiCopy; locale: Locale }) {
  return <div className="evidence-summary"><small>{mediumLabel(locale, "SAVED EVIDENCE", "जतन केलेला पुरावा", "सहेजा प्रमाण")}</small><div>{evidence.voice && <span><Mic size={12} /> {mediumLabel(locale, "Audio transcript", "ऑडिओ लिपी", "ऑडियो लिपि")}</span>}{evidence.board && <span><Camera size={12} /> {ui.boardCapture}</span>}{evidence.type && <span><Pencil size={12} /> {ui.typedCapture}</span>}</div></div>;
}

function ModeButton({ active, icon, label, onClick }: { active: boolean; icon: ReactNode; label: string; onClick: () => void }) {
  return <button className={cx("mode-button", active && "active")} onClick={onClick}>{icon}<span>{label}</span></button>;
}

function BoardPhoto({ lesson, onRecapture, locale }: { lesson: LessonDetailsBySubject[SubjectId]; onRecapture: () => void; locale: Locale }) {
  return <div className="board-photo"><div className="chalk"><small>{mediumLabel(locale, "Class 5", "इयत्ता ५ वी", "कक्षा ५")}</small><strong>{lesson.boardTitle}</strong><b>{lesson.boardHighlight}</b>{lesson.boardLines.map((line) => <span key={line}>{line}</span>)}</div><small><Camera size={14} /> {mediumLabel(locale, "Blackboard photo captured", "फळ्याचा फोटो घेतला", "ब्लैकबोर्ड फोटो लिया गया")}</small><button className="recapture-link" type="button" onClick={onRecapture}><RefreshCw size={13} /> {mediumLabel(locale, "Capture again", "पुन्हा फोटो घ्या", "फिर फोटो लें")}</button></div>;
}

function KeyValue({ label, value }: { label: string; value: string }) {
  return <div className="key-value"><small>{label}</small><p>{value}</p></div>;
}

function Badge({ color, children }: { color: string; children: ReactNode }) {
  return <span className={`badge ${color}`}>{children}</span>;
}

function DeliveryOption({ icon, title, note, onClick }: { icon: ReactNode; title: string; note: string; onClick: () => void }) {
  return <button className="delivery-option" onClick={onClick}><span>{icon}</span><div><strong>{title}</strong><small>{note}</small></div><ChevronRight size={17} /></button>;
}

function getSubjectContentLocale(subjectId: SubjectId, schoolMedium: Locale): Locale {
  if (subjectId === "marathi") return "mr";
  if (subjectId === "hindi") return "hi";
  if (subjectId === "english") return "en";
  return schoolMedium;
}

function getPrintedSubjectName(subjectId: SubjectId, fallback: string) {
  if (subjectId === "marathi") return "मराठी · सुलभभारती";
  if (subjectId === "hindi") return "हिंदी";
  if (subjectId === "english") return "English";
  return fallback;
}

function PrintableSheet({ subjectId, subject, questions, lesson, locale }: { subjectId: SubjectId; subject: string; questions: LearningQuestion[]; lesson: string; locale: Locale }) {
  const checkId = `MARG-5-${subjectId.toUpperCase()}-0713`;
  const pages = [questions.slice(0, 3), questions.slice(3)];
  const paperLocale = getSubjectContentLocale(subjectId, locale);
  const printedSubject = getPrintedSubjectName(subjectId, subject);
  return (
    <div className="pdf-embed">
      <div className="pdf-toolbar">
        <div><FileText size={15} /><span><strong>Learning-check.pdf</strong><small>{pages.length} {mediumLabel(locale, "pages", "पाने", "पेज")} · A4</small></span></div>
        <div><button type="button" aria-label="Download PDF"><Download size={15} /></button><button type="button" aria-label="Print PDF"><Printer size={15} /></button></div>
      </div>
      <div className="pdf-viewer">
        {pages.map((pageQuestions, pageIndex) => (
          <section className="pdf-page" key={`page-${pageIndex + 1}`}>
            <header className="pdf-page-head">
              <div><small>{mediumLabel(paperLocale, "MINISTRY OF EDUCATION · SCHOOL EDUCATION & LITERACY", "शिक्षण मंत्रालय · शालेय शिक्षण आणि साक्षरता विभाग", "शिक्षा मंत्रालय · स्कूल शिक्षा और साक्षरता विभाग")}</small><strong>{mediumLabel(paperLocale, "Z P School Bhor", "जि. प. शाळा भोर", "जि. प. विद्यालय भोर")}</strong><p>UDISE · 27250808301</p></div>
              <div><b>MARG</b><small>{mediumLabel(paperLocale, "LEARNING CHECK", "लर्निंग चेक", "लर्निंग चेक")}</small></div>
            </header>
            <div className="pdf-title">
              <strong>{mediumLabel(paperLocale, "Class 5", "इयत्ता ५ वी", "कक्षा ५")} · {printedSubject}</strong>
              <span>{lesson.replace("प्रकरण · ", "").replace("पाठ · ", "")} · {mediumLabel(paperLocale, "13 July 2026", "१३ जुलै २०२६", "१३ जुलाई २०२६")}</span>
            </div>
            {pageIndex === 0 && (
              <div className="pdf-student-fields">
                <span>{mediumLabel(paperLocale, "Student name", "विद्यार्थ्याचे नाव", "विद्यार्थी नाम")}: ____________________</span>
                <span>{mediumLabel(paperLocale, "Student ID", "विद्यार्थी आयडी", "विद्यार्थी आईडी")}: ____________________</span>
                <span>{mediumLabel(paperLocale, "Roll no.", "हजेरी क्र.", "रोल नं.")}: ______</span>
                <span>{mediumLabel(paperLocale, "Date", "दिनांक", "दिनांक")}: __________</span>
              </div>
            )}
            <div className="pdf-instructions"><b>{mediumLabel(paperLocale, "Instructions", "सूचना", "निर्देश")}:</b> {mediumLabel(paperLocale, "Answer all questions. Use drawings wherever helpful. Write clearly in the space provided.", "सर्व प्रश्नांची उत्तरे द्या. उपयोगी असल्यास चित्र वापरा. दिलेल्या जागेत स्पष्ट लिहा.", "सभी प्रश्नों के उत्तर दें। उपयोगी हो तो चित्र बनाएं। दी गई जगह में साफ लिखें.")}</div>
            <div className="pdf-questions">
              {pageQuestions.map((question, questionIndex) => (
                <div className="pdf-question" key={question.id}>
                  <div className="pdf-question-top"><b>{pageIndex * 3 + questionIndex + 1}.</b><span>{question.text}</span><em>{question.dimension}</em></div>
                  <small>{question.type}</small>
                  <AnswerSpace question={question} locale={paperLocale} />
                </div>
              ))}
            </div>
            {pageQuestions.length === 0 && <div className="pdf-empty-page">{mediumLabel(paperLocale, "Teacher notes / additional working space", "शिक्षक नोंदी / अधिक जागा", "शिक्षक नोट्स / अतिरिक्त जगह")}</div>}
            <footer className="pdf-footer"><span>{checkId} · {mediumLabel(paperLocale, "CLASS 5", "इयत्ता ५ वी", "कक्षा ५")} · SUNITA PATIL</span><span>{mediumLabel(paperLocale, "Page", "पान", "पेज")} {pageIndex + 1} / {pages.length}</span></footer>
          </section>
        ))}
      </div>
    </div>
  );
}

function RecheckPrintableSheet({ subjectId, subject, lesson, plans, diagnosis, locale }: { subjectId: SubjectId; subject: string; lesson: string; plans: RecheckGroupPlan[]; diagnosis: DiagnosisProfile; locale: Locale }) {
  const paperLocale = getSubjectContentLocale(subjectId, locale);
  const printedSubject = getPrintedSubjectName(subjectId, subject);
  return (
    <div className="pdf-embed recheck-pdf-embed">
      <div className="pdf-toolbar">
        <div><FileText size={15} /><span><strong>Group-wise-recheck-slips.pdf</strong><small>{plans.length} {mediumLabel(locale, "pages", "पाने", "पेज")} · A4</small></span></div>
        <div><button type="button" aria-label="Download recheck PDF"><Download size={15} /></button><button type="button" aria-label="Print recheck PDF"><Printer size={15} /></button></div>
      </div>
      <div className="pdf-viewer">
        {plans.map((plan, pageIndex) => {
          const group = diagnosis.groups.find((item) => item.id === plan.groupId);
          return (
            <section className="pdf-page recheck-pdf-page" key={plan.groupId}>
              <header className="pdf-page-head">
                <div><small>{mediumLabel(paperLocale, "MINISTRY OF EDUCATION · SCHOOL EDUCATION & LITERACY", "शिक्षण मंत्रालय · शालेय शिक्षण आणि साक्षरता विभाग", "शिक्षा मंत्रालय · स्कूल शिक्षा और साक्षरता विभाग")}</small><strong>{mediumLabel(paperLocale, "Z P School Bhor", "जि. प. शाळा भोर", "जि. प. विद्यालय भोर")}</strong><p>UDISE · 27250808301</p></div>
                <div><b>MARG</b><small>{mediumLabel(paperLocale, "GROUP RECHECK", "गट पुनर्तपासणी", "समूह पुनर्जांच")}</small></div>
              </header>
              <div className="pdf-title">
                <strong>{mediumLabel(paperLocale, "Class 5", "इयत्ता ५ वी", "कक्षा ५")} · {printedSubject}</strong>
                <span>{lesson} · {mediumLabel(locale, "Support follow-up", "मदतीनंतर पुनर्तपासणी", "सहायता के बाद पुनर्जांच")}</span>
              </div>
              <div className="recheck-slip-group">
                <small>{mediumLabel(locale, "GROUP SLIP", "गट स्लिप", "समूह स्लिप")} {pageIndex + 1}</small>
                <strong>{group?.title ?? mediumLabel(locale, "Teacher-created recheck", "शिक्षकांनी तयार केलेली पुनर्तपासणी", "शिक्षक द्वारा बनाई पुनर्जांच")}</strong>
                {group && <span>{group.count} {mediumLabel(locale, "learners receive this slip", "विद्यार्थ्यांना ही स्लिप द्यायची", "विद्यार्थियों को यह स्लिप मिलेगी")}</span>}
              </div>
              <div className="pdf-student-fields">
                <span>{mediumLabel(paperLocale, "Student name", "विद्यार्थ्याचे नाव", "विद्यार्थी नाम")}: ____________________</span>
                <span>{mediumLabel(paperLocale, "Student ID", "विद्यार्थी आयडी", "विद्यार्थी आईडी")}: ____________________</span>
                <span>{mediumLabel(paperLocale, "Roll no.", "हजेरी क्र.", "रोल नं.")}: ______</span>
                <span>{mediumLabel(paperLocale, "Date", "दिनांक", "दिनांक")}: __________</span>
              </div>
              <div className="recheck-slip-question">
                <small>{plan.format}</small>
                <strong>{mediumLabel(paperLocale, "Question", "प्रश्न", "प्रश्न")} 1</strong>
                <p>{plan.question}</p>
                <div className="recheck-slip-answer-space"><i /><i /><i /><i /><i /></div>
              </div>
              <div className="recheck-slip-teacher-note"><b>{mediumLabel(locale, "Teacher note", "शिक्षक नोंद", "शिक्षक नोट")}:</b> {plan.checkFor}</div>
              <footer className="pdf-footer"><span>MARG-5-RECHECK-0714 · SUNITA PATIL</span><span>{mediumLabel(paperLocale, "Page", "पान", "पेज")} {pageIndex + 1} / {plans.length}</span></footer>
            </section>
          );
        })}
      </div>
    </div>
  );
}

function RecheckClassQuestionList({ plans, diagnosis, subject, lesson, locale }: { plans: RecheckGroupPlan[]; diagnosis: DiagnosisProfile; subject: string; lesson: string; locale: Locale }) {
  return (
    <>
      <div className="class-question-intro recheck-question-list-intro">
        <small>{mediumLabel(locale, "APPROVED GROUP-WISE RECHECK", "मंजूर गटनिहाय पुनर्तपासणी", "मंजूर समूहवार पुनर्जांच")} · {plans.length} {mediumLabel(locale, "GROUP QUESTIONS", "गट प्रश्न", "समूह प्रश्न")}</small>
        <strong>{subject} · {lesson}</strong>
        <p>{mediumLabel(locale, "Read each question aloud or write it on the board for that group. Collect the responses before scanning.", "प्रत्येक गटासाठी प्रश्न मोठ्याने वाचा किंवा फळ्यावर लिहा. स्कॅन करण्यापूर्वी उत्तरे गोळा करा.", "हर समूह का प्रश्न पढ़कर सुनाएं या बोर्ड पर लिखें। स्कैन से पहले उत्तर जमा करें।")}</p>
      </div>
      <div className="recheck-read-list">
        {plans.map((plan, index) => {
          const group = diagnosis.groups.find((item) => item.id === plan.groupId);
          return (
            <div className="recheck-read-card" key={plan.groupId}>
              <div className="recheck-read-top">
                <span className={`group-count ${group?.color ?? "teal"}`}>{index + 1}</span>
                <div><small>{mediumLabel(locale, "READ TO", "यांना वाचा", "इन्हें पढ़ें")} · {group?.count ?? 0} {mediumLabel(locale, "learners", "विद्यार्थी", "विद्यार्थी")}</small><strong>{group?.title}</strong></div>
                <BookOpen size={14} />
              </div>
              <em>{plan.format}</em>
              <p>{plan.question}</p>
              <div><b>{mediumLabel(locale, "Listen for", "काय तपासायचे", "क्या सुनना है")}:</b> {plan.checkFor}</div>
            </div>
          );
        })}
      </div>
    </>
  );
}

function AnswerSpace({ question, locale }: { question: LearningQuestion; locale: Locale }) {
  const isVisual = /visual|drawing|shade/i.test(`${question.type} ${question.text}`);
  const isLong = /reason|explain|application|expression|sentence|drawing/i.test(`${question.dimension} ${question.type} ${question.text}`);
  return (
    <div className={cx("pdf-answer-space", isLong && "large", isVisual && "visual")}>
      {isVisual && <div className="pdf-drawing-box">{mediumLabel(locale, "Drawing / working space", "चित्र / सोडवण्यासाठी जागा", "चित्र / हल करने की जगह")}</div>}
      {!isVisual && Array.from({ length: isLong ? 4 : 2 }).map((_, index) => <i key={index} />)}
    </div>
  );
}

function ClassQuestionList({ subject, questions, lesson, locale }: { subject: string; questions: LearningQuestion[]; lesson: string; locale: Locale }) {
  return (
    <>
      <div className="class-question-intro">
        <small>{mediumLabel(locale, "APPROVED LEARNING CHECK", "मंजूर लर्निंग चेक", "मंजूर लर्निंग चेक")} · {questions.length} {mediumLabel(locale, "QUESTIONS", "प्रश्न", "प्रश्न")}</small>
        <strong>{subject} · {lesson}</strong>
        <p>{mediumLabel(locale, "Read aloud or write these on the blackboard.", "हे प्रश्न मोठ्याने वाचा किंवा फळ्यावर लिहा.", "इन प्रश्नों को पढ़कर सुनाएं या बोर्ड पर लिखें.")}</p>
      </div>
      <div className="class-question-list">
        {questions.map((question, index) => (
          <div className="class-question-row" key={question.id}>
            <b>{index + 1}</b>
            <div>
              <span><em className={question.color}>{question.dimension}</em><small>{question.type}</small></span>
              <p>{question.text}</p>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

function getNotebookScanPreview(subjectId: SubjectId, schoolMedium: Locale) {
  const contentLocale = getSubjectContentLocale(subjectId, schoolMedium);
  const t = <T,>(en: T, mr: T, hi: T) => mediumLabel(contentLocale, en, mr, hi);
  const roll = t("Roll", "हजेरी क्र.", "रोल");
  const question = (number: string) => t(`Q${number}.`, `प्र.${number}`, `प्र.${number}`);

  if (subjectId === "marathi") {
    return { rollLabel: `${roll} ३० · MH-STU-05-030`, firstLabel: question("४"), firstAnswer: "अनयाला खेळायला जायचे होते म्हणून...", secondLabel: question("५"), secondAnswer: "उताऱ्यातील पुरावा..." };
  }
  if (subjectId === "english") {
    return { rollLabel: `${roll} 04 · MH-STU-05-004`, firstLabel: question("4"), firstAnswer: "Then she watered it...", secondLabel: question("5"), secondAnswer: "A young plant needs care because..." };
  }
  if (subjectId === "hindi") {
    return { rollLabel: `${roll} १० · MH-STU-05-010`, firstLabel: question("४"), firstAnswer: "बालक ने बटुआ अपने पास नहीं रखा क्योंकि...", secondLabel: question("५"), secondAnswer: "अगर मुझे किसी की वस्तु मिले तो..." };
  }
  if (subjectId === "evs-1") {
    return {
      rollLabel: `${roll} ${t("14", "१४", "१४")} · MH-STU-05-014`,
      firstLabel: question(t("4", "४", "४")),
      firstAnswer: t("At home we can save water by closing the tap...", "घरी नळ बंद ठेवून पाणी वाचवू शकतो...", "घर में नल बंद रखकर पानी बचा सकते हैं..."),
      secondLabel: question(t("5", "५", "५")),
      secondAnswer: t("one class rule...", "वर्गाचा एक नियम...", "कक्षा का एक नियम..."),
    };
  }
  if (subjectId === "evs-2") {
    return {
      rollLabel: `${roll} ${t("19", "१९", "१९")} · MH-STU-05-019`,
      firstLabel: question(t("4", "४", "४")),
      firstAnswer: t("If I face east and turn left, I face west...", "पूर्वेकडे तोंड करून डावीकडे वळल्यास पश्चिम...", "पूर्व की ओर देखकर बाएँ मुड़ूं तो पश्चिम..."),
      secondLabel: question(t("5", "५", "५")),
      secondAnswer: t("route map from school...", "शाळेपासून घरापर्यंतचा नकाशा...", "स्कूल से घर तक का नक्शा..."),
    };
  }
  return {
    rollLabel: `${roll} ${t("22", "२२", "२२")} · MH-STU-05-022`,
    firstLabel: question(t("3", "३", "३")),
    firstAnswer: t("⅛ is bigger because 8 is bigger than 4.", "⅛ मोठा आहे कारण ८ हा ४ पेक्षा मोठा आहे.", "⅛ बड़ा है क्योंकि ८, ४ से बड़ा है।"),
    secondLabel: question(t("5", "५", "५")),
    secondAnswer: t("same roti / more parts", "तीच पोळी / जास्त भाग", "वही रोटी / अधिक भाग"),
  };
}

function ScanScreen({ onBack, onHome, onComplete, offline, subjectId, responseCount, locale }: { onBack: () => void; onHome: () => void; onComplete: () => void; offline: boolean; subjectId: SubjectId; responseCount: number; locale: Locale }) {
  const [stage, setStage] = useState(0);
  const preview = getNotebookScanPreview(subjectId, locale);
  const steps = offline
    ? mediumLabel(locale, ["Photo quality check", "Saved on device", "Richer analysis queued"], ["फोटो गुणवत्ता तपासणी", "डिव्हाइसवर जतन", "सखोल विश्लेषण रांगेत"], ["फोटो गुणवत्ता जांच", "डिवाइस पर सहेजा", "गहरा विश्लेषण कतार में"])
    : mediumLabel(locale, ["Photo quality check", "Handwriting extraction", "Pattern analysis"], ["फोटो गुणवत्ता तपासणी", "हस्ताक्षर वाचन", "नमुना विश्लेषण"], ["फोटो गुणवत्ता जांच", "लिखावट पढ़ना", "पैटर्न विश्लेषण"]);

  useEffect(() => {
    if (stage === 0) return;
    if (stage >= 3) return;
    const timer = window.setTimeout(() => setStage(stage + 1), 650);
    return () => window.clearTimeout(timer);
  }, [stage]);

  return (
    <Screen>
      <ScreenHeader title={mediumLabel(locale, "AI-assisted notebook scan", "AI सहाय्यित वही स्कॅन", "AI-सहायता कॉपी स्कैन")} onBack={onBack} onHome={onHome} />
      <div className="scan-area">
        <div className={cx("notebook-page", stage > 0 && "scanning")}>
          <span className="scan-beam" />
          <small>{preview.rollLabel}</small>
          <p><b>{preview.firstLabel}</b> {preview.firstAnswer}</p>
          <p><b>{preview.secondLabel}</b> <span className="scribble">{preview.secondAnswer}</span></p>
        </div>
        <div className="scan-corners"><span /><span /><span /><span /></div>
      </div>
      {stage === 0 ? (
        <>
          <p className="muted-center">{mediumLabel(locale, "Scan notebooks or structured answer sheets. MARG keeps every answer mapped to its question and learner record.", "वह्या किंवा उत्तरपत्रिका स्कॅन करा. MARG प्रत्येक उत्तर प्रश्न आणि विद्यार्थी नोंदीशी जोडून ठेवतो.", "कॉपी या उत्तर पत्रक स्कैन करें। MARG हर उत्तर को प्रश्न और विद्यार्थी रिकॉर्ड से जोड़े रखता है.")}</p>
          <PrimaryButton onClick={() => setStage(1)}><Camera size={16} /> {mediumLabel(locale, "Analyze", "विश्लेषित करा", "विश्लेषित करें")} {responseCount} {mediumLabel(locale, "notebook pages", "वही पाने", "कॉपी पेज")}</PrimaryButton>
        </>
      ) : (
        <>
          <div className="scan-steps">{steps.map((step, index) => <div key={step} className={cx(index < stage && "done", index === stage && "running")}><span>{index < stage ? <Check size={13} /> : index === stage ? <RefreshCw size={13} /> : index + 1}</span><strong>{step}</strong></div>)}</div>
          {stage >= 3 && <PrimaryButton onClick={onComplete}>{offline ? mediumLabel(locale, "Review cached extraction", "जतन केलेले वाचन तपासा", "सहेजे गए उत्तर जांचें") : mediumLabel(locale, "Review extracted answers", "वाचलेली उत्तरे तपासा", "निकाले गए उत्तर जांचें")} <ArrowRight size={16} /></PrimaryButton>}
        </>
      )}
    </Screen>
  );
}

function ReviewAnswer({ sample, answer, approved, editing, draft, onDraftChange, onApprove, onEdit, onCancelEdit, onSaveEdit, locale }: { sample: ReviewSample; answer: string; approved: boolean; editing: boolean; draft: string; onDraftChange: (value: string) => void; onApprove: () => void; onEdit: () => void; onCancelEdit: () => void; onSaveEdit: () => void; locale: Locale }) {
  return (
    <div className={cx("review-answer", approved && "approved", editing && "editing")}>
      <div className="review-answer-top">
        <div><strong>{mediumLabel(locale, "Roll", "रोल", "रोल")} {sample.roll} · {sample.name}</strong><small>{sample.studentId}</small></div>
        <Badge color={approved ? "teal" : "amber"}>{approved ? mediumLabel(locale, "Verified", "पुष्टी", "सत्यापित") : `${sample.confidence} ${mediumLabel(locale, "confidence", "विश्वास", "confidence")}`}</Badge>
      </div>
      <div className="review-question-line"><span>{sample.question}</span><em>{sample.dimension}</em></div>
      {editing ? (
        <div className="review-inline-editor">
          <textarea rows={3} value={draft} onChange={(event) => onDraftChange(event.target.value)} aria-label={`Correct extracted answer for roll ${sample.roll}`} />
          <div><button type="button" onClick={onCancelEdit}><X size={12} /> {mediumLabel(locale, "Cancel", "रद्द", "रद्द")}</button><button type="button" onClick={onSaveEdit}><Check size={12} /> {mediumLabel(locale, "Save correction", "दुरुस्ती जतन करा", "सुधार सहेजें")}</button></div>
        </div>
      ) : (
        <p>{answer}</p>
      )}
      <div className="review-actions">
        <button type="button" className="approve-read" onClick={onApprove} disabled={approved}><Check size={13} /> {approved ? mediumLabel(locale, "Approved", "मंजूर", "मंजूर") : mediumLabel(locale, "Approve read", "वाचन मंजूर", "पढ़ा हुआ मंजूर")}</button>
        <button type="button" className="edit-read" onClick={onEdit}><Pencil size={13} /> {mediumLabel(locale, "Edit", "बदला", "बदलें")}</button>
      </div>
    </div>
  );
}

function GroupFormationAnimation({ groups, visibleCount, locale }: { groups: DiagnosisGroup[]; visibleCount: number; locale: Locale }) {
  return (
    <div className="group-formation">
      <div className="formation-orbit">
        <Sparkles size={20} />
        {Array.from({ length: 12 }, (_, index) => <i key={index} style={{ "--dot-index": index } as CSSProperties} />)}
      </div>
      <small>{mediumLabel(locale, "MARG DIAGNOSIS", "MARG निदान", "MARG निदान")}</small>
      <h3>{mediumLabel(locale, "Creating learning groups", "शिकण्याचे गट तयार होत आहेत", "सीखने के समूह बन रहे हैं")}</h3>
      <p>{mediumLabel(locale, "Looking for shared answer patterns and matching each group to a practical next step.", "सामायिक उत्तर नमुने शोधून प्रत्येक गटासाठी उपयोगी पुढची पायरी जोडत आहे.", "साझा उत्तर पैटर्न खोजकर हर समूह को व्यावहारिक अगली पायरी से जोड़ रहा है.")}</p>
      <div className="forming-group-list">
        {groups.map((group, index) => (
          <span key={group.id} className={cx(index < visibleCount && "visible", group.peerTeacher && "peer")}>
            {index < visibleCount ? <Check size={11} /> : <i />}
            {index < visibleCount ? group.title : mediumLabel(locale, "Finding pattern...", "नमुना शोधत आहे...", "पैटर्न खोज रहा है...")}
          </span>
        ))}
      </div>
    </div>
  );
}

function DiagnosisGroupCard({
  group,
  expanded,
  selected,
  recommended,
  handled,
  actionStatus,
  canPlan = true,
  priorityRank,
  locale,
  onToggle,
  onSelect,
  onPlan,
  onOpenLearner,
}: {
  group: DiagnosisGroup;
  expanded: boolean;
  selected: boolean;
  recommended: boolean;
  handled: boolean;
  actionStatus?: GroupActionStatus;
  canPlan?: boolean;
  priorityRank?: number;
  locale: Locale;
  onToggle: () => void;
  onSelect: () => void;
  onPlan: () => void;
  onOpenLearner?: (learner: string) => void;
}) {
  const status = actionStatus === "completed"
    ? mediumLabel(locale, "Completed", "पूर्ण", "पूरा")
    : actionStatus === "planned"
      ? mediumLabel(locale, "Scheduled", "ठरले", "तय")
      : group.peerTeacher
        ? mediumLabel(locale, "Bright helpers", "मदतनीस विद्यार्थी", "मददगार विद्यार्थी")
        : handled
          ? mediumLabel(locale, "Action planned", "कृती ठरली", "कार्रवाई तय")
          : mediumLabel(locale, "Needs action", "कृती हवी", "कार्रवाई चाहिए");
  const label = actionStatus === "completed"
    ? mediumLabel(locale, "COMPLETED", "पूर्ण", "पूरा")
    : actionStatus === "planned"
      ? mediumLabel(locale, "SCHEDULED", "ठरले", "तय")
      : group.peerTeacher
        ? mediumLabel(locale, "CAN HELP CLASSMATES", "मित्रांना मदत करू शकतात", "सहपाठियों की मदद कर सकते हैं")
        : handled
          ? mediumLabel(locale, "ACTION PLANNED", "कृती ठरली", "कार्रवाई तय")
          : recommended
            ? mediumLabel(locale, "HIGHEST PRIORITY", "सर्वाधिक प्राधान्य", "सबसे जरूरी")
            : priorityRank
              ? mediumLabel(locale, `PRIORITY ${priorityRank}`, `प्राधान्य ${priorityRank}`, `प्राथमिकता ${priorityRank}`)
              : mediumLabel(locale, "LEARNING GROUP", "शिकण्याचा गट", "सीखने का समूह");
  return (
    <div data-diagnosis-group-id={group.id} className={cx("diagnosis-group", expanded && "expanded", selected && "selected", handled && "handled", group.peerTeacher && "peer")}>
      <button type="button" className="diagnosis-group-main" onClick={onToggle} aria-expanded={expanded}>
        <span className={`group-count ${group.color}`}>{group.count}</span>
        <div><small>{label}</small><strong>{group.title}</strong><p>{group.detail}</p></div>
        <em className={cx("group-state", group.peerTeacher ? "peer" : handled ? "handled" : "pending")}>{status}</em>
        <ChevronRight size={15} />
      </button>
      {expanded && <div className="diagnosis-group-detail">
        <div><small>{mediumLabel(locale, "CURRENT LEARNING LEVEL", "सध्याची शिकण्याची पातळी", "वर्तमान सीखने का स्तर")}</small><p>{group.detail}</p></div>
        <div><small>{mediumLabel(locale, "WHY MARG MADE THIS GROUP", "MARG ने हा गट का तयार केला", "MARG ने यह समूह क्यों बनाया")}</small><p>{group.evidence}</p></div>
        <div><small>{mediumLabel(locale, "FIRST TEACHER MOVE", "पहिली शिक्षक कृती", "पहली शिक्षक कार्रवाई")}</small><p>{group.action}</p></div>
        <div><small>{mediumLabel(locale, "LEARNERS", "विद्यार्थी", "विद्यार्थी")} · {group.count}</small><p className="diagnosis-learners">{group.learners.map((learner) => (
          onOpenLearner ? <button type="button" key={learner} onClick={() => onOpenLearner(learner)}>{learner}</button> : <span key={learner}>{learner}</span>
        ))}</p></div>
        <div className="diagnosis-group-actions">
          {canPlan && <button type="button" className={cx("diagnosis-use-group", selected && "active")} onClick={onPlan}>{group.peerTeacher ? mediumLabel(locale, "Plan peer support", "मित्र-मदत ठरवा", "सहपाठी सहायता योजना") : actionStatus ? mediumLabel(locale, "Plan another action", "दुसरी कृती ठरवा", "दूसरी कार्रवाई योजना") : mediumLabel(locale, "Plan action", "कृती ठरवा", "कार्रवाई योजना")} <ArrowRight size={13} /></button>}
          {canPlan && !selected && <button type="button" className="diagnosis-select-group" onClick={onSelect}>{mediumLabel(locale, "Select group", "गट निवडा", "समूह चुनें")}</button>}
        </div>
      </div>}
    </div>
  );
}

function TimelineItem({ time, title, text, color }: { time: string; title: string; text: string; color: string }) {
  return <div className="timeline-item"><span className={`timeline-time ${color}`}>{time}</span><div><strong>{title}</strong><p>{text}</p></div></div>;
}

function Bar({ label, value, text, color }: { label: string; value: number; text: string; color: string }) {
  return <div className="bar-item"><div><strong>{label}</strong><span>{text}</span></div><div className="bar-track"><span className={color} style={{ width: `${value}%` }} /></div></div>;
}

function FractionVisual({ slices }: { slices: number }) {
  return <div className={`fraction-visual slices-${slices}`}><span /><b>1/{slices}</b></div>;
}

function Skill({ label, status, color }: { label: string; status: string; color: string }) {
  return <div className="skill-row"><span className={`skill-check ${color}`}><Check size={12} /></span><strong>{label}</strong><Badge color={color}>{status}</Badge></div>;
}

function Metric({ value, label, trend }: { value: string; label: string; trend: string }) {
  return <div className="metric"><strong>{value}</strong><p>{label}</p><small>{trend}</small></div>;
}

function TrendRow({ subject, topic, count, color }: { subject: string; topic: string; count: string; color: string }) {
  return <div className="trend-row"><span className={`trend-dot ${color}`} /><div><small>{subject}</small><strong>{topic}</strong></div><Badge color={color}>{count}</Badge></div>;
}

function BalanceRow({ label, value }: { label: string; value: number }) {
  return <div className="balance-row"><div><span>{label}</span><strong>{value}%</strong></div><div><span style={{ width: `${value}%` }} /></div></div>;
}

function Barrier({ count, label, note, color }: { count: number; label: string; note: string; color: string }) {
  return <div className="barrier-row"><span className={`group-count ${color}`}>{count}</span><div><strong>{label}</strong><small>{note}</small></div></div>;
}

function CaseRow({ name, id, note, badge, onClick }: { name: string; id: string; note: string; badge: string; onClick?: () => void }) {
  return <button className="case-row" onClick={onClick}><div className="avatar small">{name.split(" ").map((word) => word[0]).slice(0, 2).join("")}</div><div><strong>{name}</strong><small>{id}</small><p>{note}</p></div><Badge color="amber">{badge}</Badge></button>;
}

function AppBottom({ active, tr, onHome, onDiary, onPrivate, onReminders }: { active: string; tr: typeof copy.en | typeof copy.mr | typeof copy.hi; onHome?: () => void; onDiary?: () => void; onPrivate?: () => void; onReminders?: () => void }) {
  return <nav className="app-bottom">
    <button type="button" className={cx(active === "home" && "active")} onClick={onHome} disabled={!onHome}><Home size={16} />{tr.home}</button>
    <button type="button" className={cx(active === "diary" && "active")} onClick={onDiary} disabled={!onDiary}><CalendarDays size={16} />{tr.diary}</button>
    <button type="button" className={cx(active === "private" && "active")} onClick={onPrivate} disabled={!onPrivate}><LockKeyhole size={16} />{tr.privateInsights}</button>
    <button type="button" className={cx(active === "reminders" && "active")} onClick={onReminders} disabled={!onReminders}><Bell size={16} />{tr.reminders}</button>
  </nav>;
}

export default App;
