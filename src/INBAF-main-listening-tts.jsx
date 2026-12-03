import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import "./styles.css";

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

const questions = [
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
    "Beginner",
    "Basic words, greetings, and simple everyday expressions."
  ],
  [
    "A2",
    "Elementary",
    "Simple communication about familiar topics and routines."
  ],
  [
    "B1",
    "Intermediate",
    "Can handle familiar academic and everyday situations."
  ],
  [
    "B2",
    "Upper Intermediate",
    "Can understand and communicate with greater independence."
  ],
  [
    "C1",
    "Advanced",
    "Effective Indonesian for academic and professional contexts."
  ],
  [
    "C2",
    "Proficient",
    "Highly proficient, flexible, and precise language use."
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
  const [page, setPage] = useState("home");
  const [session, setSession] = useState(getSession());

  const [authMode, setAuthMode] = useState("login");

  const [auth, setAuth] = useState({
    name: "",
    email: "",
    password: "",
    country: "",
    university: ""
  });

  const [authError, setAuthError] = useState("");

  const [current, setCurrent] = useState(0);

  const [answers, setAnswers] = useState(
    Array(questions.length).fill(null)
  );

  const [result, setResult] = useState(null);

  const [profile, setProfile] = useState({
    country: "",
    university: ""
  });

  const [testStarted, setTestStarted] = useState(false);

  const [timeLeft, setTimeLeft] =
    useState(TEST_DURATION);

  useEffect(() => {
    if (session) {
      setProfile({
        country: session.country || "",
        university: session.university || ""
      });
    }
  }, [session]);

  /*
    Get only results belonging to the logged-in student.
  */
  const studentResults = useMemo(() => {
    if (!session) {
      return [];
    }

    return getResults().filter(
      (item) => item.userId === session.id
    );
  }, [session, result, page]);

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
  }

  function openAuth(mode = "login") {
    setAuthMode(mode);
    setAuthError("");
    setPage("auth");
  }

  function submitAuth(event) {
    event.preventDefault();

    const users = getUsers();

    if (authMode === "register") {
      if (
        !auth.name ||
        !auth.email ||
        !auth.password
      ) {
        setAuthError(
          "Please complete your name, email, and password."
        );
        return;
      }

      if (
        users.some(
          (user) =>
            user.email.toLowerCase() ===
            auth.email.toLowerCase()
        )
      ) {
        setAuthError(
          "An account with this email already exists."
        );
        return;
      }

      const user = {
        id: Date.now(),
        name: auth.name,
        email: auth.email,
        password: auth.password,
        country: auth.country,
        university: auth.university
      };

      users.push(user);

      saveUsers(users);
      saveSession(user);

      setSession(user);
      navigate("dashboard");

      return;
    }

    const user = users.find(
      (item) =>
        item.email.toLowerCase() ===
          auth.email.toLowerCase() &&
        item.password === auth.password
    );

    if (!user) {
      setAuthError(
        "Email or password is incorrect. Please check your account."
      );
      return;
    }

    saveSession(user);
    setSession(user);
    navigate("dashboard");
  }

  function logout() {
    stopListeningAudio();
    localStorage.removeItem("inbaf_session");
    setSession(null);
    setTestStarted(false);
    navigate("home");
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
    setTimeLeft(TEST_DURATION);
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
    setTimeLeft(TEST_DURATION);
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
  function playListeningAudio(text, level = "A1") {
    if (!("speechSynthesis" in window) || !("SpeechSynthesisUtterance" in window)) {
      window.alert(
        "Audio playback is not supported by this browser. Please use the latest version of Chrome or Edge."
      );
      return;
    }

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
  function finishTest(autoSubmitted = false) {
    const score = answers.reduce(
      (total, answer, index) => {
        return (
          total +
          (answer === questions[index].answer
            ? 1
            : 0)
        );
      },
      0
    );

    const percentage = Math.round(
      (score / questions.length) * 100
    );

    const level =
      determineLevel(percentage);

    const assessment = {
      id: Date.now(),
      userId: session ? session.id : null,
      date: new Date().toLocaleDateString(),
      score,
      total: questions.length,
      pct: percentage,
      level,
      autoSubmitted,
      skills: skillScores
    };

    const allResults = getResults();

    allResults.unshift(assessment);

    saveResults(allResults);

    setResult(assessment);
    setTestStarted(false);
    navigate("result");
  }

  function saveProfile(event) {
    event.preventDefault();

    const users = getUsers();

    const updated = {
      ...session,
      ...profile
    };

    saveUsers(
      users.map((user) =>
        user.id === session.id
          ? updated
          : user
      )
    );

    saveSession(updated);
    setSession(updated);

    navigate("dashboard");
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
        <div className="logo">
          I
        </div>

        <div>
          <div className="brand-name">
            INBAF
          </div>

          <div className="brand-sub">
            Indonesian Language Assessment
          </div>
        </div>
      </div>

      <nav>

        {!session ? (
          <>
            <button
              onClick={() =>
                navigate("home")
              }
            >
              Home
            </button>

            <button
              onClick={() =>
                navigate("about")
              }
            >
              About
            </button>

            <button
              onClick={() =>
                navigate("levels")
              }
            >
              Levels
            </button>

            <button
              className="nav-primary"
              onClick={() =>
                openAuth("login")
              }
            >
              Student Login
            </button>
          </>
        ) : (
          <>
            <button
              onClick={() =>
                navigate("dashboard")
              }
            >
              Dashboard
            </button>

            <button
              onClick={() =>
                navigate("profile")
              }
            >
              Profile
            </button>

            <button
              className="nav-primary"
              onClick={startTest}
            >
              Placement Test
            </button>

            <button
              className="avatar"
              onClick={logout}
            >
              {session.name
                ?.charAt(0)
                .toUpperCase()}{" "}
              · Sign out
            </button>
          </>
        )}

      </nav>

    </header>
  );

  return (
    <div className="app">

      <Nav />

      <main>

        {/* =========================
            HOME
        ========================= */}
        {page === "home" && (
          <section className="hero">

            <div>

              <span className="eyebrow">
                FOR INTERNATIONAL STUDENTS
              </span>

              <h1>
                Discover your
                <br />
                <span>
                  Indonesian level.
                </span>
              </h1>

              <p>
                INBAF helps international
                students identify their
                Indonesian language
                proficiency, track progress,
                and start learning at the
                right level.
              </p>

              <div className="hero-actions">

                <button
                  className="btn primary"
                  onClick={() =>
                    openAuth("register")
                  }
                >
                  Create Student Account →
                </button>

                <button
                  className="btn secondary"
                  onClick={() =>
                    openAuth("login")
                  }
                >
                  Student Login
                </button>

              </div>

              <div className="trust-row">
                <span>
                  ✓ Academic-oriented
                </span>

                <span>
                  ✓ A1–C2 reference
                </span>

                <span>
                  ✓ Student dashboard
                </span>
              </div>

            </div>

            <div className="hero-card">

              <div className="mini-header">
                <span>
                  STUDENT DASHBOARD
                </span>

                <span>
                  INBAF v2.1
                </span>
              </div>

              <div className="dash-preview">

                <div className="preview-avatar">
                  S
                </div>

                <div>
                  <b>
                    Welcome, Student
                  </b>

                  <small>
                    International Student
                  </small>
                </div>

              </div>

              <div className="preview-stat">
                <b>
                  Not assessed yet
                </b>

                <span>
                  Placement status
                </span>
              </div>

              <div className="bar">
                <i
                  style={{
                    width: "38%"
                  }}
                />
              </div>

              <small>
                Build your Indonesian
                proficiency profile
              </small>

            </div>

          </section>
        )}

        {/* =========================
            AUTH
        ========================= */}
        {page === "auth" && (
          <section className="auth-page">

            <div className="auth-card">

              <div className="auth-heading">

                <span className="eyebrow">
                  {authMode === "login"
                    ? "STUDENT PORTAL"
                    : "CREATE YOUR ACCOUNT"}
                </span>

                <h2>
                  {authMode === "login"
                    ? "Welcome back."
                    : "Start your INBAF profile."}
                </h2>

                <p>
                  {authMode === "login"
                    ? "Sign in to access your assessment dashboard."
                    : "Register as an international student to begin your Indonesian placement journey."}
                </p>

              </div>

              <div className="auth-tabs">

                <button
                  className={
                    authMode === "login"
                      ? "active"
                      : ""
                  }
                  onClick={() =>
                    setAuthMode("login")
                  }
                >
                  Login
                </button>

                <button
                  className={
                    authMode === "register"
                      ? "active"
                      : ""
                  }
                  onClick={() =>
                    setAuthMode("register")
                  }
                >
                  Register
                </button>

              </div>

              <form
                onSubmit={submitAuth}
                className="form"
              >

                {authMode ===
                  "register" && (
                  <>
                    <label>
                      Full name

                      <input
                        value={auth.name}
                        onChange={(event) =>
                          setAuth({
                            ...auth,
                            name:
                              event.target
                                .value
                          })
                        }
                        placeholder="e.g., Maria Santos"
                      />
                    </label>

                    <div className="two">

                      <label>
                        Country

                        <input
                          value={
                            auth.country
                          }
                          onChange={(event) =>
                            setAuth({
                              ...auth,
                              country:
                                event.target
                                  .value
                            })
                          }
                          placeholder="e.g., Philippines"
                        />
                      </label>

                      <label>
                        University

                        <input
                          value={
                            auth.university
                          }
                          onChange={(event) =>
                            setAuth({
                              ...auth,
                              university:
                                event.target
                                  .value
                            })
                          }
                          placeholder="University name"
                        />
                      </label>

                    </div>
                  </>
                )}

                <label>
                  Email address

                  <input
                    type="email"
                    value={auth.email}
                    onChange={(event) =>
                      setAuth({
                        ...auth,
                        email:
                          event.target.value
                      })
                    }
                    placeholder="student@example.com"
                  />
                </label>

                <label>
                  Password

                  <input
                    type="password"
                    value={
                      auth.password
                    }
                    onChange={(event) =>
                      setAuth({
                        ...auth,
                        password:
                          event.target.value
                      })
                    }
                    placeholder="••••••••"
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
                >
                  {authMode === "login"
                    ? "Sign in to INBAF"
                    : "Create account"}
                </button>

              </form>

              <p className="auth-switch">

                {authMode === "login"
                  ? "New to INBAF?"
                  : "Already have an account?"}

                {" "}

                <button
                  onClick={() =>
                    setAuthMode(
                      authMode === "login"
                        ? "register"
                        : "login"
                    )
                  }
                >
                  {authMode === "login"
                    ? "Create an account"
                    : "Sign in"}
                </button>

              </p>

              <small className="demo-note">
                Prototype note: accounts
                and assessment results are
                stored locally in this browser.
              </small>

            </div>

          </section>
        )}

        {/* =========================
            DASHBOARD
        ========================= */}
        {page === "dashboard" &&
          session && (
            <section className="dashboard content">

              <div className="dash-head">

                <div>

                  <span className="eyebrow">
                    STUDENT DASHBOARD
                  </span>

                  <h2>
                    Welcome,{" "}
                    {
                      session.name.split(
                        " "
                      )[0]
                    }
                    .
                  </h2>

                  <p className="lead">
                    Your Indonesian
                    learning and
                    assessment overview.
                  </p>

                </div>

                <button
                  className="btn primary"
                  onClick={startTest}
                >
                  Take Placement Test →
                </button>

              </div>

              <div className="stats">

                <div>
                  <span>
                    Current level
                  </span>

                  <b>
                    {studentResults[0]
                      ?.level || "—"}
                  </b>

                  <small>
                    {studentResults.length
                      ? "Latest assessment"
                      : "Not assessed yet"}
                  </small>
                </div>

                <div>
                  <span>
                    Latest score
                  </span>

                  <b>
                    {studentResults[0]
                      ? studentResults[0]
                          .pct + "%"
                      : "—"}
                  </b>

                  <small>
                    {studentResults[0]
                      ?.date ||
                      "Take your first test"}
                  </small>
                </div>

                <div>
                  <span>
                    Assessments
                  </span>

                  <b>
                    {studentResults.length}
                  </b>

                  <small>
                    Completed tests
                  </small>
                </div>

              </div>

              <div className="dash-grid">

                <div className="panel">

                  <div className="panel-head">
                    <h3>
                      Assessment journey
                    </h3>

                    <span>
                      Placement
                    </span>
                  </div>

                  <div className="journey">

                    <div className="step done">

                      <i>1</i>

                      <div>
                        <b>
                          Student profile
                        </b>

                        <small>
                          Account created
                        </small>
                      </div>

                    </div>

                    <div
                      className={
                        "step " +
                        (studentResults.length
                          ? "done"
                          : "")
                      }
                    >

                      <i>2</i>

                      <div>
                        <b>
                          Placement test
                        </b>

                        <small>
                          {studentResults.length
                            ? "Completed"
                            : "Ready to begin"}
                        </small>
                      </div>

                    </div>

                    <div className="step">

                      <i>3</i>

                      <div>
                        <b>
                          Learning
                          recommendation
                        </b>

                        <small>
                          Coming next
                        </small>
                      </div>

                    </div>

                  </div>

                </div>

                <div className="panel">

                  <div className="panel-head">

                    <h3>
                      Profile
                    </h3>

                    <button
                      onClick={() =>
                        navigate(
                          "profile"
                        )
                      }
                    >
                      Edit
                    </button>

                  </div>

                  <div className="profile-summary">

                    <b>
                      {session.name}
                    </b>

                    <span>
                      {session.email}
                    </span>

                    <span>
                      {session.country ||
                        "Country not set"}{" "}
                      ·{" "}
                      {session.university ||
                        "University not set"}
                    </span>

                  </div>

                </div>

              </div>

              {studentResults.length >
                0 && (
                <div className="panel history">

                  <div className="panel-head">

                    <h3>
                      Assessment history
                    </h3>

                    <button
                      onClick={startTest}
                    >
                      Retake
                    </button>

                  </div>

                  <table>

                    <thead>
                      <tr>
                        <th>Date</th>
                        <th>Level</th>
                        <th>Score</th>
                        <th>Status</th>
                      </tr>
                    </thead>

                    <tbody>

                      {studentResults
                        .slice(0, 5)
                        .map((item) => (
                          <tr key={item.id}>

                            <td>
                              {item.date}
                            </td>

                            <td>
                              <b className="level-pill">
                                {item.level}
                              </b>
                            </td>

                            <td>
                              {item.pct}%
                            </td>

                            <td>
                              <span className="status">
                                {item.autoSubmitted
                                  ? "Auto-submitted"
                                  : "Completed"}
                              </span>
                            </td>

                          </tr>
                        ))}

                    </tbody>

                  </table>

                </div>
              )}

            </section>
          )}

        {/* =========================
            PROFILE
        ========================= */}
        {page === "profile" &&
          session && (
            <section className="content">

              <span className="eyebrow">
                STUDENT PROFILE
              </span>

              <h2>
                My profile
              </h2>

              <p className="lead">
                Keep your academic
                information up to date.
              </p>

              <form
                className="profile-card form"
                onSubmit={saveProfile}
              >

                <label>
                  Full name

                  <input
                    value={session.name}
                    disabled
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
                    Country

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
                    University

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
                  Save profile
                </button>

              </form>

            </section>
          )}

        {/* =========================
            TEST INSTRUCTIONS
        ========================= */}
        {page === "instructions" &&
          session && (
            <section className="content">

              <span className="eyebrow">
                PLACEMENT TEST
              </span>

              <h2>
                Indonesian Language
                Placement Test
              </h2>

              <p className="lead">
                This assessment is
                designed to estimate
                your current Indonesian
                proficiency.
              </p>

              <div className="cards three">

                <article>
                  <b>
                    20 Questions
                  </b>

                  <p>
                    Vocabulary, grammar,
                    reading, and listening.
                  </p>
                </article>

                <article>
                  <b>
                    25 Minutes
                  </b>

                  <p>
                    The assessment has
                    a time limit.
                  </p>
                </article>

                <article>
                  <b>
                    A1–C2
                  </b>

                  <p>
                    Your result will
                    include a prototype
                    proficiency level.
                  </p>
                </article>

              </div>

              <div className="panel">

                <h3>
                  Before you begin
                </h3>

                <ul>
                  <li>
                    Answer every question
                    as carefully as possible.
                  </li>

                  <li>
                    You can move backward
                    and forward between
                    questions.
                  </li>

                  <li>
                    The test will be
                    automatically submitted
                    when the timer reaches
                    zero.
                  </li>

                  <li>
                    Do not refresh the
                    browser during the test.
                  </li>
                </ul>

                <button
                  className="btn primary"
                  onClick={beginTest}
                >
                  Begin Placement Test →
                </button>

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
                    PLACEMENT TEST
                  </span>

                  <h2>
                    Question{" "}
                    {current + 1} of{" "}
                    {questions.length}
                  </h2>

                </div>

                <div className="progress-box">

                  <span>
                    {progress}% answered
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
                    Time remaining:{" "}
                    {formatTime(timeLeft)}
                  </strong>

                </div>

              </div>

              <div className="test-card">

                <span className="skill-tag">
                  {questions[current].skill}
                </span>

                {questions[current]
                  .passage && (
                  <div className="reading-passage">
                    <b>
                      Read the text:
                    </b>

                    <p>
                      {
                        questions[current]
                          .passage
                      }
                    </p>
                  </div>
                )}

                {questions[current].audioText && (
                  <div className="reading-passage listening-player">
                    <b>Listening audio</b>
                    <p>
                      Listen to the Indonesian statement, then answer the question below.
                      The transcript is hidden so you can practise listening comprehension.
                    </p>
                    <div className="test-actions listening-controls">
                      <button
                        className="btn primary"
                        type="button"
                        onClick={() =>
                          playListeningAudio(
                            questions[current].audioText,
                            questions[current].level
                          )
                        }
                      >
                        ▶ Play Audio
                      </button>
                      <button
                        className="btn secondary"
                        type="button"
                        onClick={stopListeningAudio}
                      >
                        ■ Stop Audio
                      </button>
                    </div>
                    <small>
                      Synthetic speech · Indonesian (id-ID) · Playback speed adjusted by item level.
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
                    ← Previous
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
                      Next →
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
                      Submit Test
                    </button>
                  )}

                </div>

              </div>

              <p className="test-note">
                Prototype assessment:
                the listening items currently
                use text simulation. Real audio
                files can be added in the next
                iteration.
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
                ASSESSMENT RESULT
              </span>

              <h2>
                Your placement result
              </h2>

              <div className="result-layout">

                <div className="result-main">

                  <div className="big-level">
                    {result.level}
                  </div>

                  <div>

                    <span className="muted">
                      Estimated proficiency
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
                      Score{" "}
                      <b>
                        {result.score}/
                        {result.total}
                      </b>

                      {" · "}

                      {result.pct}%
                    </p>

                  </div>

                </div>

                <div className="recommend">

                  <b>
                    Assessment summary
                  </b>

                  <p>
                    {result.score} of{" "}
                    {result.total} questions
                    answered correctly.
                  </p>

                  {result.autoSubmitted && (
                    <p>
                      The assessment was
                      automatically submitted
                      because the time limit
                      expired.
                    </p>
                  )}

                  <button
                    className="btn primary"
                    onClick={() =>
                      navigate(
                        "dashboard"
                      )
                    }
                  >
                    Back to Dashboard
                  </button>

                </div>

              </div>

              <h3 className="section-title">
                Skill profile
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
                          {skill.skill}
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

              <div className="panel">

                <h3>
                  Prototype proficiency
                  interpretation
                </h3>

                <p>
                  {levels.find(
                    (level) =>
                      level[0] ===
                      result.level
                  )[2]}
                </p>

                <small>
                  This classification is
                  currently a prototype
                  scoring rule and should
                  not be interpreted as a
                  validated CEFR placement.
                </small>

              </div>

            </section>
          )}

        {/* =========================
            ABOUT
        ========================= */}
        {page === "about" && (
          <section className="content">

            <span className="eyebrow">
              ABOUT INBAF
            </span>

            <h2>
              A digital assessment
              experience for
              international students.
            </h2>

            <p className="lead">
              INBAF combines placement
              assessment with a
              student-centered digital
              profile.
            </p>

            <div className="cards three">

              <article>
                <b>
                  Student Account
                </b>

                <p>
                  Create a personal
                  profile and access
                  assessment history.
                </p>
              </article>

              <article>
                <b>
                  Assessment Engine
                </b>

                <p>
                  Complete a structured
                  Indonesian placement
                  assessment.
                </p>
              </article>

              <article>
                <b>
                  Student Dashboard
                </b>

                <p>
                  See your level, score,
                  assessment journey,
                  and profile.
                </p>
              </article>

            </div>

          </section>
        )}

        {/* =========================
            LEVELS
        ========================= */}
        {page === "levels" && (
          <section className="content">

            <span className="eyebrow">
              PROFICIENCY FRAMEWORK
            </span>

            <h2>
              Indonesian proficiency
              levels
            </h2>

            <p className="lead">
              A1–C2 reference framework
              for placement and future
              learning recommendations.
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

      <footer>

        <div>
          <b>INBAF</b>
          {" · "}
          Indonesian Language
          Assessment
        </div>

        <div>
          Prototype v2.1 ·
          Placement Test Engine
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