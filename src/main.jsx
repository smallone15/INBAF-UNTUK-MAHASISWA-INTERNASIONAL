
import React, { useState, useEffect, useRef, useMemo } from "react";
import { createRoot } from "react-dom/client";
import { supabase } from "./lib/supabase";
import "./styles-edited-temp.css";
import "./result-proportion-fix.css";
import "./admin-redesign.css";


/*
  INBAF v2.1
  Placement Test Engine

  Prototype assessment structure:
  - Vocabulary: 5 items
  - Grammar: 5 items
  - Reading: 5 items
  - Listening: 5 items
  - Total: 20 items
  - Time limit: 25 minutes

  NOTE:
  CEFR cut scores below are prototype rules only.
  They are NOT validated assessment standards.
*/

const TEST_DURATION = 25 * 60;


const fallbackQuestions = [
  // =========================
  // VOCABULARY
  // =========================
  {
    id: 1,
    skill: "Vocabulary",
    level: "A1",
    q: 'What does "mahasiswa" mean?',
    options: [
      "Teacher",
      "University student",
      "Employee",
      "Researcher"
    ],
    answer: 1
  },
  {
    id: 2,
    skill: "Vocabulary",
    level: "A1",
    q: 'Choose the closest meaning of "murah".',
    options: [
      "Cheap",
      "Crowded",
      "Far",
      "Difficult"
    ],
    answer: 0
  },
  {
    id: 3,
    skill: "Vocabulary",
    level: "A2",
    q: 'What does "jadwal" mean?',
    options: [
      "Schedule",
      "Building",
      "Assignment",
      "Meeting"
    ],
    answer: 0
  },
  {
    id: 4,
    skill: "Vocabulary",
    level: "B1",
    q: 'In an academic context, "penelitian" means...',
    options: [
      "Presentation",
      "Research",
      "Examination",
      "Discussion"
    ],
    answer: 1
  },
  {
    id: 5,
    skill: "Vocabulary",
    level: "B2",
    q: 'The closest meaning of "menyelenggarakan" is...',
    options: [
      "To postpone",
      "To organize or conduct",
      "To cancel",
      "To translate"
    ],
    answer: 1
  },

  // =========================
  // GRAMMAR
  // =========================
  {
    id: 6,
    skill: "Grammar",
    level: "A1",
    q: "Saya ___ kopi setiap pagi.",
    options: [
      "minum",
      "minuman",
      "diminum",
      "meminumkan"
    ],
    answer: 0
  },
  {
    id: 7,
    skill: "Grammar",
    level: "A2",
    q: "Mereka ___ ke perpustakaan kemarin.",
    options: [
      "pergi",
      "pergilah",
      "akan pergi",
      "pergilah sudah"
    ],
    answer: 0
  },
  {
    id: 8,
    skill: "Grammar",
    level: "B1",
    q: "Kalimat yang paling tepat adalah...",
    options: [
      "Saya sudah membaca buku itu.",
      "Saya membaca sudah buku itu.",
      "Sudah saya itu membaca buku.",
      "Saya buku itu sudah membaca."
    ],
    answer: 0
  },
  {
    id: 9,
    skill: "Grammar",
    level: "B2",
    q: "Pilih kalimat yang paling efektif.",
    options: [
      "Mahasiswa yang mengikuti seminar tersebut mereka berasal dari berbagai negara.",
      "Mahasiswa yang mengikuti seminar tersebut berasal dari berbagai negara.",
      "Mahasiswa mengikuti yang seminar tersebut berasal dari berbagai negara.",
      "Yang mahasiswa mengikuti seminar tersebut berasal berbagai negara."
    ],
    answer: 1
  },
  {
    id: 10,
    skill: "Grammar",
    level: "C1",
    q: "Pilih kalimat yang paling tepat untuk konteks akademik.",
    options: [
      "Penelitian ini bertujuan untuk menganalisis faktor-faktor yang memengaruhi kemampuan berbahasa mahasiswa.",
      "Penelitian ini tujuan menganalisis faktor yang memengaruhi mahasiswa berbahasa.",
      "Penelitian ini adalah bertujuan menganalisis terhadap kemampuan mahasiswa.",
      "Penelitian ini bertujuan agar untuk menganalisis faktor mahasiswa."
    ],
    answer: 0
  },

  // =========================
  // READING
  // =========================
  {
    id: 11,
    skill: "Reading",
    level: "A1",
    passage:
      "Rina tinggal di Semarang. Ia belajar Bahasa Indonesia di universitas.",
    q: "Di mana Rina tinggal?",
    options: [
      "Jakarta",
      "Bandung",
      "Semarang",
      "Surabaya"
    ],
    answer: 2
  },
  {
    id: 12,
    skill: "Reading",
    level: "A2",
    passage:
      "Kelas dimulai pukul delapan pagi, tetapi mahasiswa diminta datang lima belas menit lebih awal.",
    q: "Kapan sebaiknya mahasiswa datang?",
    options: [
      "07.30",
      "07.45",
      "08.00",
      "08.15"
    ],
    answer: 1
  },
  {
    id: 13,
    skill: "Reading",
    level: "B1",
    passage:
      "Universitas menyediakan berbagai fasilitas bagi mahasiswa internasional, termasuk pusat bahasa, perpustakaan digital, dan layanan konsultasi akademik.",
    q: "Apa yang TIDAK disebutkan dalam teks?",
    options: [
      "Pusat bahasa",
      "Perpustakaan digital",
      "Layanan konsultasi akademik",
      "Asrama internasional"
    ],
    answer: 3
  },
  {
    id: 14,
    skill: "Reading",
    level: "B2",
    passage:
      "Meskipun sebagian besar mahasiswa internasional telah memiliki kemampuan dasar Bahasa Indonesia, mereka masih mengalami kesulitan ketika harus memahami istilah akademik yang digunakan dalam perkuliahan.",
    q: "Apa kesulitan utama yang disebutkan?",
    options: [
      "Memahami percakapan sehari-hari",
      "Memahami istilah akademik",
      "Menggunakan transportasi umum",
      "Mencari tempat tinggal"
    ],
    answer: 1
  },
  {
    id: 15,
    skill: "Reading",
    level: "C1",
    passage:
      "Penguasaan bahasa tidak semata-mata ditentukan oleh frekuensi penggunaan kosakata, tetapi juga oleh kemampuan pembelajar memahami konteks sosial, akademik, dan budaya yang melatarbelakangi penggunaan bahasa tersebut.",
    q: "Apa gagasan utama teks tersebut?",
    options: [
      "Kosakata adalah satu-satunya aspek penting dalam pembelajaran bahasa.",
      "Penguasaan bahasa hanya bergantung pada frekuensi penggunaan.",
      "Penguasaan bahasa melibatkan pemahaman konteks penggunaan bahasa.",
      "Konteks budaya tidak berhubungan dengan pembelajaran bahasa."
    ],
    answer: 2
  },

  // =========================
  // LISTENING
  // =========================
  {
    id: 16,
    skill: "Listening",
    level: "A1",
    audioText:
      "Tolong tunggu sebentar, saya sedang makan.",
    q: "What does the speaker ask you to do?",
    options: [
      "Leave immediately",
      "Wait for a moment",
      "Call tomorrow",
      "Start eating"
    ],
    answer: 1
  },
  {
    id: 17,
    skill: "Listening",
    level: "A2",
    audioText:
      "Bus menuju kampus berangkat pukul tujuh.",
    q: "When does the bus leave?",
    options: [
      "06.00",
      "06.30",
      "07.00",
      "07.30"
    ],
    answer: 2
  },
  {
    id: 18,
    skill: "Listening",
    level: "B1",
    audioText:
      "Rapat mahasiswa internasional akan dipindahkan dari ruang 201 ke ruang 305 karena ruang sebelumnya sedang digunakan untuk kegiatan fakultas.",
    q: "Why is the meeting moved?",
    options: [
      "The students are late.",
      "Room 201 is being used for another faculty activity.",
      "Room 305 is smaller.",
      "The meeting has been cancelled."
    ],
    answer: 1
  },
  {
    id: 19,
    skill: "Listening",
    level: "B2",
    audioText:
      "Dosen meminta mahasiswa mengumpulkan laporan paling lambat Jumat sore, tetapi mahasiswa yang ingin mendapatkan umpan balik awal disarankan mengirimkan drafnya pada hari Rabu.",
    q: "When should students send a draft if they want early feedback?",
    options: [
      "Monday",
      "Wednesday",
      "Thursday",
      "Friday"
    ],
    answer: 1
  },
  {
    id: 20,
    skill: "Listening",
    level: "C1",
    audioText:
      "Dalam diskusi tersebut, pembicara menekankan bahwa kemampuan berkomunikasi secara efektif tidak hanya berkaitan dengan ketepatan struktur bahasa, tetapi juga dengan kemampuan menyesuaikan pilihan bahasa terhadap konteks dan lawan bicara.",
    q: "What does the speaker emphasize?",
    options: [
      "Grammar accuracy is the only important communication skill.",
      "Effective communication also requires adapting language to context and interlocutors.",
      "Formal language should always be used.",
      "Communication depends mainly on vocabulary size."
    ],
    answer: 1
  }
];


const levels = [
  [
    "A1",
    "Pemula",
    "Memahami kosakata dasar, salam, dan ungkapan sederhana sehari-hari."
  ],
  [
    "A2",
    "Dasar",
    "Mampu berkomunikasi secara sederhana tentang topik yang dikenal dan rutinitas sehari-hari."
  ],
  [
    "B1",
    "Menengah",
    "Mampu menghadapi situasi komunikasi sehari-hari dan akademik yang sudah dikenal."
  ],
  [
    "B2",
    "Menengah Atas",
    "Mampu memahami dan berkomunikasi secara lebih mandiri dalam berbagai situasi."
  ],
  [
    "C1",
    "Lanjut",
    "Mampu menggunakan Bahasa Indonesia secara efektif dalam konteks akademik dan profesional."
  ],
  [
    "C2",
    "Mahir",
    "Mampu menggunakan Bahasa Indonesia secara fleksibel, akurat, dan dengan tingkat kemahiran sangat tinggi."
  ]
];


function getUsers() {
  try {
    return JSON.parse(localStorage.getItem("inbaf_users") || "[]");
  } catch {
    return [];
  }
}

function saveUsers(users) {
  localStorage.setItem("inbaf_users", JSON.stringify(users));
}

function getSession() {
  try {
    return JSON.parse(localStorage.getItem("inbaf_session") || "null");
  } catch {
    return null;
  }
}

function saveSession(user) {
  localStorage.setItem("inbaf_session", JSON.stringify(user));
}

function getResults() {
  try {
    return JSON.parse(localStorage.getItem("inbaf_results") || "[]");
  } catch {
    return [];
  }
}

function saveResults(results) {
  localStorage.setItem(
    "inbaf_results",
    JSON.stringify(results)
  );
}

function App() {
const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

const [page, setPage] = useState(() => {
  return localStorage.getItem("inbaf_last_page") || "home";
});
  const [session, setSession] = useState(null);
  const [roleLoading, setRoleLoading] = useState(true);
  const [activeAdminSection, setActiveAdminSection] = useState("admin-overview");
useEffect(() => {
  localStorage.setItem("inbaf_last_page", page);
}, [page]);

useEffect(() => {
  if (page !== "dashboard" || session?.role !== "admin") {
    return;
  }

  const sectionIds = [
    "admin-overview",
    "admin-performance",
    "admin-cefr",
    "admin-users",
    "admin-questions",
    "admin-monitoring",
    "admin-versions"
  ];

  const sections = sectionIds
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  if (!sections.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      const visibleSections = entries
        .filter((entry) => entry.isIntersecting)
        .sort(
          (a, b) =>
            a.boundingClientRect.top - b.boundingClientRect.top
        );

      if (visibleSections.length > 0) {
        setActiveAdminSection(visibleSections[0].target.id);
      }
    },
    {
      rootMargin: "-15% 0px -70% 0px",
      threshold: 0
    }
  );

  sections.forEach((section) => observer.observe(section));

  return () => observer.disconnect();
}, [page, session?.role]);
    const [result, setResult] = useState(null);
  const [studentResults, setStudentResults] = useState([]);

  const inbafAResults = studentResults.filter(
  (item) =>
    item.assessmentVersionId ===
    "afe4b5ee-3b6b-4871-8888-fdfafece2340"
);
  const inbafAChartResults = [...inbafAResults].sort(
    (a, b) =>
      new Date(a.createdAt).getTime() -
      new Date(b.createdAt).getTime()
  );

  const latestInbafASkills = inbafAResults[0]?.skills || [];

  const assessmentChartPoints = inbafAChartResults.map(
    (item, index) => ({
      ...item,
      x:
        inbafAChartResults.length === 1
          ? 314
          : 48 + (index / (inbafAChartResults.length - 1)) * 532,
      y:
        180 -
        (Math.max(0, Math.min(100, Number(item.pct) || 0)) *
          1.5)
    })
  );

  const assessmentChartLine = assessmentChartPoints
    .map((point) => `${point.x},${point.y}`)
    .join(" ");

  const assessmentChartArea =
    assessmentChartPoints.length > 0
      ? `M ${assessmentChartPoints[0].x} 180 L ${assessmentChartLine} L ${assessmentChartPoints[assessmentChartPoints.length - 1].x} 180 Z`
      : "";

  const skillColors = {
    Vocabulary: "#4389D6",
    Grammar: "#8B72D9",
    Reading: "#39A987",
    Listening: "#E9A04B"
  };

  const skillDonutValues = latestInbafASkills.map((item) => ({
    ...item,
    color: skillColors[item.skill] || "#94A3B8",
    value: Math.max(0, Number(item.pct) || 0)
  }));

  const skillDonutTotal = skillDonutValues.reduce(
    (total, item) => total + item.value,
    0
  );

  let skillDonutPosition = 0;

  const skillDonutGradient =
    skillDonutTotal > 0
      ? `conic-gradient(${skillDonutValues.map((item) => {
          const start = skillDonutPosition;
          const end =
            start + (item.value / skillDonutTotal) * 100;
          skillDonutPosition = end;
          return `${item.color} ${start}% ${end}%`;
        }).join(", ")})`
      : "#E8EDF4";


  const [resultsLoading, setResultsLoading] = useState(false);
  const [resultsError, setResultsError] = useState("");
  const [selectedAssessmentResult, setSelectedAssessmentResult] = useState(null);

  const [studentAssessmentConfig, setStudentAssessmentConfig] = useState({
  id: null,
  total_questions: 20,
  duration_minutes: 25
});

const [studentQuestionsLoading, setStudentQuestionsLoading] = useState(false);
const [studentQuestionsError, setStudentQuestionsError] = useState("");

const [selectedQuestionVersionId, setSelectedQuestionVersionId] = useState("");
const [answers, setAnswers] = useState([]);
const [questions, setQuestions] = useState(fallbackQuestions);

// Admin Dashboard Statistics
const [adminStats, setAdminStats] = useState({
  totalUsers: 0,
  totalStudents: 0,
  totalAssessments: 0,
  completedAssessments: 0
});

const [adminStatsLoading, setAdminStatsLoading] = useState(false);
const [adminStatsError, setAdminStatsError] = useState("");

// Admin Users
const [adminUsers, setAdminUsers] = useState([]);
const [adminUsersLoading, setAdminUsersLoading] = useState(false);
const [adminUsersError, setAdminUsersError] = useState("");

// Student Audio
const [studentAudioUrls, setStudentAudioUrls] = useState({});
const [listeningPlayCounts, setListeningPlayCounts] = useState({});
const audioRef = useRef(null);

// Admin Assessments
const [adminAssessments, setAdminAssessments] = useState([]);
const [adminAssessmentsLoading, setAdminAssessmentsLoading] = useState(false);
const [adminAssessmentsError, setAdminAssessmentsError] = useState("");

// Assessment Versions
const [assessmentVersions, setAssessmentVersions] = useState([]);
const [assessmentVersionsLoading, setAssessmentVersionsLoading] = useState(false);
const [assessmentVersionsError, setAssessmentVersionsError] = useState("");
const [assessmentVersionsMessage, setAssessmentVersionsMessage] = useState("");

// Authentication Form
const [authMode, setAuthMode] = useState("login");
const [authError, setAuthError] = useState("");
const [authLoading, setAuthLoading] = useState(false);

const [auth, setAuth] = useState({
  name: "",
  country: "",
  university: "",
  email: "",
  password: ""
});

  const [versionForm, setVersionForm] = useState({
    version_code: "",
    title: "",
    description: "",
    total_questions: 20,
    duration_minutes: 25
  });

const [versionFormLoading, setVersionFormLoading] = useState(false);
const [showVersionForm, setShowVersionForm] = useState(false);
const [editingVersionId, setEditingVersionId] = useState(null);
// Admin Question Bank Management
const [adminQuestions, setAdminQuestions] = useState([]);
const [adminQuestionsLoading, setAdminQuestionsLoading] = useState(false);
const [adminQuestionsError, setAdminQuestionsError] = useState("");
// Selected assessment detail
const [selectedAssessment, setSelectedAssessment] = useState(null);
// Selected question detail
const [selectedQuestion, setSelectedQuestion] = useState(null);
// Edit Question Form
const [showEditQuestion, setShowEditQuestion] = useState(false);
const [editingQuestion, setEditingQuestion] = useState(null);
const [editQuestionData, setEditQuestionData] = useState({
  question_number: "",
  skill: "Vocabulary",
  level: "A1",
  question_text: "",
  passage: "",
  listening_mode: "tts",
  listening_text: "",
  option1: "",
  option2: "",
  option3: "",
  option4: "",
  correct_option: "1"
});

const [savingEditQuestion, setSavingEditQuestion] = useState(false);
const [editQuestionError, setEditQuestionError] = useState("");
const [editQuestionSuccess, setEditQuestionSuccess] = useState("");
// Listening Management
const [uploadingAudio, setUploadingAudio] = useState(false);
const [audioUploadError, setAudioUploadError] = useState("");
const [audioUploadSuccess, setAudioUploadSuccess] = useState("");
const [audioPreviewUrl, setAudioPreviewUrl] = useState("");
const [existingAudioUrl, setExistingAudioUrl] = useState("");
const [editListeningFile, setEditListeningFile] = useState(null);
// Open Edit Question Form
const handleOpenEditQuestion = async (question) => {
  const options = question.question_options || [];

  const getOptionText = (number) => {
    return options.find(
      (option) => option.option_number === number
    )?.option_text || "";
  };

  const correctOption =
    question.question_answer_keys?.[0]?.correct_option || 1;

  setEditingQuestion(question);

  setEditQuestionData({
    question_number: String(question.question_number),
    skill: question.skill,
    level: question.level,
    question_text: question.question_text || "",
    passage: question.passage || "",
    listening_mode: question.listening_mode || "tts",
    listening_text: question.listening_text || "",
    option1: getOptionText(1),
    option2: getOptionText(2),
    option3: getOptionText(3),
    option4: getOptionText(4),
    correct_option: String(correctOption)
  });

  setEditQuestionError("");
setEditQuestionSuccess("");
setExistingAudioUrl("");
setAudioPreviewUrl("");
setEditListeningFile(null);

if (question.audio_path) {
  try {
    const { data, error } = await supabase.storage
      .from("inbaf-listening")
      .createSignedUrl(question.audio_path, 3600);

    if (error) throw error;

    setExistingAudioUrl(data.signedUrl);
  } catch (error) {
    console.error("Load existing audio error:", error);
    setEditQuestionError("Could not load existing audio preview.");
  }
}

setShowEditQuestion(true);
};
// Update Existing Question in Supabase
const handleUpdateQuestion = async () => {
  setEditQuestionError("");
  setEditQuestionSuccess("");

  // Validate required fields
  if (
    !editQuestionData.question_number ||
    !editQuestionData.question_text.trim() ||
    !editQuestionData.option1.trim() ||
    !editQuestionData.option2.trim() ||
    !editQuestionData.option3.trim() ||
    !editQuestionData.option4.trim()
  ) {
    setEditQuestionError("Please complete all required fields.");
    return;
  }

  if (
    editQuestionData.skill === "Reading" &&
    !editQuestionData.passage.trim()
  ) {
    setEditQuestionError("Please enter the Reading Passage.");
    return;
  }

  if (
  editQuestionData.skill === "Listening" &&
  editQuestionData.listening_mode === "tts" &&
  !editQuestionData.listening_text.trim()
) {
  setEditQuestionError("Please enter the Listening Text.");
  return;
}
  if (
  editQuestionData.skill === "Listening" &&
  editQuestionData.listening_mode === "audio" &&
  !editListeningFile &&
  !editingQuestion.audio_path
) {
  setEditQuestionError("Please upload an MP3 or WAV audio file.");
  return;
}

if (
  editQuestionData.skill === "Listening" &&
  editQuestionData.listening_mode === "audio" &&
  editListeningFile
) {
  const allowedTypes = [
    "audio/mpeg",
    "audio/wav",
    "audio/x-wav"
  ];

  const fileExtension = editListeningFile.name
    .split(".")
    .pop()
    .toLowerCase();

  if (
    !allowedTypes.includes(editListeningFile.type) &&
    !["mp3", "wav"].includes(fileExtension)
  ) {
    setEditQuestionError("Only MP3 and WAV files are allowed.");
    return;
  }

  if (editListeningFile.size > 10 * 1024 * 1024) {
    setEditQuestionError("Audio file must not exceed 10 MB.");
    return;
  }
}

  const questionNumber = Number(editQuestionData.question_number);

  if (!Number.isInteger(questionNumber) || questionNumber < 1) {
    setEditQuestionError("Question Number must be a positive integer.");
    return;
  }

  setSavingEditQuestion(true);

let audioPath =
  editQuestionData.skill === "Listening" &&
  editQuestionData.listening_mode === "audio"
    ? editingQuestion.audio_path
    : null;

try {
	// Upload new listening audio to Supabase Storage
if (editListeningFile) {
  const safeFileName = editListeningFile.name.replace(
    /[^a-zA-Z0-9._-]/g,
    "_"
  );

  const filePath = `questions/${editingQuestion.id}/${Date.now()}-${safeFileName}`;

  const { data: uploadedAudio, error: uploadError } =
    await supabase.storage
      .from("inbaf-listening")
      .upload(filePath, editListeningFile, {
        contentType: editListeningFile.type,
        upsert: false
      });

  if (uploadError) throw uploadError;

  audioPath = uploadedAudio.path;
}
    // Update question
    const { data: updatedQuestionData, error: questionError } =
      await supabase
        .from("questions")
        .update({
          question_number: questionNumber,
          skill: editQuestionData.skill,
          level: editQuestionData.level,
          question_text: editQuestionData.question_text.trim(),
          passage:
            editQuestionData.skill === "Reading"
              ? editQuestionData.passage.trim()
              : null,
          listening_mode:
            editQuestionData.skill === "Listening"
              ? editQuestionData.listening_mode
              : null,
          listening_text:
            editQuestionData.skill === "Listening"
              ? editQuestionData.listening_text.trim()
              : null,
          audio_path: audioPath,
          updated_at: new Date().toISOString()
        })
        .eq("id", editingQuestion.id)
        .select()
        .single();

    if (questionError) throw questionError;

    // Update four answer options
    const options = [1, 2, 3, 4].map((number) => ({
      question_id: editingQuestion.id,
      option_number: number,
      option_text: editQuestionData[`option${number}`].trim()
    }));

    const { error: optionsError } = await supabase
      .from("question_options")
      .upsert(options, {
        onConflict: "question_id,option_number"
      });

    if (optionsError) throw optionsError;

    // Update answer key
    const { error: keyError } = await supabase
      .from("question_answer_keys")
      .upsert(
        {
          question_id: editingQuestion.id,
          correct_option: Number(editQuestionData.correct_option)
        },
        {
          onConflict: "question_id"
        }
      );

    if (keyError) throw keyError;

    // Prepare updated question data
    const updatedQuestion = {
      ...editingQuestion,
      ...updatedQuestionData,
      question_options: options,
      question_answer_keys: [
        {
          correct_option: Number(editQuestionData.correct_option)
        }
      ]
    };

    // Update Question Bank display
    setAdminQuestions((previous) =>
      previous
        .map((question) =>
          question.id === editingQuestion.id
            ? updatedQuestion
            : question
        )
        .sort((a, b) => a.question_number - b.question_number)
    );

    setSelectedQuestion(updatedQuestion);
    setEditingQuestion(updatedQuestion);

    setEditQuestionSuccess("Question updated successfully!");
	setEditListeningFile(null);
setAudioPreviewUrl("");

  } catch (error) {
    console.error("Update question error:", error);

    setEditQuestionError(
      error.code === "23505"
        ? "This question number already exists in the selected version."
        : error.message || "Could not update question."
    );

  } finally {
    setSavingEditQuestion(false);
  }
};
// Deactivate Question in Supabase
const handleDeactivateQuestion = async (question) => {
  const confirmed = window.confirm(
    `Are you sure you want to deactivate Question No. ${question.question_number}?`
  );

  if (!confirmed) return;

  try {
    const { error } = await supabase
      .from("questions")
      .update({
        is_active: false,
        updated_at: new Date().toISOString()
      })
      .eq("id", question.id);

    if (error) throw error;

    // Update Question Bank display
    setAdminQuestions((previous) =>
      previous.map((item) =>
        item.id === question.id
          ? { ...item, is_active: false }
          : item
      )
    );

    // Update selected question detail
    setSelectedQuestion((previous) =>
      previous?.id === question.id
        ? { ...previous, is_active: false }
        : previous
    );

    alert("Question deactivated successfully!");

  } catch (error) {
    console.error("Deactivate question error:", error);
    alert(error.message || "Could not deactivate question.");
  }
};

// Activate Question in Supabase
const handleActivateQuestion = async (question) => {

  // Find selected assessment version
  const selectedVersion = assessmentVersions.find(
    (version) => version.id === selectedQuestionVersionId
  );

  if (!selectedVersion) {
    alert("Assessment version not found.");
    return;
  }

  // Count currently active questions
  const activeQuestionCount = adminQuestions.filter(
    (item) => item.is_active === true
  ).length;

  const maximumQuestions = Number(selectedVersion.total_questions);

  // Prevent activation if the question limit is reached
  if (activeQuestionCount >= maximumQuestions) {
    alert(
      `Cannot activate this question.\n\n` +
      `Maximum questions for ${selectedVersion.version_code}: ${maximumQuestions}.\n` +
      `Currently active: ${activeQuestionCount}.\n\n` +
      `Deactivate another question first or increase the assessment question limit.`
    );
    return;
  }

  const confirmed = window.confirm(
    `Are you sure you want to activate Question No. ${question.question_number}?`
  );

  if (!confirmed) return;

  try {
    const { error } = await supabase
      .from("questions")
      .update({
        is_active: true,
        updated_at: new Date().toISOString()
      })
      .eq("id", question.id);

    if (error) throw error;

    // Update Question Bank display
    setAdminQuestions((previous) =>
      previous.map((item) =>
        item.id === question.id
          ? { ...item, is_active: true }
          : item
      )
    );

    // Update selected question detail
    setSelectedQuestion((previous) =>
      previous?.id === question.id
        ? { ...previous, is_active: true }
        : previous
    );

    alert("Question activated successfully!");

  } catch (error) {
    console.error("Activate question error:", error);
    alert(error.message || "Could not activate question.");
  }
};


// Add Question Form
const [showAddQuestion, setShowAddQuestion] = useState(false);
const [newQuestion, setNewQuestion] = useState({
  question_number: "",
  skill: "Vocabulary",
  level: "A1",
  question_text: "",
  passage: "",
  listening_mode: "tts",
  listening_text: "",
  option1: "",
  option2: "",
  option3: "",
  option4: "",
  correct_option: "1"
});

const [newQuestionAudioFile, setNewQuestionAudioFile] = useState(null);

const [savingQuestion, setSavingQuestion] = useState(false);
const [addQuestionError, setAddQuestionError] = useState("");
const [addQuestionSuccess, setAddQuestionSuccess] = useState("");
// Save New Question to Supabase
const handleSaveQuestion = async () => {
  setAddQuestionError("");
  setAddQuestionSuccess("");
if (!selectedQuestionVersionId) {
  setAddQuestionError(
    "Please select an assessment version first."
  );
  return;
}
  // Validate required fields
  if (
    !newQuestion.question_number ||
    !newQuestion.question_text.trim() ||
    !newQuestion.option1.trim() ||
    !newQuestion.option2.trim() ||
    !newQuestion.option3.trim() ||
    !newQuestion.option4.trim()
  ) {
    setAddQuestionError("Please complete all required fields.");
    return;
  }

  if (
    newQuestion.skill === "Reading" &&
    !newQuestion.passage.trim()
  ) {
    setAddQuestionError("Please enter the Reading Passage.");
    return;
  }

// Validate Listening question
if (
  newQuestion.skill === "Listening" &&
  newQuestion.listening_mode === "tts" &&
  !newQuestion.listening_text.trim()
) {
  setAddQuestionError("Please enter the Listening Text.");
  return;
}

// Validate uploaded audio
if (
  newQuestion.skill === "Listening" &&
  newQuestion.listening_mode === "audio"
) {
  if (!newQuestionAudioFile) {
    setAddQuestionError("Please select an MP3 audio file.");
    return;
  }

  if (
    !newQuestionAudioFile.name.toLowerCase().endsWith(".mp3")
  ) {
    setAddQuestionError("Only MP3 files are allowed.");
    return;
  }

  if (newQuestionAudioFile.size > 10 * 1024 * 1024) {
    setAddQuestionError("Audio file must not exceed 10 MB.");
    return;
  }
}

  const questionNumber = Number(newQuestion.question_number);

  if (
    !Number.isInteger(questionNumber) ||
    questionNumber < 1
  ) {
    setAddQuestionError("Question Number must be a positive integer.");
    return;
  }

  setSavingQuestion(true);

  let insertedQuestionId = null;
  let uploadedAudioPath = null;

  try {
    // Get selected assessment version
const { data: version, error: versionError } =
  await supabase
    .from("assessment_versions")
    .select("id, version_code, total_questions, duration_minutes")
    .eq("id", selectedQuestionVersionId)
    .single();

if (versionError) throw versionError;
// Check active question limit before inserting
const { count: activeQuestionCount, error: countError } =
  await supabase
    .from("questions")
    .select("id", { count: "exact", head: true })
    .eq("assessment_version_id", version.id)
    .eq("is_active", true);

if (countError) throw countError;

if (activeQuestionCount >= version.total_questions) {
  throw new Error(
    `Cannot add this question. ${version.version_code} already has ${activeQuestionCount} active questions, reaching its maximum limit of ${version.total_questions}.`
  );
}

    // Insert question
    const { data: question, error: questionError } =
      await supabase
        .from("questions")
        .insert({
          assessment_version_id: version.id,
          question_number: questionNumber,
          skill: newQuestion.skill,
          level: newQuestion.level,
          question_text: newQuestion.question_text.trim(),
          passage:
            newQuestion.skill === "Reading"
              ? newQuestion.passage.trim()
              : null,
          listening_mode:
            newQuestion.skill === "Listening"
              ? newQuestion.listening_mode
              : null,
          listening_text:
            newQuestion.skill === "Listening"
              ? newQuestion.listening_text.trim()
              : null,
          audio_path: null,
          is_active: true
        })
        .select()
        .single();

    if (questionError) throw questionError;

    insertedQuestionId = question.id;
	// Upload Listening Audio if selected
if (
  newQuestion.skill === "Listening" &&
  newQuestion.listening_mode === "audio" &&
  newQuestionAudioFile
) {
  const safeFileName = newQuestionAudioFile.name.replace(
    /[^\w.-]/g,
    "_"
  );

  uploadedAudioPath =
    `questions/${question.id}/${Date.now()}-${safeFileName}`;

  // Upload file to Supabase Storage
  const { error: uploadError } = await supabase.storage
    .from("inbaf-listening")
    .upload(uploadedAudioPath, newQuestionAudioFile, {
      contentType: "audio/mpeg",
      upsert: false
    });

  if (uploadError) throw uploadError;

  // Save audio path to questions table
  const { error: audioUpdateError } = await supabase
    .from("questions")
    .update({
      audio_path: uploadedAudioPath
    })
    .eq("id", question.id);

  if (audioUpdateError) throw audioUpdateError;

  // Update local question data
  question.audio_path = uploadedAudioPath;
}

    // Insert four answer options
    const options = [1, 2, 3, 4].map((number) => ({
      question_id: question.id,
      option_number: number,
      option_text: newQuestion[`option${number}`].trim()
    }));

    const { error: optionsError } = await supabase
      .from("question_options")
      .insert(options);

    if (optionsError) throw optionsError;

    // Insert answer key
    const { error: keyError } = await supabase
      .from("question_answer_keys")
      .insert({
        question_id: question.id,
        correct_option: Number(newQuestion.correct_option)
      });

    if (keyError) throw keyError;

    // Update Question Bank list
    setAdminQuestions((previous) =>
      [...previous, {
        ...question,
        question_options: options,
        question_answer_keys: [{
          correct_option: Number(newQuestion.correct_option)
        }]
      }].sort(
        (a, b) => a.question_number - b.question_number
      )
    );

    setAddQuestionSuccess("Question saved successfully!");

    // Reset form
    setNewQuestion({
      question_number: "",
      skill: "Vocabulary",
      level: "A1",
      question_text: "",
      passage: "",
      listening_mode: "tts",
      listening_text: "",
      option1: "",
      option2: "",
      option3: "",
      option4: "",
      correct_option: "1"
    });
	setNewQuestionAudioFile(null);

  } catch (error) {
    console.error("Save question error:", error);
// Remove uploaded audio if saving question fails
if (uploadedAudioPath) {
  const { error: audioCleanupError } = await supabase.storage
    .from("inbaf-listening")
    .remove([uploadedAudioPath]);

  if (audioCleanupError) {
    console.error(
      "Audio cleanup error:",
      audioCleanupError
    );
  }
}
    // Clean up incomplete question if necessary
    if (insertedQuestionId) {
      const { error: cleanupError } = await supabase
        .from("questions")
        .delete()
        .eq("id", insertedQuestionId);

      if (cleanupError) {
        console.error("Question cleanup error:", cleanupError);
      }
    }

    setAddQuestionError(
      error.code === "23505"
        ? "This question number already exists in the selected version."
        : error.message || "Could not save question."
    );

  } finally {
    setSavingQuestion(false);
  }
};
// CEFR Chart Filter
const [cefrFilter, setCefrFilter] = useState("all");
// Student Performance Analytics
const [studentSkillStats, setStudentSkillStats] = useState({
  Vocabulary: 0,
  Grammar: 0,
  Reading: 0,
  Listening: 0
});

// Monitor page and session state
useEffect(() => {
  console.log("PAGE STATE:", page);
  console.log("SESSION ROLE:", session?.role);
  console.log("ROLE LOADING:", roleLoading);
}, [page, session?.role, roleLoading]);


  const [profile, setProfile] = useState({
    fullName: "",
	country: "",
    university: ""
  });

  const [testStarted, setTestStarted] = useState(false);
  const isSubmittingRef = useRef(false);
  const [current, setCurrent] = useState(0);

  useEffect(() => {
  stopListeningAudio();
}, [current]);

  const [timeLeft, setTimeLeft] =
    useState(TEST_DURATION);
	const [testStartedAt, setTestStartedAt] =
  useState(null);

  useEffect(() => {
    let isMounted = true;

    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange(
      (event, supabaseSession) => {
        if (!isMounted) return;

        const authUser = supabaseSession?.user;
		console.log("AUTH USER ID:", authUser?.id);
        console.log("AUTH USER EMAIL:", authUser?.email);

        if (!authUser) {
          localStorage.removeItem("inbaf_session");
          setSession(null);
          return;
        }

        const user = {
          id: authUser.id,
          name:
            authUser.user_metadata?.full_name ||
            authUser.email ||
            "",
          email: authUser.email || "",
          country:
            authUser.user_metadata?.country || "",
          university:
            authUser.user_metadata?.institution || ""
        };

        saveSession(user);
        setSession(user);
      }
    );

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, []);

// Load user role from Supabase profiles
useEffect(() => {
  let isMounted = true;

  async function loadUserRole() {
    if (!session?.id) {
      if (isMounted) {
        setRoleLoading(false);
      }
      return;
    }

    setRoleLoading(true);

    try {
      const { data, error } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", session.id)
        .maybeSingle();
		console.log("ROLE QUERY DATA:", data);
        console.log("ROLE QUERY ERROR:", error);
		console.log("ROLE VALUE:", data?.role);
		console.log("ROLE USER ID:", session.id);
        console.log("ROLE USER EMAIL:", session.email);

      if (error) {
        throw error;
      }

      if (!data) {
        throw new Error("User profile not found.");
      }

      const updatedSession = {
        ...session,
        role: data.role
      };

      if (isMounted) {
        saveSession(updatedSession);
        setSession(updatedSession);
		console.log("UPDATED SESSION:", updatedSession);
      }

    } catch (error) {
      console.error("Load user role error:", error);

    } finally {
      if (isMounted) {
        setRoleLoading(false);
      }
    }
  }

  loadUserRole();

  return () => {
    isMounted = false;
  };
}, [session?.id, session?.role]);

// Sync profile data with user session
useEffect(() => {
  if (!session) return;
   console.log("PROFILE SESSION DATA:", session);

  setProfile({
    fullName: session.name || "",
    country: session.country || "",
    university: session.university || ""
  });
   console.log("PROFILE STATE UPDATE:", session.name);

}, [session?.id, session?.name]);

useEffect(() => {
  if (session) {
    setProfile({
      fullName: session.name || "",
      country: session.country || "",
      university: session.university || ""
    });
  }
}, [session]);

  /*
    Get only results belonging to the logged-in student.
  */

useEffect(() => {
  let isMounted = true;

  async function loadStudentResults() {
    if (!session?.id) {
      setStudentResults([]);
      setResultsError("");
      setResultsLoading(false);
      return;
    }

    setResultsLoading(true);
	const loadingStartedAt = Date.now();
    setResultsError("");

    try {
      const { data, error } = await supabase
        .from("assessments")
        .select(
  "id, user_id, assessment_version_id, status, total_questions, correct_answers, score, assigned_level, started_at, completed_at, created_at, skill_scores, auto_submitted"
)
        .eq("user_id", session.id)
        .eq("status", "completed")
        .order("created_at", { ascending: false });

      if (error) {
        throw error;
      }

      const formattedResults = (data || []).map((item) => ({
        id: item.id,
userId: item.user_id,
assessmentVersionId: item.assessment_version_id,
autoSubmitted: item.auto_submitted,
        date: item.completed_at
          ? new Date(item.completed_at).toLocaleDateString()
          : new Date(item.created_at).toLocaleDateString(),
        score: item.correct_answers ?? 0,
        total: item.total_questions,
        pct: Number(item.score ?? 0),
        level: item.assigned_level || "-",
        skills: item.skill_scores || [],
createdAt: item.completed_at || item.created_at
      }));

      if (isMounted) {
        setStudentResults(formattedResults);
      }
    } catch (error) {
      console.error("Load assessment history error:", error);

      if (isMounted) {
        setResultsError(
          "Could not load assessment history from the server."
        );
        setStudentResults([]);
      }
        } finally {
      const elapsed = Date.now() - loadingStartedAt;
      const remaining = 2000 - elapsed;

      if (remaining > 0) {
        await new Promise((resolve) =>
          setTimeout(resolve, remaining)
        );
      }

      if (isMounted) {
        setResultsLoading(false);
      }
    }
  }

  loadStudentResults();

  return () => {
    isMounted = false;
  };
}, [session?.id, result]);


// Load statistics for admin dashboard
useEffect(() => {
  let isMounted = true;

  async function loadAdminStats() {
    if (session?.role !== "admin") {
      return;
    }

    setAdminStatsLoading(true);
    setAdminStatsError("");

    try {
      const [
        usersResult,
        studentsResult,
        assessmentsResult,
        completedResult
      ] = await Promise.all([

        supabase
          .from("profiles")
          .select("id", { count: "exact", head: true }),

        supabase
          .from("profiles")
          .select("id", { count: "exact", head: true })
          .eq("role", "student"),

        supabase
          .from("assessments")
          .select("id", { count: "exact", head: true }),

        supabase
          .from("assessments")
          .select("id", { count: "exact", head: true })
          .eq("status", "completed")

      ]);

      const queryError = [
        usersResult.error,
        studentsResult.error,
        assessmentsResult.error,
        completedResult.error
      ].find(Boolean);

      if (queryError) {
        throw queryError;
      }

      if (isMounted) {
        setAdminStats({
          totalUsers: usersResult.count ?? 0,
          totalStudents: studentsResult.count ?? 0,
          totalAssessments: assessmentsResult.count ?? 0,
          completedAssessments: completedResult.count ?? 0
        });
      }

    } catch (error) {
      console.error("Admin statistics error:", error);

      if (isMounted) {
        setAdminStatsError(
          "Could not load administration statistics."
        );
      }

    } finally {
      if (isMounted) {
        setAdminStatsLoading(false);
      }
    }
  }

  loadAdminStats();

  return () => {
    isMounted = false;
  };

}, [session?.id, session?.role]);


// Load users for admin dashboard
useEffect(() => {
  let isMounted = true;

  async function loadAdminUsers() {
    if (session?.role !== "admin") {
      if (isMounted) {
        setAdminUsers([]);
        setAdminUsersLoading(false);
      }
      return;
    }

    setAdminUsersLoading(true);
    setAdminUsersError("");

    try {
      const { data, error } = await supabase
        .from("profiles")
        .select("id, full_name, institution, role, created_at")
        .order("created_at", { ascending: false });

      if (error) {
        throw error;
      }

      if (isMounted) {
        setAdminUsers(data || []);
        console.log("ADMIN USERS DATA:", data);
      }

    } catch (error) {
      console.error("Admin users error:", error);

      if (isMounted) {
        setAdminUsersError(
          "Could not load registered users."
        );
      }

    } finally {
      if (isMounted) {
        setAdminUsersLoading(false);
      }
    }
  }

  loadAdminUsers();

  return () => {
    isMounted = false;
  };

}, [session?.id, session?.role]);
// Load Active Questions from Supabase for Student
useEffect(() => {
  let isMounted = true;

  async function loadStudentQuestions() {
    if (session?.role !== "student") {
      return;
    }

    setStudentQuestionsLoading(true);
    setStudentQuestionsError("");

    try {
      // 1. Get active assessment version
      const { data: version, error: versionError } =
  await supabase
    .from("assessment_versions")
    .select("id, version_code, total_questions, duration_minutes")
    .eq("is_active", true)
    .single();

if (versionError) throw versionError;

if (isMounted) {
  setStudentAssessmentConfig({
    id: version.id,
    total_questions: version.total_questions || 20,
    duration_minutes: version.duration_minutes || 25
  });

  console.log("ASSESSMENT CONFIG LOADED:", version);
}

      // 2. Get active questions and their options
      const { data: questionData, error: questionError } =
        await supabase
          .from("questions")
          .select(`
            id,
            question_number,
            skill,
            level,
            question_text,
            passage,
            listening_mode,
            listening_text,
            audio_path,
            question_options (
              option_number,
              option_text
            )
          `)
          .eq("assessment_version_id", version.id)
.eq("is_active", true)
.order("question_number", { ascending: true })
.limit(version.total_questions || 20);

      if (questionError) throw questionError;

      if (!questionData || questionData.length === 0) {
        throw new Error("No active questions found.");
      }

      // 3. Convert Supabase data to the existing question format
      const mappedQuestions = questionData.map((question) => ({
        id: question.question_number,
        dbId: question.id,
        skill: question.skill,
        level: question.level,
        q: question.question_text,
        passage: question.passage,
        audioText: question.listening_text,
        listening_mode: question.listening_mode,
        audio_path: question.audio_path,
        options: (question.question_options || [])
          .sort((a, b) => a.option_number - b.option_number)
          .map((option) => option.option_text)
      }));

      if (isMounted) {
        setQuestions(mappedQuestions);
        setAnswers(Array(mappedQuestions.length).fill(null));

        console.log(
          "STUDENT QUESTIONS LOADED:",
          mappedQuestions
        );
      }

    } catch (error) {
      console.error("Student questions loading error:", error);

      if (isMounted) {
        setStudentQuestionsError(error.message);
      }

    } finally {
      if (isMounted) {
        setStudentQuestionsLoading(false);
      }
    }
  }

  loadStudentQuestions();

  return () => {
    isMounted = false;
  };
}, [session?.id, session?.role]);
// Load Listening Audio for Student
useEffect(() => {
  let isMounted = true;

  async function loadStudentAudio() {
    if (session?.role !== "student") {
      setStudentAudioUrls({});
      return;
    }
	console.log("AUDIO CHECK:", {
  role: session?.role,
  assessmentId: studentAssessmentConfig.id
});

    if (!studentAssessmentConfig.id) {
      return;
    }

    try {
      // Get active assessment version from student configuration
      const versionId = studentAssessmentConfig.id;

      // Get active Listening questions with uploaded audio
      const { data: audioQuestions, error: audioError } =
        await supabase
          .from("questions")
          .select("question_number, audio_path")
          .eq("assessment_version_id", versionId)
          .eq("skill", "Listening")
          .eq("is_active", true)
          .eq("listening_mode", "audio")
          .not("audio_path", "is", null);

if (audioError) throw audioError;

console.log(
  "AUDIO QUESTIONS FOUND:",
  audioQuestions?.length,
  audioQuestions
);

      const audioUrls = {};

      for (const question of audioQuestions || []) {
		  if (!question.audio_path) continue;

        const { data, error } = await supabase.storage
          .from("inbaf-listening")
          .createSignedUrl(question.audio_path, 3600);

        if (error) throw error;

        audioUrls[question.question_number] = data.signedUrl;
      }

      if (isMounted) {
        setStudentAudioUrls(audioUrls);

        console.log(
          "STUDENT AUDIO URLS:",
          audioUrls
        );
      }

    } catch (error) {
      console.error("Student audio loading error:", error);
    }
  }

  loadStudentAudio();

  return () => {
    isMounted = false;
  };

}, [session?.id, session?.role, studentAssessmentConfig.id]);
// Load questions for admin Question Bank
useEffect(() => {
  let isMounted = true;

  async function loadAdminQuestions() {
    if (session?.role !== "admin") {
      if (isMounted) {
        setAdminQuestions([]);
        setAdminQuestionsLoading(false);
      }
      return;
    }

    if (!selectedQuestionVersionId) {
      if (isMounted) {
        setAdminQuestions([]);
        setAdminQuestionsLoading(false);
      }
      return;
    }

    setAdminQuestionsLoading(true);
    setAdminQuestionsError("");

    try {
      const { data, error } = await supabase
        .from("questions")
        .select(`
          id,
          question_number,
          skill,
          level,
          question_text,
          passage,
          listening_mode,
          listening_text,
          audio_path,
          is_active,
          question_options (
            option_number,
            option_text
          ),
          question_answer_keys (
            correct_option
          )
        `)
        .eq(
          "assessment_version_id",
          selectedQuestionVersionId
        )
        .order("question_number", {
          ascending: true
        });

      if (error) {
        throw error;
      }

      if (isMounted) {
        setAdminQuestions(data || []);

        console.log(
          "ADMIN QUESTIONS DATA:",
          data
        );
      }

    } catch (error) {
      console.error(
        "Admin questions error:",
        error
      );

      if (isMounted) {
        setAdminQuestionsError(
          "Could not load Question Bank."
        );
      }

    } finally {
      if (isMounted) {
        setAdminQuestionsLoading(false);
      }
    }
  }

  loadAdminQuestions();

  return () => {
    isMounted = false;
  };

}, [
  session?.id,
  session?.role,
  selectedQuestionVersionId
]);
// Load assessments for admin dashboard
useEffect(() => {
  let isMounted = true;

  async function loadAdminAssessments() {
    if (session?.role !== "admin") {
      if (isMounted) {
        setAdminAssessments([]);
        setAdminAssessmentsLoading(false);
      }
      return;
    }

    setAdminAssessmentsLoading(true);
    setAdminAssessmentsError("");

    try {
      const [assessmentsResult, profilesResult] =
        await Promise.all([

          supabase
            .from("assessments")
            .select(`
              id,
              user_id,
              status,
              total_questions,
              correct_answers,
              score,
              assigned_level,
			  skill_scores,
              started_at,
              completed_at,
              created_at
            `)
            .order("created_at", { ascending: false }),

          supabase
            .from("profiles")
            .select("id, full_name, institution, role")

        ]);

      if (assessmentsResult.error) {
        throw assessmentsResult.error;
      }

      if (profilesResult.error) {
        throw profilesResult.error;
      }

      const profiles = profilesResult.data || [];

      const profileMap = Object.fromEntries(
        profiles.map((profile) => [
          profile.id,
          profile
        ])
      );

      const assessmentData = (
        assessmentsResult.data || []
      ).map((assessment) => {
        const profile = profileMap[assessment.user_id];

        return {
  ...assessment,
  studentName:
    profile?.full_name || "Unknown user",
  institution:
    profile?.institution || "-",
  userRole:
    profile?.role || "unknown"
};
      });
	  console.log(
  "CEFR DEBUG:",
  assessmentData.map((item) => ({
    studentName: item.studentName,
    userRole: item.userRole,
    score: item.score,
    assigned_level: item.assigned_level
  }))
);

if (isMounted) {

  setAdminAssessments(assessmentData);

  // Calculate student skill performance
  const studentAssessments = assessmentData.filter(
    (assessment) => assessment.userRole === "student"
  );

  const skillTotals = {
    Vocabulary: { total: 0, count: 0 },
    Grammar: { total: 0, count: 0 },
    Reading: { total: 0, count: 0 },
    Listening: { total: 0, count: 0 }
  };

  studentAssessments.forEach((assessment) => {

    (assessment.skill_scores || []).forEach((skill) => {

      if (
        skillTotals[skill.skill] &&
        Number.isFinite(Number(skill.pct))
      ) {
        skillTotals[skill.skill].total += Number(skill.pct);
        skillTotals[skill.skill].count += 1;
      }

    });

  });

  const averageSkills = {};

  Object.keys(skillTotals).forEach((skill) => {

    const item = skillTotals[skill];

    averageSkills[skill] = item.count > 0
      ? Math.round(item.total / item.count)
      : 0;

  });

  setStudentSkillStats(averageSkills);

  console.log("STUDENT SKILL STATS:", averageSkills);
  console.log("ADMIN ASSESSMENTS DATA:", assessmentData);
}

    } catch (error) {
      console.error(
        "Admin assessments error:",
        error
      );

      if (isMounted) {
        setAdminAssessmentsError(
          "Could not load assessment records."
        );
      }

    } finally {
      if (isMounted) {
        setAdminAssessmentsLoading(false);
      }
    }
  }

  loadAdminAssessments();

  return () => {
    isMounted = false;
  };

}, [session?.id, session?.role]);

// Load Assessment Versions for Admin
useEffect(() => {
  let isMounted = true;

  async function loadAssessmentVersions() {
    if (session?.role !== "admin") {
      if (isMounted) {
        setAssessmentVersions([]);
        setAssessmentVersionsLoading(false);
      }
      return;
    }

    setAssessmentVersionsLoading(true);
    setAssessmentVersionsError("");

    try {
      const { data, error } = await supabase
        .from("assessment_versions")
        .select(`
          id,
          version_code,
          title,
          description,
          is_active,
          total_questions,
          duration_minutes,
          created_at
        `)
        .order("created_at", { ascending: false });

      if (error) throw error;

      if (isMounted) {
  setAssessmentVersions(data || []);

  setSelectedQuestionVersionId(
    (previous) =>
      previous ||
      data?.find((version) => version.is_active)?.id ||
      data?.[0]?.id ||
      ""
  );

  console.log(
    "ASSESSMENT VERSIONS:",
    data
  );
}

    } catch (error) {
      console.error(
        "Assessment versions loading error:",
        error
      );

      if (isMounted) {
        setAssessmentVersionsError(
          "Could not load assessment versions."
        );
      }

    } finally {
      if (isMounted) {
        setAssessmentVersionsLoading(false);
      }
    }
  }

  loadAssessmentVersions();

  return () => {
    isMounted = false;
  };

}, [session?.id, session?.role]);
  const answered = answers.filter(
    (answer) => answer !== null
  ).length;

  const progress = Math.round(
    (answered / questions.length) * 100
  );

  /*
    Calculate skill scores dynamically.
  */
  const skillScores = useMemo(() => {
    const groups = {};

    questions.forEach((question, index) => {
      if (!groups[question.skill]) {
        groups[question.skill] = {
          correct: 0,
          total: 0
        };
      }

      groups[question.skill].total += 1;

      if (answers[index] === question.answer) {
        groups[question.skill].correct += 1;
      }
    });

    return Object.entries(groups).map(
      ([skill, value]) => ({
        skill,
        pct: Math.round(
          (value.correct / value.total) * 100
        )
      })
    );
  }, [answers]);

  function navigate(nextPage) {
  setPage(nextPage);
  setAuthError("");
  setMobileMenuOpen(false);

  const sectionIds = {
    home: "inbaf-home",
    about: "inbaf-about",
    levels: "inbaf-levels"
  };

  const targetId = sectionIds[nextPage];

  if (targetId) {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        document.getElementById(targetId)?.scrollIntoView({
          behavior: "smooth",
          block: "start"
        });
      });
    });
  }
}

  function openAuth(mode = "login") {
    setAuthMode(mode);
    setAuthError("");
    setPage("auth");
  }


  async function submitAuth(event) {
    event.preventDefault();
    setAuthError("");

    const email = auth.email.trim().toLowerCase();
    const password = auth.password;

    if (!email || !password) {
      setAuthError("Please enter your email and password.");
      return;
    }

    if (authMode === "register") {
      const name = auth.name.trim();

      if (!name) {
        setAuthError("Please enter your full name.");
        return;
      }

	  if (password.length < 8) {
        setAuthError("Password must be at least 8 characters long.");
        return;
	  }

	  setAuthLoading(true);

      try {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              full_name: name,
              country: auth.country,
              institution: auth.university
            }
          }
        });

        if (error) throw error;

        if (!data.user) {
          setAuthError(
            "Registration could not be completed. Please try again."
          );
          return;
        }

        setAuthError(
          "Registration successful. Please check your email and click the verification link before logging in."
        );

        setAuthMode("login");
        setAuth((previous) => ({
          ...previous,
          password: ""
        }));

        return;
            } catch (error) {
        setAuthError(
          error.message || "Registration failed. Please try again."
        );
        return;
      } finally {
        setAuthLoading(false);
      }
    }

	            const authLoadingStartedAt = Date.now();
    setAuthLoading(true);

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
      });

      if (error) throw error;

      if (!data.user) {
        setAuthError("Login failed. Please try again.");
        return;
      }

      const user = {
        id: data.user.id,
        name:
          data.user.user_metadata?.full_name ||
          data.user.email,
        email: data.user.email,
        country: data.user.user_metadata?.country || "",
        university: data.user.user_metadata?.institution || ""
      };


// 1. Check whether the user profile already exists
const { data: existingProfile, error: profileReadError } =
  await supabase
    .from("profiles")
    .select("id")
    .eq("id", data.user.id)
    .maybeSingle();

if (profileReadError) {
  console.error("Profile lookup error:", profileReadError);

  setAuthError(
    "Your profile could not be loaded. Please try logging in again."
  );

  return;
}

// 2. Create a profile only if it does not exist
if (!existingProfile) {
  const { error: profileInsertError } = await supabase
    .from("profiles")
    .insert({
      id: data.user.id,
      full_name: user.name,
      institution: user.university || null,
      preferred_language: "id"
    });

  if (profileInsertError) {
    console.error("Profile insert error:", profileInsertError);

    setAuthError(
      "Your profile could not be created. Please contact the administrator."
    );

    return;
  }
}

// 3. Continue login
saveSession(user);
setSession(user);
setProfile({
  fullName: user.name || "",
  country: user.country || "",
  university: user.university || ""
});

navigate("dashboard");


if (profileError) {
  console.error("Profile save error:", profileError);

  setAuthError(
    "Your profile could not be loaded. Please try logging in again."
  );

  return;
}

saveSession(user);
setSession(user);
setProfile({
  country: user.country,
  university: user.university
});

navigate("dashboard");
      setProfile({
        country: user.country,
        university: user.university
      });
      navigate("dashboard");
        } catch (error) {
      setAuthError(
        error.message || "Email or password is incorrect."
      );
        } finally {
      const elapsed = Date.now() - authLoadingStartedAt;
      const remaining = 1250 - elapsed;

      if (remaining > 0) {
        await new Promise(resolve =>
          setTimeout(resolve, remaining)
        );
      }

      setAuthLoading(false);
    }
  }

  async function logout() {
    stopListeningAudio();

    try {
      const { error } = await supabase.auth.signOut();

      if (error) {
        throw error;
      }

      localStorage.removeItem("inbaf_session");
      setSession(null);
      setTestStarted(false);
      navigate("home");

    } catch (error) {
      console.error("Logout error:", error);
      alert("Logout failed. Please try again.");
    }
  }

  /*
    Start Placement Test.
  */
  function startTest() {
    setCurrent(0);
    setAnswers(
      Array(questions.length).fill(null)
    );
    setResult(null);
    setTimeLeft(
  (studentAssessmentConfig.duration_minutes || 25) * 60
);
    setTestStarted(false);
    navigate("instructions");
  }

  /*
    Begin actual test after instructions.
  */

function beginTest() {
  setCurrent(0);
  setAnswers(
    Array(questions.length).fill(null)
  );
  setResult(null);

  isSubmittingRef.current = false;

  setTimeLeft(
  (studentAssessmentConfig.duration_minutes || 25) * 60
);
  setTestStartedAt(new Date().toISOString());
  setTestStarted(true);
  navigate("test");
}

  /*
    Automatic countdown.
  */
  useEffect(() => {
    if (
      page !== "test" ||
      !testStarted
    ) {
      return undefined;
    }

    if (timeLeft <= 0) {
      finishTest(true);
      return undefined;
    }

    const timer = setInterval(() => {
      setTimeLeft(
        (previous) => previous - 1
      );
    }, 1000);

    return () => clearInterval(timer);
  }, [page, testStarted, timeLeft]);

  /*
    Play Indonesian synthetic speech using the browser's Text-to-Speech engine.
    Voice availability and naturalness depend on the student's operating system/browser.
  */
  function playListeningAudio(text, level = "A1", questionId) {
    if (!("speechSynthesis" in window) || !("SpeechSynthesisUtterance" in window)) {
      window.alert(
        "Audio playback is not supported by this browser. Please use the latest version of Chrome or Edge."
      );
      return;
    }
	    const playCount = listeningPlayCounts[questionId] || 0;

    if (playCount >= 2) {
      return;
    }

    setListeningPlayCounts((prev) => ({
      ...prev,
      [questionId]: (prev[questionId] || 0) + 1
    }));

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "id-ID";
    utterance.rate = {
      A1: 0.78,
      A2: 0.88,
      B1: 0.98,
      B2: 1.02,
      C1: 1.05,
      C2: 1.08
    }[level] || 0.85;
    utterance.pitch = 1;

    const voices = window.speechSynthesis.getVoices();
    const indonesianVoice = voices.find(
      (voice) => voice.lang && voice.lang.toLowerCase().startsWith("id")
    );
    if (indonesianVoice) {
      utterance.voice = indonesianVoice;
    }

    window.speechSynthesis.speak(utterance);
  }

  function stopListeningAudio() {
  if ("speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }

  if (audioRef.current) {
    audioRef.current.pause();
    audioRef.current.currentTime = 0;
  }
}

  function formatTime(seconds) {
    const minutes = Math.floor(
      seconds / 60
    );

    const remainingSeconds =
      seconds % 60;

    return (
      String(minutes).padStart(2, "0") +
      ":" +
      String(remainingSeconds).padStart(
        2,
        "0"
      )
    );
  }

  /*
    Determine prototype CEFR level.
  */
  function determineLevel(scorePercentage) {
    if (scorePercentage >= 95) {
      return "C2";
    }

    if (scorePercentage >= 85) {
      return "C1";
    }

    if (scorePercentage >= 75) {
      return "B2";
    }

    if (scorePercentage >= 60) {
      return "B1";
    }

    if (scorePercentage >= 40) {
      return "A2";
    }

    return "A1";
  }

  /*
    Finish assessment.
  */


async function finishTest(autoSubmitted = false) {
  if (isSubmittingRef.current) {
    console.log("SUBMISSION BLOCKED: Already submitting.");
    return;
  }

  if (!session?.id) {
    setAuthError("Please log in before submitting your test.");
    navigate("auth");
    return;
  }

  isSubmittingRef.current = true;

  try {
    const { data: version, error: versionError } =
      await supabase
        .from("assessment_versions")
        .select("id")
        .eq("is_active", true)
        .single();

    if (versionError) throw versionError;

    const startedAt =
      testStartedAt || new Date().toISOString();

    // Prepare student answers for server-side scoring
	console.log(
  "QUESTIONS STATE DETAIL:",
  questions.map((question) => ({
    id: question.id,
    dbId: question.dbId,
    question: question.q
  }))
);

console.log(
  "QUESTIONS STATE JSON:",
  JSON.stringify(questions, null, 2)
);

    const answerPayload = questions.map((question, index) => ({
      question_id: String(question.dbId),
      answer_value:
        answers[index] === null
          ? null
          : answers[index]
    }));
	console.log(
  "SUBMIT QUESTION IDS:",
  answerPayload.map((item) => item.question_id)
);

console.log(
  "DUPLICATE QUESTION IDS:",
  answerPayload
    .map((item) => item.question_id)
    .filter((id, index, arr) => arr.indexOf(id) !== index)
);
console.log(
  "QUESTION IDS DETAIL:",
  JSON.stringify(answerPayload.map((item) => item.question_id))
);

    // Submit answers to Supabase RPC
    const { data: resultData, error: submitError } =
      await supabase.rpc("submit_inbaf_assessment_validated", {
        p_assessment_version_id: version.id,
        p_answers: answerPayload,
        p_started_at: startedAt,
        p_auto_submitted: autoSubmitted
      });

    if (submitError) throw submitError;

    // Use scoring results calculated by Supabase
    const assessment = {
      id: resultData.assessment_id,
      userId: session.id,
      date: new Date().toLocaleDateString(),
      score: resultData.correct_answers,
      total: resultData.total_questions,
      pct: resultData.score,
      level: resultData.assigned_level,
      autoSubmitted,
      skills: resultData.skill_scores || []
    };

    setResult(assessment);
    setTestStarted(false);
    navigate("result");

  } catch (error) {
    console.error("Assessment submission error:", error);

    isSubmittingRef.current = false;

    setAuthError(
      error.message ||
      "We could not save your test results. Please try again."
    );
  }
}


async function saveProfile(event) {
  event.preventDefault();

  try {
    const fullName = profile.fullName.trim();

    if (!fullName) {
      alert("Full name cannot be empty.");
      return;
    }

    // Update Supabase profile
    const { error: profileError } = await supabase
      .from("profiles")
      .update({
        full_name: fullName,
        institution: profile.university || null
      })
      .eq("id", session.id);

    if (profileError) throw profileError;

    // Update Supabase Auth metadata
    const { error: authError } = await supabase.auth.updateUser({
      data: {
        full_name: fullName,
        institution: profile.university || "",
        country: profile.country || ""
      }
    });

    if (authError) throw authError;

    // Update local session
    const updated = {
      ...session,
      name: fullName,
      country: profile.country,
      university: profile.university
    };

    saveSession(updated);
    setSession(updated);

    alert("Profile updated successfully.");

    navigate("dashboard");

  } catch (error) {
    console.error("Save profile error:", error);
    alert("Could not update profile: " + error.message);
  }
}

  /*
    Navigation
  */

  const Nav = () => (
    <header className="topbar">
      <div
        className="brand"
        onClick={() =>
          navigate(
            session
              ? "dashboard"
              : "home"
          )
        }
      >
        <img
          src="/edumark/inbaf-logo.png"
          alt="Asesmen Bahasa Indonesia INBAF"
          className="brand-logo"
        />
      </div>

            <button
        type="button"
        className="mobile-menu-toggle"
        aria-label={mobileMenuOpen ? "Tutup menu" : "Buka menu"}
        aria-expanded={mobileMenuOpen}
        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
      >
        <span></span>
        <span></span>
        <span></span>
      </button>

      <nav
        className={mobileMenuOpen ? "mobile-open" : ""}
        onClick={() => setMobileMenuOpen(false)}
      >
        {!session ? (
          <>
            <button
  className={page === "home" ? "active" : ""}
  onClick={() => navigate("home")}
>
  Beranda
</button>

            <button
  className={page === "about" ? "active" : ""}
  onClick={() => navigate("about")}
>
  Tentang
</button>

            <button
  className={page === "levels" ? "active" : ""}
  onClick={() => navigate("levels")}
>
  Level Kemahiran
</button>

                        <button
  className={page === "contact" ? "active" : ""}
  onClick={() => {
    setMobileMenuOpen(false);
    document.getElementById("inbaf-contact")?.scrollIntoView({
      behavior: "smooth"
    });
  }}
>
  Kontak
</button>
          </>
        ) : (
          <>
            <button
  className={page === "dashboard" ? "active" : ""}
  onClick={() => navigate("dashboard")}
>
  Dasbor
</button>

            <button
  className={page === "profile" ? "active" : ""}
  onClick={() => navigate("profile")}
>
  Profil
</button>

            {session.role !== "admin" && (
  <button
    className={`nav-primary ${page === "test" ? "active" : ""}`}
    onClick={startTest}
  >
    Tes Kemahiran
  </button>
)}

            <button
              className="avatar"
              onClick={logout}
            >
              {session.name?.charAt(0).toUpperCase()}{" "}
              Keluar
            </button>
          </>
        )}
      </nav>
    </header>
  );


  // Save Assessment Version
async function saveAssessmentVersion() {
  if (session?.role !== "admin") {
    setAssessmentVersionsError("Admin access required.");
    return;
  }

  if (
    !versionForm.version_code.trim() ||
    !versionForm.title.trim()
  ) {
    setAssessmentVersionsError(
      "Version code and title are required."
    );
    return;
  }

  const totalQuestions = Number(versionForm.total_questions);
  const durationMinutes = Number(versionForm.duration_minutes);

  if (
    !Number.isInteger(totalQuestions) ||
    totalQuestions < 1 ||
    !Number.isInteger(durationMinutes) ||
    durationMinutes < 1
  ) {
    setAssessmentVersionsError(
      "Questions and duration must be positive whole numbers."
    );
    return;
  }

  setVersionFormLoading(true);
  setAssessmentVersionsError("");
  setAssessmentVersionsMessage("");

  try {
    const versionData = {
      version_code: versionForm.version_code.trim(),
      title: versionForm.title.trim(),
      description: versionForm.description.trim() || null,
      total_questions: totalQuestions,
      duration_minutes: durationMinutes
    };

    if (editingVersionId) {
      const { data, error } = await supabase
        .from("assessment_versions")
        .update(versionData)
        .eq("id", editingVersionId)
        .select()
        .single();

      if (error) throw error;

      setAssessmentVersions((previous) =>
        previous.map((version) =>
          version.id === editingVersionId
            ? data
            : version
        )
      );

      setAssessmentVersionsMessage(
        "Assessment version updated successfully."
      );

    } else {
      const { data, error } = await supabase
        .from("assessment_versions")
        .insert({
          ...versionData,
          is_active: false
        })
        .select()
        .single();

      if (error) throw error;

      setAssessmentVersions((previous) => [
        data,
        ...previous
      ]);

      setAssessmentVersionsMessage(
        "New assessment version created successfully."
      );
    }

    setShowVersionForm(false);
    setEditingVersionId(null);

    setVersionForm({
      version_code: "",
      title: "",
      description: "",
      total_questions: 20,
      duration_minutes: 25
    });

  } catch (error) {
    console.error(
      "Save assessment version error:",
      error
    );

    setAssessmentVersionsError(
      error.message || "Could not save assessment version."
    );

  } finally {
    setVersionFormLoading(false);
  }
}

// Open New Assessment Version Form
function openNewVersionForm() {
  setEditingVersionId(null);

  setVersionForm({
    version_code: "",
    title: "",
    description: "",
    total_questions: 20,
    duration_minutes: 25
  });

  setAssessmentVersionsError("");
  setAssessmentVersionsMessage("");
  setShowVersionForm(true);
}

// Open Edit Assessment Version Form
function openEditVersionForm(version) {
  setEditingVersionId(version.id);

  setVersionForm({
    version_code: version.version_code || "",
    title: version.title || "",
    description: version.description || "",
    total_questions: version.total_questions ?? 20,
    duration_minutes: version.duration_minutes ?? 25
  });

  setAssessmentVersionsError("");
  setAssessmentVersionsMessage("");
  setShowVersionForm(true);
}
// Activate Assessment Version
async function activateAssessmentVersion(versionId) {
  if (session?.role !== "admin") {
    setAssessmentVersionsError("Admin access required.");
    return;
  }

  setAssessmentVersionsError("");
  setAssessmentVersionsMessage("");

  try {
    const { data, error } = await supabase.rpc(
      "activate_assessment_version",
      {
        p_version_id: versionId
      }
    );

    if (error) throw error;

    setAssessmentVersions((previous) =>
      previous.map((version) => ({
        ...version,
        is_active: version.id === versionId
      }))
    );

    setAssessmentVersionsMessage(
      data?.message ||
      "Assessment version activated successfully."
    );

  } catch (error) {
    console.error(
      "Activate assessment version error:",
      error
    );

    setAssessmentVersionsError(
      error.message ||
      "Could not activate assessment version."
    );
  }
}
return (
    <div className="app">

      <Nav />
            {(authLoading ||
        (page === "dashboard" &&
          session?.id &&
          (roleLoading ||
            (session?.role === "student" && resultsLoading) ||
            (session?.role === "admin" &&
              (adminStatsLoading ||
                adminUsersLoading ||
                adminAssessmentsLoading ||
                 assessmentVersionsLoading))))) && (
        <div className="dashboard-loading">
          <div className="dashboard-loading-card">
            <img
              src="/edumark/inbaf-logo.png"
              alt="INBAF"
              className="dashboard-loading-logo"
            />
			<div className="dashboard-loading-bar">
  <div className="dashboard-loading-progress"></div>
</div>
          </div>
        </div>
      )}

      <main>

        {/* =========================
            HOME - HERO SECTION
        ========================= */}
        {["home", "about", "levels"].includes(page) && (
          <section className="hero" id="inbaf-home">

            <div>

              <span className="eyebrow">
                UNTUK MAHASISWA INTERNASIONAL
              </span>

              <h1>
                Kenali tingkat kemahiran
                <br />
                <span>
                  Bahasa Indonesia Anda.
                </span>
              </h1>

              <p>
                INBAF membantu mahasiswa internasional
                mengenali tingkat kemahiran Bahasa Indonesia,
                memantau perkembangan, dan menentukan
                kebutuhan pembelajaran mereka.
              </p>

              <div className="hero-actions">

                <button
                  className="btn primary"
                  onClick={() => openAuth("register")}
                >
                  Buat Akun
                </button>

                <button
                  className="btn secondary"
                  onClick={() => openAuth("login")}
                >
                  Masuk
                </button>

              </div>

              <div className="trust-row">
                <span>
                  ✓ Berorientasi Akademik
                </span>

                <span>
                  ✓ Pemetaan Tingkat A1–C2
                </span>

                <span>
                  ✓ Dasbor Mahasiswa
                </span>
              </div>

            </div>

            <div className="hero-illustration">
              <img
                src="/edumark/banner/hero-inbaf.png"
                alt="Ilustrasi asesmen Bahasa Indonesia INBAF"
              />
            </div>

          </section>
        )}


{/* =========================
    HOME - TENTANG INBAF
========================= */}
{["home", "about", "levels"].includes(page) && (
  <section className="home-about content" id="inbaf-about">

    <span className="eyebrow">
      TENTANG INBAF
    </span>

    <h2>
      Kenali Kemampuan Bahasa Indonesia
      Anda dengan Lebih Mudah.
    </h2>

    <p className="lead">
      INBAF merupakan platform asesmen penempatan
      kemampuan Bahasa Indonesia berbasis digital
      yang dirancang untuk membantu mahasiswa
      internasional mengetahui tingkat kemahiran
      berbahasa Indonesia serta memahami kebutuhan
      pembelajaran mereka.
    </p>

    <div className="cards three">

      <article>
        <b>Akun Mahasiswa</b>
        <p>
          Buat akun pribadi, lengkapi profil,
          dan akses riwayat hasil asesmen
          Bahasa Indonesia Anda.
        </p>
      </article>

      <article>
        <b>Sistem Asesmen</b>
        <p>
          Kerjakan tes penempatan Bahasa Indonesia
          yang terstruktur dan mencakup empat
          keterampilan berbahasa.
        </p>
      </article>

      <article>
        <b>Dasbor Mahasiswa</b>
        <p>
          Lihat hasil asesmen, tingkat kemahiran
          Bahasa Indonesia, dan riwayat
          perkembangan hasil tes Anda.
        </p>
      </article>

    </div>

  </section>
)}

        {/* =========================
            HOME - INDONESIAN LEVELS
        ========================= */}

        {["home", "about", "levels"].includes(page) && (
          <section className="home-levels content">

            <span className="eyebrow">
              TINGKAT KEMAHIRAN BAHASA INDONESIA
            </span>

            <h2>
              Kenali kemampuan Anda.
              Kembangkan potensi Anda.
            </h2>

            <p className="lead">
              Jelajahi enam tingkat kemahiran untuk
              memahami kemampuan Bahasa Indonesia
              Anda saat ini dan menentukan tujuan
              pembelajaran selanjutnya.
            </p>

            <div className="cards three">

              <article>
                <b>A1 – Pemula</b>
                <p>
                  Memahami dan menggunakan ungkapan
                  dasar dalam kehidupan sehari-hari.
                </p>
              </article>

              <article>
                <b>A2 – Dasar</b>
                <p>
                  Berkomunikasi dalam situasi
                  sederhana dan sudah dikenal.
                </p>
              </article>

              <article>
                <b>B1 – Menengah</b>
                <p>
                  Memahami topik yang sudah dikenal
                  dan berkomunikasi dalam kehidupan
                  sehari-hari.
                </p>
              </article>

              <article>
                <b>B2 – Menengah Atas</b>
                <p>
                  Berkomunikasi dengan lebih lancar
                  dan mandiri dalam berbagai situasi.
                </p>
              </article>

              <article>
                <b>C1 – Mahir</b>
                <p>
                  Memahami teks kompleks dan
                  mengungkapkan gagasan dengan lancar
                  dalam berbagai konteks.
                </p>
              </article>

              <article>
                <b>C2 – Sangat Mahir</b>
                <p>
                  Menunjukkan kemahiran berbahasa
                  yang sangat tinggi dengan penggunaan
                  bahasa yang fleksibel dan tepat.
                </p>
              </article>

            </div>

            <p className="note">
              Catatan: Tingkat A1–C2 digunakan sebagai
              kerangka acuan dalam prototipe INBAF.
              Hasil pemetaan tingkat kemahiran belum
              divalidasi sebagai kesetaraan resmi
              dengan CEFR.
            </p>

          </section>
        )}



        {/* =========================
            AUTH
        ========================= */}
		        {/* =========================
            HOME - TENTANG INBAF
        ========================= */}

        {/* =========================
            HOME - TENTANG INBAF
        ========================= */}
        {page === "home" && (
          <section className="home-about content">

            <span className="eyebrow">
              MENGENAL INBAF
            </span>

            <h2>
              Kenali kemampuan Bahasa Indonesia Anda

			  dengan lebih mudah.
            </h2>

            <p className="lead">
              INBAF merupakan platform asesmen penempatan
              Bahasa Indonesia berbasis digital yang
              dirancang untuk membantu mahasiswa
              internasional mengetahui tingkat kemahiran
              serta memahami kebutuhan pembelajaran mereka.
            </p>

            <div className="cards three">

              <article>
                <b>Akun Mahasiswa</b>
                <p>
                  Buat akun pribadi, lengkapi profil,
                  dan akses riwayat hasil asesmen
                  Bahasa Indonesia Anda.
                </p>
              </article>

              <article>
                <b>Asesmen Bahasa Indonesia</b>
                <p>
                  Ikuti tes penempatan terstruktur
                  yang mencakup empat keterampilan
                  berbahasa.
                </p>
              </article>

              <article>
                <b>Dasbor Mahasiswa</b>
                <p>
                  Lihat hasil asesmen, tingkat
                  kemahiran, dan perkembangan
                  kemampuan Bahasa Indonesia Anda.
                </p>
              </article>

            </div>

          </section>
        )}

        {/* =========================
            HOME - CARA KERJA INBAF
        ========================= */}
        {page === "home" && (
          <section className="home-process content">

            <span className="eyebrow">
              CARA KERJA INBAF
            </span>

            <h2>
              Mulai perjalanan belajar Bahasa Indonesia
              melalui tiga langkah mudah.
            </h2>

            <p className="lead">
              Kenali tingkat kemahiran Bahasa Indonesia
              Anda melalui proses asesmen yang sederhana.
              Ikuti tiga langkah berikut untuk memulai.
            </p>

            <div className="cards three">

              <article>
                <span className="process-number">
                  01
                </span>

                <h3>Buat Akun Mahasiswa</h3>

                <p>
                  Daftarkan diri dan lengkapi profil
                  untuk mengakses layanan asesmen INBAF.
                </p>
              </article>

              <article>
                <span className="process-number">
                  02
                </span>

                <h3>Ikuti Tes Penempatan</h3>

                <p>
                  Kerjakan asesmen yang mencakup
                  kosakata, tata bahasa, membaca,
                  dan menyimak.
                </p>
              </article>

              <article>
                <span className="process-number">
                  03
                </span>

                <h3>Lihat Hasil Asesmen</h3>

                <p>
                  Pelajari skor dan estimasi tingkat
                  kemahiran Bahasa Indonesia Anda.
                </p>
              </article>

            </div>

          </section>
        )}

        {/* =========================
            HOME - FITUR ASESMEN
        ========================= */}
        {page === "home" && (
          <section className="home-features content">

            <span className="eyebrow">
              KOMPONEN ASESMEN
            </span>

            <h2>
              Empat keterampilan untuk mengukur
              kemahiran berbahasa Indonesia.
            </h2>

            <p className="lead">
              INBAF mengukur kemampuan Bahasa Indonesia
              melalui empat komponen asesmen yang
              mencakup pemahaman bahasa tulis dan lisan.
            </p>

            <div className="cards three">

              <article>
                <h3>Kosakata</h3>
                <p>
                  Mengukur pemahaman terhadap kosakata
                  Bahasa Indonesia, makna kata,
                  dan penggunaannya sesuai konteks.
                </p>
              </article>

              <article>
                <h3>Tata Bahasa</h3>
                <p>
                  Mengukur pemahaman terhadap kaidah,
                  pola kalimat, dan struktur
                  tata bahasa Indonesia.
                </p>
              </article>

              <article>
                <h3>Membaca</h3>
                <p>
                  Mengukur kemampuan memahami informasi,
                  gagasan utama, dan berbagai teks
                  berbahasa Indonesia.
                </p>
              </article>

              <article>
                <h3>Menyimak</h3>
                <p>
                  Mengukur kemampuan memahami informasi
                  dan pesan yang disampaikan secara lisan
                  dalam Bahasa Indonesia.
                </p>
              </article>

            </div>

          </section>
        )}

                {/* =========================
            HOME - TINGKAT KEMAHIRAN
        ========================= */}
        {page === "home" && (
          <section className="home-levels content">

            <span className="eyebrow">
              TINGKAT KEMAHIRAN
            </span>

            <h2>
              Kenali tingkat kemahiran
              bahasa Indonesia Anda.
            </h2>

            <p className="lead">
              INBAF menggunakan enam tingkat
              kemahiran sebagai acuan dalam
              asesmen penempatan bahasa
              Indonesia.
            </p>

            <div className="level-grid">

              {levels.map((level) => {

                const levelTranslations = {
                  A1: {
                    title: "Pemula",
                    description:
                      "Memahami kosakata dasar, salam, dan ungkapan sederhana dalam kehidupan sehari-hari."
                  },
                  A2: {
                    title: "Dasar",
                    description:
                      "Mampu berkomunikasi secara sederhana mengenai topik yang dikenal dan kegiatan rutin."
                  },
                  B1: {
                    title: "Menengah",
                    description:
                      "Mampu menghadapi situasi sehari-hari dan akademik yang sudah dikenal."
                  },
                  B2: {
                    title: "Menengah Atas",
                    description:
                      "Mampu memahami dan berkomunikasi secara lebih mandiri dalam berbagai situasi."
                  },
                  C1: {
                    title: "Mahir",
                    description:
                      "Mampu menggunakan bahasa Indonesia secara efektif dalam konteks akademik dan profesional."
                  },
                  C2: {
                    title: "Sangat Mahir",
                    description:
                      "Mampu menggunakan bahasa secara sangat lancar, fleksibel, dan tepat."
                  }
                };

                const translated =
                  levelTranslations[level[0]];

                return (
                  <article
                    className="level-card"
                    key={level[0]}
                  >

                    <div className="level-badge">
                      {level[0]}
                    </div>

                    <h3>
                      {translated
                        ? translated.title
                        : level[1]}
                    </h3>

                    <p>
                      {translated
                        ? translated.description
                        : level[2]}
                    </p>

                  </article>
                );
              })}

            </div>

            <p className="level-disclaimer">
  Catatan: Kerangka tingkat A1–C2 saat ini
  digunakan sebagai acuan prototipe dan
  belum divalidasi sebagai standar
  kesetaraan resmi dengan CEFR.
</p>

            <button
              className="btn secondary"
              onClick={() => navigate("levels")}
            >
              Lihat Penjelasan Tingkat Kemahiran
            </button>

          </section>
        )}


{page === "auth" && (
  <section className="auth-page">


  <div className="auth-layout">

    {/* PANEL INFORMASI */}
    <div className="auth-intro">

      <span className="auth-brand">
        INBAF
      </span>

      <span className="auth-intro-label">
        ASESMEN BAHASA INDONESIA
      </span>

      <h2>
        Kenali Potensi Bahasa Indonesia Anda.
      </h2>

      <p>
        Platform asesmen digital untuk membantu
        mahasiswa internasional mengenali tingkat
        kemahiran Bahasa Indonesia dan menentukan
        langkah pembelajaran selanjutnya.
      </p>

      <div className="auth-benefits">

        <div>
          <span>01</span>
          <p>Asesmen kemampuan Bahasa Indonesia</p>
        </div>

        <div>
          <span>02</span>
          <p>Hasil dan tingkat kemahiran terukur</p>
        </div>

        <div>
          <span>03</span>
          <p>Riwayat asesmen dalam satu akun</p>
        </div>

      </div>

      <div className="auth-intro-footer">
        Platform Asesmen Bahasa Indonesia
      </div>

    </div>

    {/* FORM LOGIN DAN REGISTRASI */}
    <div className="auth-card">

      <div className="auth-heading">

        <span className="eyebrow">
          {authMode === "login"
            ? "PORTAL MAHASISWA"
            : "PENDAFTARAN MAHASISWA"}
        </span>

        <h2>
          {authMode === "login"
            ? "Selamat Datang Kembali."
            : "Buat Akun INBAF Anda."}
        </h2>

        <p>
          {authMode === "login"
            ? "Masuk untuk mengakses dasbor dan hasil asesmen Bahasa Indonesia Anda."
            : "Daftarkan diri Anda sebagai mahasiswa internasional untuk memulai asesmen Bahasa Indonesia."}
        </p>

      </div>

      <div className="auth-tabs">

        <button
          type="button"
          className={
            authMode === "login"
              ? "active"
              : ""
          }
          onClick={() => setAuthMode("login")}
        >
          Masuk
        </button>

        <button
          type="button"
          className={
            authMode === "register"
              ? "active"
              : ""
          }
          onClick={() => setAuthMode("register")}
        >
          Daftar Akun
        </button>

      </div>

      <form
        onSubmit={submitAuth}
        className="form"
      >

        {authMode === "register" && (
          <>
            <label>
              Nama Lengkap

              <input
                value={auth.name}
                onChange={(event) =>
                  setAuth({
                    ...auth,
                    name: event.target.value
                  })
                }
                placeholder="Masukkan nama lengkap"
              />
            </label>

            <div className="two">

              <label>
                Negara Asal

                <input
                  value={auth.country}
                  onChange={(event) =>
                    setAuth({
                      ...auth,
                      country: event.target.value
                    })
                  }
                  placeholder="Contoh: Filipina"
                />
              </label>

              <label>
                Universitas

                <input
                  value={auth.university}
                  onChange={(event) =>
                    setAuth({
                      ...auth,
                      university: event.target.value
                    })
                  }
                  placeholder="Nama universitas"
                />
              </label>

            </div>
          </>
        )}

        <label>
          Alamat Email

          <input
            type="email"
            value={auth.email}
            onChange={(event) =>
              setAuth({
                ...auth,
                email: event.target.value
              })
            }
            placeholder="nama@email.com"
          />
        </label>

        <label>
          Kata Sandi

          <input
            type="password"
            value={auth.password}
            onChange={(event) =>
              setAuth({
                ...auth,
                password: event.target.value
              })
            }
            placeholder="Masukkan kata sandi"
          />
        </label>

        {authError && (
          <div className="error">
            {authError}
          </div>
        )}

                <button
          className="btn primary full"
          type="submit"
          disabled={authLoading}
        >
          {authMode === "login"
            ? "Masuk ke INBAF"
            : "Buat Akun"}
        </button>

      </form>

      <p className="auth-switch">

        {authMode === "login"
          ? "Belum memiliki akun?"
          : "Sudah memiliki akun?"}

        {" "}

        <button
          type="button"
          onClick={() =>
            setAuthMode(
              authMode === "login"
                ? "register"
                : "login"
            )
          }
        >
          {authMode === "login"
            ? "Daftar sekarang"
            : "Masuk di sini"}
        </button>

      </p>

      <small className="demo-note">
        INBAF | Sistem Asesmen Bahasa Indonesia
        berbasis digital.
      </small>

          </div>

    </div>

  </section>
)}



{/* =========================
    ADMIN DASHBOARD
========================= */}
{page === "dashboard" &&
  session?.role === "admin" && (
    <section className="dashboard content admin-dashboard">

<div className="admin-layout">

  <aside className="admin-sidebar">

    <nav className="admin-sidebar-nav">

      <a
  href="#admin-overview"
  className={activeAdminSection === "admin-overview" ? "active" : ""}
>
        <span>01</span>
        Ringkasan
      </a>

      <a href="#admin-performance" className={activeAdminSection === "admin-performance" ? "active" : ""}>
        <span>02</span>
        Performa Mahasiswa
      </a>

      <a
  href="#admin-cefr"
  className={activeAdminSection === "admin-cefr" ? "active" : ""}
  onClick={() => setActiveAdminSection("admin-cefr")}
>
        <span>03</span>
        Distribusi Level CEFR
      </a>

      <a href="#admin-users" className={activeAdminSection === "admin-users" ? "active" : ""}>
        <span>04</span>
        Manajemen Pengguna
      </a>

      <a href="#admin-questions" className={activeAdminSection === "admin-questions" ? "active" : ""}>
        <span>05</span>
        Bank Soal
      </a>

      <a href="#admin-monitoring" className={activeAdminSection === "admin-monitoring" ? "active" : ""}>
        <span>06</span>
        Monitoring Asesmen
      </a>

      <a
  href="#admin-versions"
  className={activeAdminSection === "admin-versions" ? "active" : ""}
  onClick={() => setActiveAdminSection("admin-versions")}
>
        <span>07</span>
        Versi Asesmen
      </a>

    </nav>

  </aside>

  <div className="admin-main">

      <div className="dash-head" id="admin-overview">
        <div>
          <span className="eyebrow">
            PANEL ADMINISTRATOR INBAF
          </span>

          <h2>
            Selamat datang, {session.name}.
          </h2>

          <p className="lead">
            Kelola pengguna, asesmen, dan aktivitas platform INBAF.
          </p>
        </div>
      </div>

      {/* ADMIN STATISTICS */}
      <div className="stats">

        <div>
          <span>Total Pengguna</span>
          <b>
            {adminStatsLoading
              ? "..."
              : adminStats.totalUsers}
          </b>
          <small>Akun terdaftar</small>
        </div>

        <div>
          <span>Mahasiswa</span>
          <b>
            {adminStatsLoading
              ? "..."
              : adminStats.totalStudents}
          </b>
          <small>Akun mahasiswa</small>
        </div>

        <div>
          <span>Asesmen</span>
          <b>
            {adminStatsLoading
              ? "..."
              : adminStats.totalAssessments}
          </b>
          <small>Seluruh asesmen</small>
        </div>

        <div>
          <span>Tes Selesai</span>
          <b>
            {adminStatsLoading
              ? "..."
              : adminStats.completedAssessments}
          </b>
          <small>Berhasil diselesaikan</small>
        </div>

      </div>

      {adminStatsError && (
        <p className="error">
          {adminStatsError}
        </p>
      )}

{/* STUDENT PERFORMANCE ANALYTICS */}
<div className="panel" id="admin-performance">

  <div className="panel-head">
    <h3>Analisis Performa Mahasiswa</h3>
    <span>Rata-rata nilai berdasarkan keterampilan</span>
  </div>

  {Object.entries(studentSkillStats).map(([skill, average]) => (

    <div key={skill} style={{ marginBottom: "18px" }}>

      <div style={{
        display: "flex",
        justifyContent: "space-between",
        marginBottom: "6px"
      }}>
        <strong>
  {{
    Vocabulary: "Kosakata",
    Grammar: "Tata Bahasa",
    Reading: "Membaca",
    Listening: "Menyimak"
  }[skill] || skill}
</strong>
        <span>{average}%</span>
      </div>

      <div style={{
        width: "100%",
        height: "14px",
        background: "#e5e7eb",
        borderRadius: "10px",
        overflow: "hidden"
      }}>
        <div style={{
          width: `${average}%`,
          height: "100%",
          background: "#0891b2",
          borderRadius: "10px"
        }} />
      </div>

    </div>

  ))}

  {adminAssessments.filter(
    (assessment) => assessment.userRole === "student"
  ).length === 0 && (
    <p>Belum tersedia data asesmen mahasiswa.</p>
  )}

</div>

{/* CEFR LEVEL DISTRIBUTION */}
<div className="panel" id="admin-cefr">

  <div className="panel-head">
    <h3>Distribusi Level CEFR</h3>
    <span>Hasil asesmen berdasarkan level</span>
  </div>

  {/* FILTER BUTTONS */}
  <div style={{
    display: "flex",
    gap: "10px",
    marginBottom: "20px"
  }}>
    <button
      onClick={() => setCefrFilter("all")}
      style={{
        padding: "8px 16px",
        borderRadius: "6px",
        border: "1px solid #2563eb",
        background: cefrFilter === "all" ? "#2563eb" : "white",
        color: cefrFilter === "all" ? "white" : "#2563eb",
        cursor: "pointer"
      }}
    >
      Semua Pengguna
    </button>

    <button
      onClick={() => setCefrFilter("students")}
      style={{
        padding: "8px 16px",
        borderRadius: "6px",
        border: "1px solid #2563eb",
        background: cefrFilter === "students" ? "#2563eb" : "white",
        color: cefrFilter === "students" ? "white" : "#2563eb",
        cursor: "pointer"
      }}
    >
      Khusus Mahasiswa
    </button>
  </div>

  {/* FILTERED DATA */}
  {(() => {
    const filteredAssessments = adminAssessments.filter(
      (assessment) =>
        cefrFilter === "all" ||
        assessment.userRole === "student"
    );

    return (
      <>
        {["A1", "A2", "B1", "B2", "C1", "C2"].map((level) => {

          const count = filteredAssessments.filter(
            (assessment) => assessment.assigned_level === level
          ).length;

          const percentage = filteredAssessments.length > 0
            ? (count / filteredAssessments.length) * 100
            : 0;

          return (
            <div key={level} style={{ marginBottom: "18px" }}>

              <div style={{
                display: "flex",
                justifyContent: "space-between",
                marginBottom: "6px"
              }}>
                <strong>{level}</strong>
                <span>{count} asesmen</span>
              </div>

              <div style={{
                width: "100%",
                height: "12px",
                background: "#e5e7eb",
                borderRadius: "10px",
                overflow: "hidden"
              }}>
                <div style={{
                  width: `${percentage}%`,
                  height: "100%",
                  background: "#2563eb",
                  borderRadius: "10px"
                }} />
              </div>

            </div>
          );
        })}

        {filteredAssessments.length === 0 && (
          <p>Belum tersedia data asesmen.</p>
        )}
      </>
    );
  })()}

</div>



{/* USER MANAGEMENT */}
<div className="panel" id="admin-users">

  <div className="panel-head">
    <h3>Manajemen Pengguna</h3>
    <span>
      {adminUsers.length} pengguna terdaftar
    </span>
  </div>

  {adminUsersLoading && (
    <p>Memuat data pengguna...</p>
  )}

  {adminUsersError && (
    <p className="error">
      {adminUsersError}
    </p>
  )}

  {!adminUsersLoading && !adminUsersError && (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Nama</th>
            <th>Institusi</th>
            <th>Peran</th>
            <th>Tanggal Terdaftar</th>
          </tr>
        </thead>

        <tbody>
          {adminUsers.length === 0 ? (
            <tr>
              <td colSpan="4">
                Belum ada pengguna terdaftar.
              </td>
            </tr>
          ) : (
            adminUsers.map((user) => (
              <tr key={user.id}>
                <td>
                  <strong>
                    {user.full_name || "Pengguna Tanpa Nama"}
                  </strong>
                </td>

                <td>
                  {user.institution || "-"}
                </td>

                <td>
                  <span className="role-label">
  {user.role === "student"
    ? "Mahasiswa"
    : user.role === "admin"
      ? "Administrator"
      : user.role}
</span>
                </td>

                <td>
                  {user.created_at
                    ? new Date(user.created_at).toLocaleDateString("en-GB")
                    : "-"}
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  )}

</div>

{/* QUESTION BANK MANAGEMENT */}
<div className="panel" id="admin-questions">

<div className="panel-head">
  <h3>Manajemen Bank Soal</h3>

  <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>

  <select
    value={selectedQuestionVersionId}
    onChange={(e) =>
      setSelectedQuestionVersionId(e.target.value)
    }
  >
    {assessmentVersions.map((version) => (
      <option
        key={version.id}
        value={version.id}
      >
        {version.version_code}
        {version.is_active ? " (Aktif)" : ""}
      </option>
    ))}
  </select>

  <span>
    {adminQuestions.length} soal
  </span>

  <button onClick={() => setShowAddQuestion(true)}>
    + Tambah Soal
  </button>

</div>
</div>
  {/* QUESTION DETAILS */}
{selectedQuestion && (
  <div className="panel" style={{ marginTop: "16px" }}>

    <div className="panel-head">
  <h3>Detail Soal</h3>

  <div style={{ display: "flex", gap: "8px" }}>
    <button
      onClick={() => handleOpenEditQuestion(selectedQuestion)}
    >
      Edit Soal
    </button>


<button
  onClick={() =>
    selectedQuestion.is_active
      ? handleDeactivateQuestion(selectedQuestion)
      : handleActivateQuestion(selectedQuestion)
  }
>
  {selectedQuestion.is_active
    ? "Nonaktifkan"
    : "Aktifkan"}
</button>


    <button onClick={() => setSelectedQuestion(null)}>
      Tutup
    </button>
  </div>
</div>

    <p>
      <strong>Nomor Soal:</strong>{" "}
      {selectedQuestion.question_number}
    </p>

    <p>
      <strong>Keterampilan:</strong> {selectedQuestion.skill}
    </p>

    <p>
      <strong>Level:</strong> {selectedQuestion.level}
    </p>

    <h4>Soal</h4>
    <p>{selectedQuestion.question_text}</p>

    {selectedQuestion.passage && (
      <>
        <h4>Teks Bacaan</h4>
        <p>{selectedQuestion.passage}</p>
      </>
    )}

    {selectedQuestion.skill === "Listening" && (
      <>
        <h4>Materi Menyimak</h4>

        <p>
          <strong>Mode:</strong>{" "}
          {selectedQuestion.listening_mode === "tts"
            ? "Teks ke Suara (TTS)"
            : "Audio yang Diunggah"}
        </p>

        <p>{selectedQuestion.listening_text}</p>

        {selectedQuestion.audio_path && (
          <p>
            <strong>Lokasi File Audio:</strong>{" "}
            {selectedQuestion.audio_path}
          </p>
        )}
      </>
    )}

    <h4>Pilihan Jawaban</h4>

    {selectedQuestion.question_options?.length > 0 ? (
      <ol>
        {selectedQuestion.question_options.map((option) => (
          <li
            key={option.option_number}
            style={{ marginBottom: "8px" }}
          >
            {option.option_text}

            {option.option_number ===
              selectedQuestion.question_answer_keys?.[0]?.correct_option && (
              <strong style={{ marginLeft: "8px" }}>
               Jawaban Benar
              </strong>
            )}
          </li>
        ))}
      </ol>
    ) : (
      <p>Belum ada pilihan jawaban.</p>
    )}

    <p>
      <strong>Status:</strong>{" "}
      {selectedQuestion.is_active ? "Aktif" : "Tidak Aktif"}
    </p>

  </div>
)}
{/* EDIT QUESTION FORM */}
{showEditQuestion && editingQuestion && (
  <div className="panel" style={{ marginTop: "16px" }}>

    <div className="panel-head">
      <h3>Edit Soal Nomor {editingQuestion.question_number}</h3>

      <button
        onClick={() => {
          setShowEditQuestion(false);
          setEditingQuestion(null);
          setEditQuestionError("");
          setEditQuestionSuccess("");
        }}
      >
        Tutup
      </button>
    </div>

    <div style={{ display: "grid", gap: "12px" }}>

      <label>
        Nomor Soal
        <input
          type="number"
          value={editQuestionData.question_number}
          onChange={(e) =>
            setEditQuestionData({
              ...editQuestionData,
              question_number: e.target.value
            })
          }
        />
      </label>

      <label>
        Keterampilan
        <select
          value={editQuestionData.skill}
          onChange={(e) =>
            setEditQuestionData({
              ...editQuestionData,
              skill: e.target.value
            })
          }
        >
          <option value="Vocabulary">Kosakata</option>
          <option value="Grammar">Tata Bahasa</option>
          <option value="Reading">Membaca</option>
          <option value="Listening">Menyimak</option>
        </select>
      </label>

      <label>
        Level CEFR
        <select
          value={editQuestionData.level}
          onChange={(e) =>
            setEditQuestionData({
              ...editQuestionData,
              level: e.target.value
            })
          }
        >
          {["A1", "A2", "B1", "B2", "C1", "C2"].map(level => (
            <option key={level} value={level}>{level}</option>
          ))}
        </select>
      </label>

      <label>
        Teks Soal
        <textarea
          rows="3"
          value={editQuestionData.question_text}
          onChange={(e) =>
            setEditQuestionData({
              ...editQuestionData,
              question_text: e.target.value
            })
          }
        />
      </label>

      {editQuestionData.skill === "Reading" && (
        <label>
          Teks Bacaan
          <textarea
            rows="5"
            value={editQuestionData.passage}
            onChange={(e) =>
              setEditQuestionData({
                ...editQuestionData,
                passage: e.target.value
              })
            }
          />
        </label>
      )}

      {editQuestionData.skill === "Listening" && (
        <>
          <label>
            Mode Menyimak
            <select
              value={editQuestionData.listening_mode}
              onChange={(e) =>
                setEditQuestionData({
                  ...editQuestionData,
                  listening_mode: e.target.value
                })
              }
            >
              <option value="tts">Teks ke Suara</option>
              <option value="audio">Audio yang Diunggah</option>
            </select>
          </label>

          <label>
            Teks Menyimak
			{editQuestionData.listening_mode === "audio" && (
  <label>
    Unggah Audio (MP3/WAV)

    <input
      type="file"
      accept=".mp3,.wav,audio/mpeg,audio/wav,audio/x-wav"
      onChange={(e) => {
        const file = e.target.files?.[0];

        setEditListeningFile(file || null);
        setAudioUploadError("");
        setAudioUploadSuccess("");

        if (file) {
          setAudioPreviewUrl(URL.createObjectURL(file));
        } else {
          setAudioPreviewUrl("");
        }
      }}
    />

    {audioPreviewUrl && (
      <audio
        controls
        src={audioPreviewUrl}
        style={{ width: "100%", marginTop: "8px" }}
      />
    )}

    {existingAudioUrl && !audioPreviewUrl && (
  <div style={{ marginTop: "10px" }}>
    <p>Audio sebelumnya telah tersimpan. Putar untuk memeriksanya:</p>
    <audio
      controls
      src={existingAudioUrl}
      style={{ width: "100%" }}
    />
  </div>
)}
  </label>
)}
            <textarea
              rows="4"
              value={editQuestionData.listening_text}
              onChange={(e) =>
                setEditQuestionData({
                  ...editQuestionData,
                  listening_text: e.target.value
                })
              }
            />
          </label>
        </>
      )}

      <h4>Pilihan Jawaban</h4>

      {[1, 2, 3, 4].map(number => (
        <label key={number}>
          Pilihan {number}
          <input
            type="text"
            value={editQuestionData[`option${number}`]}
            onChange={(e) =>
              setEditQuestionData({
                ...editQuestionData,
                [`option${number}`]: e.target.value
              })
            }
          />
        </label>
      ))}

      <label>
        Jawaban Benar
        <select
          value={editQuestionData.correct_option}
          onChange={(e) =>
            setEditQuestionData({
              ...editQuestionData,
              correct_option: e.target.value
            })
          }
        >
          {[1, 2, 3, 4].map(number => (
            <option key={number} value={String(number)}>
              Option {number}
            </option>
          ))}
        </select>
      </label>

      {editQuestionError && (
        <p className="error">{editQuestionError}</p>
      )}

      {editQuestionSuccess && (
        <p>{editQuestionSuccess}</p>
      )}

      <button
  onClick={handleUpdateQuestion}
  disabled={savingEditQuestion}
>
  {savingEditQuestion ? "Menyimpan..." : "Perbarui Soal"}
</button>

    </div>
  </div>
)}
{/* ADD QUESTION FORM */}
{showAddQuestion && (
  <div className="panel" style={{ marginTop: "16px" }}>

    <div className="panel-head">
      <h3>Tambah Soal Baru</h3>

      <button
        onClick={() => {
          setShowAddQuestion(false);
          setAddQuestionError("");
          setAddQuestionSuccess("");
        }}
      >
        Tutup
      </button>
    </div>

    <div style={{ display: "grid", gap: "12px" }}>

      <label>
        Nomor Soal
        <input
          type="number"
          value={newQuestion.question_number}
          onChange={(e) =>
            setNewQuestion({
              ...newQuestion,
              question_number: e.target.value
            })
          }
        />
      </label>

      <label>
        Keterampilan
        <select
          value={newQuestion.skill}
          onChange={(e) =>
            setNewQuestion({
              ...newQuestion,
              skill: e.target.value
            })
          }
        >
          <option value="Vocabulary">Kosakata</option>
          <option value="Grammar">Tata Bahasa</option>
          <option value="Reading">Membaca</option>
          <option value="Listening">Menyimak</option>
        </select>
      </label>

      <label>
        CEFR Level
        <select
          value={newQuestion.level}
          onChange={(e) =>
            setNewQuestion({
              ...newQuestion,
              level: e.target.value
            })
          }
        >
          <option value="A1">A1</option>
          <option value="A2">A2</option>
          <option value="B1">B1</option>
          <option value="B2">B2</option>
          <option value="C1">C1</option>
          <option value="C2">C2</option>
        </select>
      </label>

      <label>
        Question Text
        <textarea
          rows="3"
          value={newQuestion.question_text}
          onChange={(e) =>
            setNewQuestion({
              ...newQuestion,
              question_text: e.target.value
            })
          }
        />
      </label>

      {newQuestion.skill === "Reading" && (
        <label>
          Reading Passage
          <textarea
            rows="5"
            value={newQuestion.passage}
            onChange={(e) =>
              setNewQuestion({
                ...newQuestion,
                passage: e.target.value
              })
            }
          />
        </label>
      )}

      {newQuestion.skill === "Listening" && (
        <>
          <label>
            Mode Menyimak
            <select
              value={newQuestion.listening_mode}
              onChange={(e) =>
                setNewQuestion({
                  ...newQuestion,
                  listening_mode: e.target.value
                })
              }
            >
              <option value="tts">Teks ke Suara</option>
              <option value="audio">Audio yang Diunggah</option>
            </select>
          </label>

          <label>
            Teks Menyimak
            <textarea
              rows="4"
              value={newQuestion.listening_text}
              onChange={(e) =>
                setNewQuestion({
                  ...newQuestion,
                  listening_text: e.target.value
                })
              }
            />
          </label>
		  {newQuestion.listening_mode === "audio" && (
  <label>
    Unggah Audio Menyimak (MP3)

    <input
	  key={newQuestionAudioFile ? newQuestionAudioFile.name : "empty"}
      type="file"
      accept=".mp3,audio/mpeg"
      onChange={(e) =>
        setNewQuestionAudioFile(
          e.target.files?.[0] || null
        )
      }
    />

    {newQuestionAudioFile && (
      <small>
        File dipilih: {newQuestionAudioFile.name}
      </small>
    )}
  </label>
)}
        </>
      )}

      <h4>Pilihan Jawaban</h4>

      {[1, 2, 3, 4].map((number) => (
        <label key={number}>
          Pilihan {number}
          <input
            type="text"
            value={newQuestion[`option${number}`]}
            onChange={(e) =>
              setNewQuestion({
                ...newQuestion,
                [`option${number}`]: e.target.value
              })
            }
          />
        </label>
      ))}

      <label>
        Jawaban Benar
        <select
          value={newQuestion.correct_option}
          onChange={(e) =>
            setNewQuestion({
              ...newQuestion,
              correct_option: e.target.value
            })
          }
        >
          <option value="1">Option 1</option>
          <option value="2">Option 2</option>
          <option value="3">Option 3</option>
          <option value="4">Option 4</option>
        </select>
      </label>

      {addQuestionError && (
        <p className="error">{addQuestionError}</p>
      )}

      {addQuestionSuccess && (
        <p>{addQuestionSuccess}</p>
      )}

      <button
  onClick={handleSaveQuestion}
  disabled={savingQuestion}
>
  {savingQuestion ? "Menyimpan..." : "Simpan Soal"}
</button>

    </div>
  </div>
)}
  {adminQuestionsLoading && (
    <p>Memuat Bank Soal...</p>
  )}

  {adminQuestionsError && (
    <p className="error">
      {adminQuestionsError}
    </p>
  )}

  {!adminQuestionsLoading &&
    !adminQuestionsError && (

    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>No.</th>
            <th>Soal</th>
            <th>Keterampilan</th>
            <th>Level</th>
            <th>Pilihan</th>
            <th>Status</th>
          </tr>
        </thead>

        <tbody>
          {adminQuestions.length === 0 ? (

            <tr>
              <td colSpan="6">
                Belum ada soal.
              </td>
            </tr>

          ) : (

            adminQuestions.map((question) => (

              <tr
  key={question.id}
  onClick={() => setSelectedQuestion(question)}
  style={{ cursor: "pointer" }}
>
                <td>{question.question_number}</td>

                <td>
                  <strong>
                    {question.question_text}
                  </strong>
                </td>

                <td>
  {{
    Vocabulary: "Kosakata",
    Grammar: "Tata Bahasa",
    Reading: "Membaca",
    Listening: "Menyimak"
  }[question.skill] || question.skill}
</td>

                <td>{question.level}</td>

                <td>
                  {question.question_options?.length || 0} pilihan
                </td>

                <td>
                  <span className="role-label">
                    {question.is_active ? "Aktif" : "Tidak Aktif"}
                  </span>
                </td>
              </tr>

            ))

          )}
        </tbody>
      </table>
    </div>
  )}

</div>



{/* ASSESSMENT MONITORING */}
<div className="panel" id="admin-monitoring">

  <div className="panel-head">
    <h3>Monitoring Asesmen</h3>
    <span>
      {adminAssessments.length} catatan asesmen
    </span>
  </div>

  {adminAssessmentsLoading && (
    <p>Memuat data asesmen...</p>
  )}

  {adminAssessmentsError && (
    <p className="error">
      {adminAssessmentsError}
    </p>
  )}

  {!adminAssessmentsLoading &&
    !adminAssessmentsError && (

    <div className="table-wrap">

      <table>
        <thead>
          <tr>
            <th>Mahasiswa</th>
            <th>Institusi</th>
            <th>Nilai</th>
            <th>Level CEFR</th>
            <th>Status</th>
            <th>Tanggal Selesai</th>
          </tr>
        </thead>

        <tbody>
          {adminAssessments.length === 0 ? (

            <tr>
              <td colSpan="6">
                Belum ada catatan asesmen.
              </td>
            </tr>

          ) : (

            adminAssessments.map((assessment) => (

              <tr
               key={assessment.id}
               onClick={() => setSelectedAssessment(assessment)}
               style={{ cursor: "pointer" }}
              >

                <td>
                  <strong>
                    {assessment.studentName}
                  </strong>
                </td>

                <td>
                  {assessment.institution}
                </td>

                <td>
                  {assessment.score ?? "-"}
                </td>

                <td>
                  {assessment.assigned_level || "-"}
                </td>

                <td>
                  <span className="role-label">
  {assessment.status === "completed"
    ? "Selesai"
    : assessment.status === "in_progress"
      ? "Sedang Berlangsung"
      : assessment.status}
</span>
                </td>

                <td>
                  {assessment.completed_at
                    ? new Date(
                        assessment.completed_at
                      ).toLocaleDateString("en-GB")
                    : "-"}
                </td>

              </tr>

            ))

          )}
        </tbody>
      </table>

    </div>

  )}

</div>

{/* ASSESSMENT VERSION MANAGEMENT */}
<div className="panel" id="admin-versions">

  <div className="panel-head">
  <h3>Manajemen Versi Asesmen</h3>

  <span>
    {assessmentVersions.length} versi
  </span>

  <button
    onClick={openNewVersionForm}
  >
    + Tambah Versi Baru
  </button>
</div>
  {showVersionForm && (
    <div className="panel">

      <h4>
        {editingVersionId
          ? "Edit Versi Asesmen"
          : "Buat Versi Asesmen Baru"}
      </h4>

      <div>
        <label>Kode Versi</label>
        <input
          type="text"
          value={versionForm.version_code}
          onChange={(e) =>
            setVersionForm({
              ...versionForm,
              version_code: e.target.value
            })
          }
          placeholder="Contoh: INBAF-PLACEMENT-V2"
        />
      </div>

      <div>
        <label>Judul Versi</label>
        <input
          type="text"
          value={versionForm.title}
          onChange={(e) =>
            setVersionForm({
              ...versionForm,
              title: e.target.value
            })
          }
          placeholder="Judul versi asesmen"
        />
      </div>

      <div>
        <label>Deskripsi</label>
        <textarea
          value={versionForm.description}
          onChange={(e) =>
            setVersionForm({
              ...versionForm,
              description: e.target.value
            })
          }
          placeholder="Deskripsi versi asesmen ini"
        />
      </div>

      <div>
        <label>Jumlah Soal</label>
        <input
          type="number"
          min="1"
          value={versionForm.total_questions}
          onChange={(e) =>
            setVersionForm({
              ...versionForm,
              total_questions: e.target.value
            })
          }
        />
      </div>

      <div>
        <label>Durasi (menit)</label>
        <input
          type="number"
          min="1"
          value={versionForm.duration_minutes}
          onChange={(e) =>
            setVersionForm({
              ...versionForm,
              duration_minutes: e.target.value
            })
          }
        />
      </div>

      <div style={{ marginTop: "16px" }}>

        <button
          onClick={saveAssessmentVersion}
          disabled={versionFormLoading}
        >
          {versionFormLoading
            ? "Menyimpan..."
            : "Simpan Versi"}
        </button>

        <button
          onClick={() => {
            setShowVersionForm(false);
            setEditingVersionId(null);
          }}
          disabled={versionFormLoading}
          style={{ marginLeft: "8px" }}
        >
          Batal
        </button>

      </div>

    </div>
  )}
  {assessmentVersionsLoading && (
    <p>Memuat versi asesmen...</p>
  )}

  {assessmentVersionsError && (
    <p className="error">
      {assessmentVersionsError}
    </p>
  )}

  {assessmentVersionsMessage && (
    <p>
      {assessmentVersionsMessage}
    </p>
  )}

  {!assessmentVersionsLoading &&
    !assessmentVersionsError && (

    <div className="table-wrap">

      <table>
        <thead>
          <tr>
  <th>Kode Versi</th>
  <th>Judul</th>
  <th>Jumlah Soal</th>
  <th>Durasi</th>
  <th>Status</th>
  <th>Tindakan</th>
</tr>
        </thead>

        <tbody>

          {assessmentVersions.length === 0 ? (

            <tr>
              <td colSpan="6">
                Belum ada versi asesmen.
              </td>
            </tr>

          ) : (

            assessmentVersions.map((version) => (

              <tr key={version.id}>

                <td>
                  <strong>
                    {version.version_code}
                  </strong>
                </td>

                <td>
                  {version.title}
                </td>

                <td>
                  {version.total_questions}
                </td>

                <td>
                  {version.duration_minutes} menit
                </td>

                <td>
  <span className="role-label">
    {version.is_active
      ? "Aktif"
      : "Tidak Aktif"}
  </span>
</td>

<td>
  <button
    onClick={() => openEditVersionForm(version)}
  >
    Ubah
  </button>

  {!version.is_active && (
    <button
      onClick={() =>
        activateAssessmentVersion(version.id)
      }
      style={{ marginLeft: "8px" }}
    >
      Aktifkan
    </button>
  )}
</td>

              </tr>

            ))

          )}

        </tbody>
      </table>

    </div>

  )}

</div>

{/* SELECTED ASSESSMENT DETAIL */}
{selectedAssessment && (
  <div className="panel">
    <div className="panel-head">
      <h3>Detail Asesmen</h3>
      <button
        onClick={() => setSelectedAssessment(null)}
      >
        Tutup
      </button>
    </div>

    <h4>Informasi Mahasiswa</h4>
    <p>Nama: {selectedAssessment.studentName}</p>
    <p>Institusi: {selectedAssessment.institution}</p>

    <h4>Hasil Asesmen</h4>
    <p>Nilai: {selectedAssessment.score ?? "-"}</p>
    <p>Level CEFR: {selectedAssessment.assigned_level || "-"}</p>
    <p>
  Status: {
    selectedAssessment.status === "completed"
      ? "Selesai"
      : selectedAssessment.status === "in_progress"
        ? "Sedang Berlangsung"
        : selectedAssessment.status
  }
</p>
    <p>
      Jawaban Benar: {selectedAssessment.correct_answers ?? 0}
      {" / "}
      {selectedAssessment.total_questions ?? 0}
    </p>

    <h4>Nilai per Keterampilan</h4>
    {selectedAssessment.skill_scores?.length > 0 ? (
      selectedAssessment.skill_scores.map((skill, index) => (
        <p key={index}>
          {{
  Vocabulary: "Kosakata",
  Grammar: "Tata Bahasa",
  Reading: "Membaca",
  Listening: "Menyimak"
}[skill.skill] || skill.skill}: <strong>{skill.pct}%</strong>
        </p>
      ))
    ) : (
      <p>Belum tersedia data nilai keterampilan.</p>
    )}

    <h4>Rekomendasi</h4>
    {selectedAssessment.recommendations?.length > 0 ? (
      selectedAssessment.recommendations.map((item, index) => (
        <p key={index}>{item}</p>
      ))
    ) : (
      <p>Belum tersedia rekomendasi.</p>
    )}

    <h4>Linimasa Asesmen</h4>
    <p>
      Dimulai: {selectedAssessment.started_at
        ? new Date(selectedAssessment.started_at).toLocaleString("en-GB")
        : "-"}
    </p>
    <p>
      Selesai: {selectedAssessment.completed_at
        ? new Date(selectedAssessment.completed_at).toLocaleString("en-GB")
        : "-"}
    </p>
    </div>
)}

  </div>
</div>

</section>
  )}



{page === "dashboard" &&
  session?.role === "student" && (
    <section className="dashboard content student-dashboard">

      {/* HEADER DASHBOARD */}
      <div className="dash-head">

        <div>
          <span className="eyebrow">
            DASHBOARD MAHASISWA
          </span>

          <h2>
            Selamat datang,{" "}
            {session.name.split(" ")[0]}.
          </h2>

          <p className="lead">
            Pantau perkembangan kemampuan Bahasa Indonesia
            dan hasil asesmen Anda.
          </p>
        </div>

        <button
          className="btn primary student-cta"
          onClick={startTest}
        >
          Mulai Tes
        </button>

      </div>

    {/* ERROR HASIL ASESMEN */}
      {!resultsLoading && resultsError && (
        <div className="dashboard-loading-error">
          <p>{resultsError}</p>
        </div>
      )}


	  {/* STATISTIK */}
      <div className="stats">

        <div>
          <span>Tingkat Kemahiran Saat Ini</span>

          <b>
            {inbafAResults[0]?.level || "-"}
          </b>

          <small>
            {inbafAResults.length
              ? "Berdasarkan asesmen terakhir"
              : "Belum mengikuti asesmen"}
          </small>
        </div>

        <div>
          <span>Nilai Terakhir</span>

          <b>
            {inbafAResults[0]
              ? inbafAResults[0].pct + "%"
              : "-"}
          </b>

          <small>
            {inbafAResults[0]?.date ||
              "Silakan ikuti tes pertama Anda"}
          </small>
        </div>

        <div>
          <span>Jumlah Asesmen</span>

          <b>{inbafAResults.length}</b>

          <small>Asesmen yang telah diselesaikan</small>
        </div>

      </div>

      {/* STUDENT ANALYTICS */}
      {inbafAResults.length > 0 && (
        <div className="student-analytics-grid">

          {/* ASSESSMENT PROGRESS LINE CHART */}
          <div className="panel analytics-progress-panel">

            <div className="panel-head">
              <div>
                <h3>Perkembangan Hasil Asesmen</h3>
                <small>Riwayat nilai INBAF-A</small>
              </div>

              <span>INBAF-A</span>
            </div>

			<div className="analytics-progress-content">
            <div className="analytics-score-summary">
              <div>
                <strong>{inbafAResults[0].pct}%</strong>
                <small>Nilai terakhir</small>
              </div>

              <div className="analytics-assessment-count">
                <strong>{inbafAResults.length}</strong>
                <small>Asesmen selesai</small>
              </div>
            </div>

            <div className="analytics-line-chart">
              <svg
                viewBox="0 0 620 225"
                role="img"
                aria-label="Grafik perkembangan nilai asesmen INBAF-A"
                preserveAspectRatio="xMidYMid meet"
              >
                <defs>
                  <linearGradient
                    id="assessmentAreaGradient"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop
                      offset="0%"
                      stopColor="#4389D6"
                      stopOpacity="0.24"
                    />
                    <stop
                      offset="100%"
                      stopColor="#4389D6"
                      stopOpacity="0.01"
                    />
                  </linearGradient>

                  <linearGradient
                    id="assessmentLineGradient"
                    x1="0"
                    y1="0"
                    x2="1"
                    y2="0"
                  >
                    <stop offset="0%" stopColor="#3978C5" />
                    <stop offset="100%" stopColor="#62A5EE" />
                  </linearGradient>
                </defs>

                {[30, 67.5, 105, 142.5, 180].map((y, index) => (
                  <g key={y}>
                    <line
                      x1="42"
                      y1={y}
                      x2="592"
                      y2={y}
                      stroke="#E8EEF6"
                      strokeWidth="1"
                      strokeDasharray="4 5"
                    />

                    <text
                      x="30"
                      y={y + 4}
                      textAnchor="end"
                      fill="#94A3B8"
                      fontSize="11"
                    >
                      {100 - index * 25}
                    </text>
                  </g>
                ))}

                {assessmentChartPoints.length > 0 && (
                  <>
                    <path
                      d={assessmentChartArea}
                      fill="url(#assessmentAreaGradient)"
                    />

                    {assessmentChartPoints.length > 1 && (
                      <polyline
                        points={assessmentChartLine}
                        fill="none"
                        stroke="url(#assessmentLineGradient)"
                        strokeWidth="3.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    )}

                    {assessmentChartPoints.map((point) => (
                      <g key={point.id}>
                        <circle
                          cx={point.x}
                          cy={point.y}
                          r="8"
                          fill="#4389D6"
                          opacity="0.13"
                        />

                        <circle
                          cx={point.x}
                          cy={point.y}
                          r="4.5"
                          fill="#3978C5"
                          stroke="#FFFFFF"
                          strokeWidth="2"
                        />

                        <text
                          x={point.x}
                          y={Math.max(17, point.y - 15)}
                          textAnchor="middle"
                          fill="#2866A8"
                          fontSize="12"
                          fontWeight="700"
                        >
                          {point.pct}%
                        </text>

                        <text
                          x={point.x}
                          y="207"
                          textAnchor="middle"
                          fill="#8996A6"
                          fontSize="11"
                        >
                          {new Date(point.createdAt).toLocaleDateString(
                            "id-ID",
                            { day: "2-digit", month: "short" }
                          )}
                        </text>
                      </g>
                    ))}
                  </>
                )}
              </svg>
            </div>

            <div className="analytics-chart-footer">
              <span>Skala nilai 0–100%</span>
              <span>
                Level terakhir: <b>{inbafAResults[0].level}</b>
              </span>
            </div>
			</div>

          </div>

          {/* LANGUAGE SKILLS DONUT CHART */}
          <div className="panel analytics-skills-panel">

            <div className="panel-head">
              <div>
                <h3>Kemampuan Bahasa</h3>
                <small>Analisis empat keterampilan</small>
              </div>
            </div>

            {skillDonutTotal > 0 ? (
              <>
			  <div className="analytics-skills-content">
                <div className="analytics-donut-wrap">

                  <div
                    className="analytics-donut"
                    style={{
                      background: skillDonutGradient
                    }}
                  >
                    <div className="analytics-donut-center">
                      <strong>{inbafAResults[0].level}</strong>
                      <small>CEFR Level</small>
                    </div>
                  </div>

                </div>

                <div className="analytics-skills-legend">

                  {skillDonutValues.map((item) => (
                    <div
                      className="analytics-skill-item"
                      key={item.skill}
                    >
                      <div className="analytics-skill-name">
                        <i
                          style={{
                            background: item.color
                          }}
                        />
                        <span>{item.skill}</span>
                      </div>

                      <b>{item.pct}%</b>
                    </div>
                  ))}

                </div>

                <small className="analytics-skills-note">
                  Persentase menunjukkan capaian setiap keterampilan
                  pada asesmen INBAF-A terakhir.
                </small>

				</div>

              </>
            ) : (
              <p className="analytics-empty">
                Data kemampuan bahasa belum tersedia.
              </p>
            )}

          </div>

        </div>
      )}



      {/* PERJALANAN DAN PROFIL */}
      <div className="dash-grid">

        <div className="panel">

          <div className="panel-head">
            <h3>Perjalanan Asesmen</h3>

            <span>Tes Kemahiran</span>
          </div>

          <div className="journey">

            <div className="step done">
              <i>1</i>

              <div>
                <b>Profil Mahasiswa</b>
                <small>Akun berhasil dibuat</small>
              </div>
            </div>

            <div
              className={
                "step " +
                (inbafAResults.length ? "done" : "")
              }
            >
              <i>2</i>

              <div>
                <b>Tes Kemahiran</b>

                <small>
                  {inbafAResults.length
                    ? "Telah diselesaikan"
                    : "Siap untuk dimulai"}
                </small>
              </div>
            </div>

            <div className="step">
              <i>3</i>

              <div>
                <b>Rekomendasi Pembelajaran</b>
                <small>Segera hadir</small>
              </div>
            </div>

          </div>

        </div>

        <div className="panel student-profile-panel">

  <div className="panel-head">
    <div>
      <h3>Profil Mahasiswa</h3>
      <span>Informasi akun dan identitas mahasiswa</span>
    </div>

    <button onClick={() => navigate("profile")}>
      Edit Profil
    </button>
  </div>

  <div className="profile-summary">

    <div className="profile-identity">

      <div className="profile-avatar">
        {session.name?.charAt(0)?.toUpperCase() || "M"}
      </div>

      <div className="profile-identity-info">
        <b>{session.name}</b>
        <span className="profile-email-label">Email</span>
        <span>{session.email}</span>
        <span className="profile-role">Mahasiswa</span>
      </div>

    </div>

    <div className="profile-academic">

      <div className="profile-academic-item">
        <span>ASAL NEGARA</span>
        <strong>{session.country || "Belum diisi"}</strong>
      </div>

      <div className="profile-academic-item">
        <span>UNIVERSITAS / INSTITUSI</span>
        <strong>{session.university || "Belum diisi"}</strong>
      </div>

    </div>

  </div>

  </div>

</div>

{/* RIWAYAT ASESMEN */}
      {studentResults.length > 0 && (
        <div className="panel history">

          <div className="panel-head">

            <h3>Riwayat Asesmen</h3>

            <button onClick={startTest}>
              Ulangi Tes
            </button>

          </div>

          <table>

            <thead>
              <tr>
                <th>Tanggal</th>
                <th>Level</th>
                <th>Nilai</th>
                <th>Status</th>
                <th>Detail</th>
              </tr>
            </thead>

            <tbody>

              {studentResults
                .slice(0, 5)
                .map((item) => (
                  <tr key={item.id}>

                    <td>{item.date}</td>

                    <td>
                      <b className="level-pill">
                        {item.level}
                      </b>
                    </td>

                    <td>{item.pct}%</td>

                    <td>
                      <span className="status">
                        {item.autoSubmitted
                          ? "Dikirim otomatis"
                          : "Selesai"}
                      </span>
                    </td>

                    <td>
                      <button
                        className="history-detail-button"
                        onClick={() =>
                          setSelectedAssessmentResult(item)
                        }
                      >
                        Lihat Detail
                      </button>
                    </td>

                  </tr>
                ))}

            </tbody>

          </table>

          {/* DETAIL HASIL ASESMEN */}
          {selectedAssessmentResult && (
            <div
              className="panel assessment-detail"
              style={{ marginTop: "20px" }}
            >

              <div className="panel-head">

                <h3>Detail Hasil Asesmen</h3>

                <button
                  onClick={() =>
                    setSelectedAssessmentResult(null)
                  }
                >
                  Tutup
                </button>

              </div>

              <p>
                <b>Tanggal:</b>{" "}
                {selectedAssessmentResult.date}
              </p>

              <p>
                <b>Level:</b>{" "}
                {selectedAssessmentResult.level}
              </p>

              <p>
                <b>Nilai Total:</b>{" "}
                {selectedAssessmentResult.pct}%
              </p>

              <p>
                <b>Jawaban Benar:</b>{" "}
                {selectedAssessmentResult.score} /{" "}
                {selectedAssessmentResult.total}
              </p>

              <h4>Hasil Setiap Keterampilan</h4>

              {[
                { skill: "Vocabulary", label: "Kosakata" },
                { skill: "Grammar", label: "Tata Bahasa" },
                { skill: "Reading", label: "Membaca" },
                { skill: "Listening", label: "Menyimak" }
              ].map(({ skill, label }) => {

                const skillData = (
                  selectedAssessmentResult.skills || []
                ).find((item) => item.skill === skill);

                const isTested = Boolean(skillData);
                const pct = Number(skillData?.pct ?? 0);

                return (
                  <div
                    key={skill}
                    className="assessment-skill"
                  >

                    <div className="assessment-skill-heading">
                      <span>{label}</span>

                      <b>
                        {isTested
                          ? `${pct}%`
                          : "Tidak diujikan"}
                      </b>
                    </div>

                    <div className="assessment-skill-bar">
                      {isTested && (
                        <div
                          style={{ width: `${pct}%` }}
                        />
                      )}
                    </div>

                  </div>
                );
              })}

            </div>
          )}

        </div>
      )}

    </section>
  )}


        {/* =========================
            PROFILE
        ========================= */}
        {page === "profile" &&
          session && (
            <section className="content profile-page">

              <span className="eyebrow">
                PROFIL MAHASISWA
              </span>

              <h2>
                Profil Saya
              </h2>

              <p className="lead">
                Pastikan informasi akademik Anda
				selalu diperbarui.
              </p>

              <form
                className="profile-card form"
                onSubmit={saveProfile}
              >

                <label>
  Nama Lengkap

  <input
    value={profile.fullName}
    onChange={(event) =>
      setProfile({
        ...profile,
        fullName: event.target.value
      })
    }
  />
</label>

                <label>
                  Email

                  <input
                    value={session.email}
                    disabled
                  />
                </label>

                <div className="two">

                  <label>
                    Negara

                    <input
                      value={
                        profile.country
                      }
                      onChange={(event) =>
                        setProfile({
                          ...profile,
                          country:
                            event.target
                              .value
                        })
                      }
                    />
                  </label>

                  <label>
                    Universitas

                    <input
                      value={
                        profile.university
                      }
                      onChange={(event) =>
                        setProfile({
                          ...profile,
                          university:
                            event.target
                              .value
                        })
                      }
                    />
                  </label>

                </div>

                <button className="btn primary">
                  Simpan Profil
                </button>

              </form>

            </section>
          )}


{/* =========================
    PETUNJUK TES
========================= */}
{page === "instructions" && session && (
  <section className="content placement-instructions">

    <div className="placement-heading">
      <span className="eyebrow">TES KEMAHIRAN</span>

      <h2>Tes Kemahiran Bahasa Indonesia</h2>

      <p className="lead">
        Kenali tingkat kemahiran Bahasa Indonesia Anda melalui
        asesmen yang mencakup empat keterampilan berbahasa.
      </p>
    </div>



    <div className="placement-guide">

      <div className="placement-guide-heading">
        <span className="eyebrow">PERSIAPAN ASESMEN</span>
        <h3>Sebelum Memulai Tes</h3>
        <p>Perhatikan beberapa petunjuk berikut agar Anda dapat mengerjakan tes dengan baik.</p>
      </div>

      <ul>
        <li>Jawablah setiap soal dengan teliti sesuai kemampuan Anda.</li>
        <li>Anda dapat berpindah ke soal sebelumnya maupun berikutnya.</li>
        <li>Tes akan dikirim secara otomatis ketika waktu pengerjaan habis.</li>
        <li>Jangan menyegarkan atau memuat ulang halaman selama tes berlangsung.</li>
      </ul>

      <div className="placement-start">
        <div>
          <strong>Sudah siap?</strong>
          <p>Pastikan Anda memiliki waktu yang cukup untuk menyelesaikan tes.</p>
        </div>

        <button
          className="btn primary"
          onClick={beginTest}
        >
          Mulai Tes
        </button>
            </div>

    </div>

  </section>
)}

        {/* =========================
            TEST
        ========================= */}
        {page === "test" &&
          session &&
          testStarted && (
            <section className="test-wrap">

              <div className="test-top">

                <div>

                  <span className="eyebrow">
                    TES KEMAHIRAN
                  </span>

                  <h2>
                    Soal {" "}
                    {current + 1} dari {" "}
                    {questions.length}
                  </h2>

                </div>

                <div className="progress-box">

                  <span>
                    {progress}% terjawab
                  </span>

                  <div className="bar">
                    <i
                      style={{
                        width:
                          progress + "%"
                      }}
                    />
                  </div>

                  <strong>
                    Sisa waktu:{" "}
                    {formatTime(timeLeft)}
                  </strong>

                </div>

              </div>

              <div className="test-card">

                <span className="skill-tag">
                  {{
  Vocabulary: "Kosakata",
  Grammar: "Tata Bahasa",
  Reading: "Membaca",
  Listening: "Menyimak"
}[questions[current].skill] || questions[current].skill}
                </span>


                <div className="question-nav">
                  <div className="question-nav-title">
                    <strong>NAVIGASI SOAL</strong>
                    <span>
                      {answers.filter(
                        (answer) =>
                          answer !== null &&
                          answer !== undefined
                      ).length} dari {questions.length} terjawab
                    </span>
                  </div>

                  <div className="question-nav-grid">
                    {questions.map((_, index) => (
                      <button
                        key={index}
                        type="button"
                        className={
                          "question-number " +
                          (current === index
                            ? "active"
                            : answers[index] !== null &&
                              answers[index] !== undefined
                            ? "answered"
                            : "")
                        }
                        onClick={() => setCurrent(index)}
                        aria-label={`Buka soal ${index + 1}`}
                      >
                        {index + 1}
                      </button>
                    ))}
                  </div>

                  <div className="question-nav-legend">
                    <span><i className="legend-current" /> Aktif</span>
                    <span><i className="legend-answered" /> Terjawab</span>
                    <span><i className="legend-empty" /> Kosong</span>
                  </div>
                </div>


                {questions[current]
                  .passage && (
                  <div className="reading-passage">
                    <b>
                      Bacalah teks berikut:
                    </b>

                    <p>
                      {
                        questions[current]
                          .passage
                      }
                    </p>
                  </div>
                )}

                {(
  questions[current].listening_mode === "audio" ||
  (
    questions[current].listening_mode === "tts" &&
    questions[current].audioText
  )
) && (
  <div className="reading-passage listening-player">
    <b>Audio Menyimak</b>

    <p>
      Dengarkan pernyataan dalam Bahasa Indonesia,
	  kemudian jawablah pertanyaan berikut.
    </p>

    {questions[current].listening_mode === "audio" ? (
      studentAudioUrls[questions[current].id] ? (
        <audio
  ref={audioRef}
  controls
  preload="metadata"
  src={studentAudioUrls[questions[current].id]}
  style={{ width: "100%", marginTop: "12px" }}
  onPlay={(event) => {
    const questionId = questions[current].id;
    const playCount = listeningPlayCounts[questionId] || 0;

    if (playCount >= 2) {
      event.currentTarget.pause();
      return;
    }

    setListeningPlayCounts((prev) => ({
      ...prev,
      [questionId]: (prev[questionId] || 0) + 1
    }));
  }}
>
          Peramban Anda tidak mendukung pemutaran audio.
        </audio>
      ) : (
        <p>
          Audio belum tersedia.
		  Silakan muat ulang halaman atau hubungi administrator.
        </p>
      )
    ) : (
      <div className="test-actions listening-controls">
        <button
  className="btn primary"
  type="button"
  disabled={(listeningPlayCounts[questions[current].id] || 0) >= 2}
  onClick={() =>
    playListeningAudio(
      questions[current].audioText,
      questions[current].level,
      questions[current].id
    )
  }
>
  Putar Audio (TTS)
</button>

        <button
          className="btn secondary"
          type="button"
          onClick={stopListeningAudio}
        >
          Hentikan Audio
        </button>
      </div>
    )}

    <small>
  Audio hanya bisa diputar 2 kali.
</small>

<small>
  Pemahaman menyimak Bahasa Indonesia.
</small>
  </div>
)}

                <h3>
                  {questions[current].q}
                </h3>

                <div className="options">

                  {questions[
                    current
                  ].options.map(
                    (option, index) => (
                      <button
                        key={option}
                        type="button"
                        className={
                          "option " +
                          (answers[
                            current
                          ] === index
                            ? "selected"
                            : "")
                        }
                        onClick={() => {

                          const updated =
                            [...answers];

                          updated[
                            current
                          ] = index;

                          setAnswers(
                            updated
                          );

                        }}
                      >

                        <span>
                          {String.fromCharCode(
                            65 + index
                          )}
                        </span>

                        {option}

                      </button>
                    )
                  )}

                </div>

                <div className="test-actions">

                  <button
                    className="btn secondary"
                    type="button"
                    disabled={
                      current === 0
                    }
                    onClick={() =>
                      setCurrent(
                        (value) =>
                          value - 1
                      )
                    }
                  >
                    Sebelumnya
                  </button>

                  {current <
                  questions.length - 1 ? (
                    <button
                      className="btn primary"
                      type="button"
                      disabled={
                        answers[
                          current
                        ] === null
                      }
                      onClick={() =>
                        setCurrent(
                          (value) =>
                            value + 1
                        )
                      }
                    >
                      Berikutnya
                    </button>
                  ) : (
                    <button
                      className="btn primary"
                      type="button"
                      disabled={
                        answered !==
                        questions.length
                      }
                      onClick={() =>
                        finishTest(false)
                      }
                    >
                      Kirim Jawaban
                    </button>
                  )}

                </div>

              </div>

              <p className="test-note">
                Asesmen prototipe:
                Soal menyimak saat ini menggunakan simulasi teks.
				Berkas audio asli dapat ditambahkan
				pada pengembangan berikutnya.
              </p>

            </section>
          )}

        {/* =========================
            RESULT
        ========================= */}
        {page === "result" &&
          result && (
            <section className="content">

              <span className="eyebrow">
                HASIL ASESMEN
              </span>

              <h2>
                Hasil Tes Kemahiran Anda
              </h2>

              <div className="result-layout">

                <div className="result-main">

                  <div className="big-level">
                    {result.level}
                  </div>

                  <div>

                    <span className="muted">
                      Perkiraan Tingkat Kemahiran
                    </span>

                    <h3>
                      {
                        levels.find(
                          (level) =>
                            level[0] ===
                            result.level
                        )[1]
                      }
                    </h3>

                    <p>
                      Nilai{" "}
                      <b>
                        {result.score}/
                        {result.total}
                      </b>

                      {" | "}

                      {result.pct}%
                    </p>

                  </div>

                </div>

                <div className="panel">

                <h3>
                  Interpretasi Tingkat Kemahiran
                </h3>

                <p>
                  {levels.find(
                    (level) =>
                      level[0] ===
                      result.level
                  )[2]}
                </p>

                <small>
                  Klasifikasi ini masih menggunakan
				  aturan penilaian prototipe dan
				  belum dapat dianggap sebagai
				  penempatan level CEFR yang tervalidasi.
                </small>

              </div>

              </div>

              <h3 className="section-title">
                Profil Keterampilan
              </h3>

              <div className="skill-grid">

                {result.skills.map(
                  (skill) => (
                    <div
                      className="skill-card"
                      key={skill.skill}
                    >

                      <div>

                        <b>
                          {{
  Vocabulary: "Kosakata",
  Grammar: "Tata Bahasa",
  Reading: "Membaca",
  Listening: "Menyimak"
}[skill.skill] || skill.skill}
                        </b>

                        <span>
                          {skill.pct}%
                        </span>

                      </div>

                      <div className="bar">

                        <i
                          style={{
                            width:
                              skill.pct +
                              "%"
                          }}
                        />

                      </div>

                    </div>
                  )
                )}

              </div>

                          <div className="recommend">

                <b>
                  Ringkasan Asesmen
                </b>

                <p>
                  {result.score} dari{" "}
                  {result.total} soal dijawab dengan benar.
                </p>

                {result.autoSubmitted && (
                  <p>
                    Asesmen dikirim secara otomatis karena batas waktu pengerjaan telah habis.
                  </p>
                )}

                <button
                  className="btn primary"
                  onClick={() => navigate("dashboard")}
                >
                  Kembali ke Dasbor
                </button>

              </div>

            </section>
          )}

        {/* =========================
            ABOUT
        ========================= */}
        {page === "about" && (
          <section className="content">

            <span className="eyebrow">
              TENTANG INBAF
            </span>

            <h2>
              Pengalaman asesmen digital
			  bagi mahasiswa internasional.
            </h2>

            <p className="lead">
              INBAF menggabungkan asesmen penempatan
			  dengan profil digital yang berorientasi
			  pada mahasiswa.
            </p>

            <div className="cards three">

              <article>
                <b>
                  Akun Mahasiswa
                </b>

                <p>
                  Buat profil pribadi dan
				  akses riwayat asesmen Anda.
                </p>
              </article>

              <article>
                <b>
                  Mesin Asesmen
                </b>

                <p>
                  Ikuti asesmen kemahiran
				  Bahasa Indonesia yang terstruktur.
                </p>
              </article>

              <article>
                <b>
                  Dasbor Mahasiswa
                </b>

                <p>
                  Lihat tingkat kemahiran, nilai,
				  perjalanan asesmen,
				  dan profil Anda.
                </p>
              </article>

            </div>

          </section>
        )}

        {/* =========================
            LEVELS
        ========================= */}
        {page === "levels" && (
          <section className="content home-levels" id="inbaf-levels">

                        <span className="eyebrow">
              KERANGKA TINGKAT KEMAHIRAN
            </span>

            <h2>
              Tingkat kemahiran
              bahasa Indonesia
            </h2>

            <p className="lead">
              Kerangka acuan A1–C2 untuk
              asesmen penempatan dan
              rekomendasi pembelajaran
              selanjutnya.
            </p>

            <div className="level-grid">

              {levels.map(
                (level) => (
                  <article
                    className="level-card"
                    key={level[0]}
                  >

                    <div className="level-badge">
                      {level[0]}
                    </div>

                    <h3>
                      {level[1]}
                    </h3>

                    <p>
                      {level[2]}
                    </p>

                  </article>
                )
              )}

            </div>

          </section>
        )}

      </main>

      <footer id="inbaf-contact">
  <div className="footer-contact">
    <b>INBAF — Indonesian Language Assessment</b>
    <p>
      <a href="mailto:info.inbaf@gmail.com">
        Hubungi Kami: info.inbaf@gmail.com
      </a>
    </p>
    <small>© 2026 INBAF. All rights reserved.</small>
  </div>
</footer>


    </div>
  );
}

createRoot(
  document.getElementById("root")
).render(
  <App />
);
