// ---------- Toast Helper ----------
function showToast(msg) {
  const t = document.getElementById("toast");
  t.textContent = msg;
  t.classList.remove("hidden");
  setTimeout(() => t.classList.add("hidden"), 3200);
}

// ---------- Mobile Nav ----------
document.getElementById("hamburger").addEventListener("click", () => {
  document.getElementById("navLinks").classList.toggle("open");
});

// ---------- Auth State (LocalStorage for instant demo; swap with Firebase/Supabase in prod) ----------
const USERS_KEY = "cblr_users";
const SESSION_KEY = "cblr_current_user";

function getUsers() {
  return JSON.parse(localStorage.getItem(USERS_KEY) || "[]");
}
function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}
function getCurrentUser() {
  return JSON.parse(localStorage.getItem(SESSION_KEY) || "null");
}
function setCurrentUser(user) {
  if (user) localStorage.setItem(SESSION_KEY, JSON.stringify(user));
  else localStorage.removeItem(SESSION_KEY);
  renderAuthUI();
}

function renderAuthUI() {
  const user = getCurrentUser();
  const navActions = document.getElementById("navActions");
  const navUser = document.getElementById("navUser");
  if (user) {
    navActions.classList.add("hidden");
    navUser.classList.remove("hidden");
    document.getElementById("userGreeting").textContent = `Hi, ${user.name.split(" ")[0]}`;
    document.getElementById("userPlanPill").textContent = user.plan || "Free";
  } else {
    navActions.classList.remove("hidden");
    navUser.classList.add("hidden");
  }
}

// Auth Modal Controls
const authModal = document.getElementById("authModal");
const loginForm = document.getElementById("loginForm");
const signupForm = document.getElementById("signupForm");
const tabLogin = document.getElementById("tabLogin");
const tabSignup = document.getElementById("tabSignup");

function openAuth(mode = "login") {
  authModal.classList.remove("hidden");
  if (mode === "signup") {
    tabSignup.classList.add("active");
    tabLogin.classList.remove("active");
    signupForm.classList.remove("hidden");
    loginForm.classList.add("hidden");
  } else {
    tabLogin.classList.add("active");
    tabSignup.classList.remove("active");
    loginForm.classList.remove("hidden");
    signupForm.classList.add("hidden");
  }
}

document.getElementById("btnOpenLogin").addEventListener("click", () => openAuth("login"));
document.getElementById("btnOpenSignup").addEventListener("click", () => openAuth("signup"));
document.getElementById("heroSignupBtn").addEventListener("click", () => openAuth("signup"));
document.getElementById("heroLoginLink").addEventListener("click", (e) => { e.preventDefault(); openAuth("login"); });
document.getElementById("closeAuthModal").addEventListener("click", () => authModal.classList.add("hidden"));
tabLogin.addEventListener("click", () => openAuth("login"));
tabSignup.addEventListener("click", () => openAuth("signup"));

// Sign Up Submit
signupForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = document.getElementById("signupName").value.trim();
  const email = document.getElementById("signupEmail").value.trim().toLowerCase();
  const password = document.getElementById("signupPass").value;
  const users = getUsers();
  if (users.find((u) => u.email === email)) {
    return showToast("Email already registered. Please log in.");
  }
  const newUser = { name, email, password, plan: "Free" };
  users.push(newUser);
  saveUsers(users);
  setCurrentUser(newUser);
  authModal.classList.add("hidden");
  signupForm.reset();
  showToast(`Welcome, ${name}! Account created.`);
});

// Login Submit
loginForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const email = document.getElementById("loginEmail").value.trim().toLowerCase();
  const password = document.getElementById("loginPass").value;
  const user = getUsers().find((u) => u.email === email && u.password === password);
  if (!user) return showToast("Invalid email or password.");
  setCurrentUser(user);
  authModal.classList.add("hidden");
  loginForm.reset();
  showToast(`Welcome back, ${user.name}!`);
});

// Logout
document.getElementById("btnLogout").addEventListener("click", () => {
  setCurrentUser(null);
  showToast("Logged out successfully.");
});

// ---------- Subscription / Payment Modal ----------
let selectedPlan = null;
const payModal = document.getElementById("payModal");

document.querySelectorAll(".btn-subscribe").forEach((btn) => {
  btn.addEventListener("click", () => {
    const user = getCurrentUser();
    if (!user) {
      openAuth("signup");
      return showToast("Please sign up or log in to subscribe.");
    }
    selectedPlan = { name: btn.dataset.plan, amount: btn.dataset.amount };
    document.getElementById("payPlanName").textContent = selectedPlan.name;
    document.getElementById("payPlanAmount").textContent = `₹${Number(selectedPlan.amount).toLocaleString("en-IN")}`;
    payModal.classList.remove("hidden");
  });
});

document.getElementById("closePayModal").addEventListener("click", () => payModal.classList.add("hidden"));

document.getElementById("btnConfirmPay").addEventListener("click", () => {
  const user = getCurrentUser();
  if (!user || !selectedPlan) return;
  user.plan = selectedPlan.name;
  const users = getUsers().map((u) => (u.email === user.email ? user : u));
  saveUsers(users);
  setCurrentUser(user);
  payModal.classList.add("hidden");
  showToast(`${selectedPlan.name} activated for ${user.name}!`);
});

// ---------- Score Simulator ----------
const rangeCorrect = document.getElementById("rangeCorrect");
const rangeWrong = document.getElementById("rangeWrong");

function updateSimulator() {
  let c = Number(rangeCorrect.value);
  let w = Number(rangeWrong.value);
  if (c + w > 150) {
    w = 150 - c;
    rangeWrong.value = w;
  }
  const skipped = 150 - c - w;
  const score = c * 3 - w;
  const accuracy = c + w > 0 ? ((c / (c + w)) * 100).toFixed(1) : "0.0";
  document.getElementById("valCorrect").textContent = c;
  document.getElementById("valWrong").textContent = w;
  document.getElementById("valSkipped").textContent = skipped;
  document.getElementById("valAccuracy").textContent = `${accuracy}%`;
  document.getElementById("valScore").textContent = score;
  const statusEl = document.getElementById("simStatus");
  if (score >= 270) {
    statusEl.textContent = "QUALIFIED (Above 270 Cutoff)";
    statusEl.className = "score-status pass";
  } else {
    statusEl.textContent = `NEED ${270 - score} MORE MARKS`;
    statusEl.className = "score-status fail";
  }
}
rangeCorrect.addEventListener("input", updateSimulator);
rangeWrong.addEventListener("input", updateSimulator);

// ---------- Syllabus Explorer ----------
const syllabusData = [
  { cat: "act", tag: "Customs Act", title: "Definitions, Levy & Exemption", desc: "Sections 1–28, Customs duties, exemptions, and refunds." },
  { cat: "act", tag: "Customs Act", title: "Import & Export Procedures", desc: "Bill of Entry, Shipping Bill, warehousing, and baggage rules." },
  { cat: "tariff", tag: "Tariff", title: "HSN Classification & GIR", desc: "General Rules of Interpretation (1–6) and Section/Chapter notes." },
  { cat: "tariff", tag: "Valuation", title: "Customs Valuation Rules 2007", desc: "Transaction value, Rule 4–9 hierarchy, and loading adjustments." },
  { cat: "ops", tag: "ICEGATE", title: "EDI, SWIFT & e-Sanchit", desc: "Single Window PGAs (FSSAI, BIS, AQCS, CDSCO) and digital filings." },
  { cat: "ops", tag: "Compliance", title: "CBLR 2018 Regulations", desc: "Obligations of Customs Broker (Reg 10), penalties, and appeals." }
];

function renderSyllabus(cat = "all") {
  const grid = document.getElementById("syllabusGrid");
  const filtered = cat === "all" ? syllabusData : syllabusData.filter((i) => i.cat === cat);
  grid.innerHTML = filtered
    .map((i) => `<div class="syl-card"><span>${i.tag}</span><h4>${i.title}</h4><p>${i.desc}</p></div>`)
    .join("");
}
document.querySelectorAll("#syllabusTabs .tab").forEach((t) => {
  t.addEventListener("click", () => {
    document.querySelectorAll("#syllabusTabs .tab").forEach((x) => x.classList.remove("active"));
    t.classList.add("active");
    renderSyllabus(t.dataset.cat);
  });
});

// ---------- Eligibility Checker ----------
document.getElementById("btnCheckElig").addEventListener("click", () => {
  const deg = document.getElementById("eligDegree").value;
  const exp = Number(document.getElementById("eligExp").value);
  const res = document.getElementById("eligResult");
  res.classList.remove("hidden", "ok", "no");

  if (deg === "gcard" || (deg === "mba" && exp >= 2) || (deg === "grad" && exp >= 3)) {
    res.classList.add("ok");
    res.textContent = "Eligible! You meet the general Regulation 5 criteria for the CBLR F-Card exam.";
  } else {
    res.classList.add("no");
    res.textContent = "Not yet eligible under standard rules. Check if you qualify under G-Card experience or postgraduate relaxation.";
  }
});

// ---------- Mini-Mock Quiz ----------
const quizQuestions = [
  { q: "1. What is the passing score in the CBLR Regulation 6 written exam?", opts: ["225/450", "250/450", "270/450", "300/450"], ans: 2, exp: "Candidates must score 60% (270 out of 450) to qualify." },
  { q: "2. Which rule deals with obligations of a Customs Broker under CBLR 2018?", opts: ["Regulation 5", "Regulation 6", "Regulation 10", "Regulation 14"], ans: 2, exp: "Regulation 10 specifies the core obligations of a Customs Broker." },
  { q: "3. Which portal is used to upload supporting documents digitally for Bills of Entry?", opts: ["e-Sanchit", "ODeX", "DGFT", "GSTN"], ans: 0, exp: "e-Sanchit enables paperless uploading of supporting documents on ICEGATE." },
  { q: "4. Under the Customs Valuation Rules 2007, what is the primary method of valuation?", opts: ["Computed Value", "Deductive Value", "Transaction Value", "Residual Method"], ans: 2, exp: "Transaction Value (Rule 3) is the primary basis for customs valuation." },
  { q: "5. Negative marking for each incorrect answer in the CBLR exam is:", opts: ["0.25 marks", "0.50 marks", "1 mark", "No negative marking"], ans: 2, exp: "Each correct answer awards +3 marks and each wrong answer deducts -1 mark." }
];

function renderQuiz() {
  document.getElementById("quizContent").innerHTML = quizQuestions
    .map(
      (item, idx) => `
    <div class="quiz-q" id="q-${idx}">
      <p>${item.q}</p>
      ${item.opts.map((o, oi) => `<label class="quiz-opt"><input type="radio" name="q${idx}" value="${oi}" /> ${o}</label>`).join("")}
      <div class="quiz-exp hidden" id="exp-${idx}"><strong>Explanation:</strong> ${item.exp}</div>
    </div>`
    )
    .join("");
}

document.getElementById("btnSubmitQuiz").addEventListener("click", () => {
  let score = 0;
  let correct = 0;
  quizQuestions.forEach((item, idx) => {
    const picked = document.querySelector(`input[name="q${idx}"]:checked`);
    document.getElementById(`exp-${idx}`).classList.remove("hidden");
    if (picked) {
      if (Number(picked.value) === item.ans) { score += 3; correct++; }
      else { score -= 1; }
    }
  });
  const box = document.getElementById("quizScoreBox");
  box.textContent = `Score: ${score} / 15 (${correct} / 5 correct)`;
  box.classList.remove("hidden");
  document.getElementById("btnSubmitQuiz").classList.add("hidden");
  document.getElementById("btnResetQuiz").classList.remove("hidden");
});

document.getElementById("btnResetQuiz").addEventListener("click", () => {
  renderQuiz();
  document.getElementById("quizScoreBox").classList.add("hidden");
  document.getElementById("btnSubmitQuiz").classList.remove("hidden");
  document.getElementById("btnResetQuiz").classList.add("hidden");
});

// ---------- FAQ ----------
document.querySelectorAll(".faq-q").forEach((btn) => {
  btn.addEventListener("click", () => btn.parentElement.classList.toggle("open"));
});

// ---------- Counselling Form ----------
document.getElementById("contactForm").addEventListener("submit", (e) => {
  e.preventDefault();
  showToast("Request received! Our mentor will contact you shortly.");
  e.target.reset();
});

// ---------- Init ----------
renderAuthUI();
updateSimulator();
renderSyllabus();
renderQuiz();