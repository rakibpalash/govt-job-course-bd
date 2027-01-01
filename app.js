(() => {
  "use strict";
  const subjects = window.COURSE_SUBJECTS;
  const lessons = window.COURSE_LESSONS;
  const storageKey = "prostuti-course-v1";
  const cleanState = () => ({ completed: [], quizScores: {} });
  let state;
  try { state = { ...cleanState(), ...JSON.parse(localStorage.getItem(storageKey) || "{}") }; }
  catch { state = cleanState(); }
  if (!Array.isArray(state.completed)) state.completed = [];
  if (!state.quizScores || typeof state.quizScores !== "object") state.quizScores = {};
  let activeView = "home";
  let selectedLesson = null;
  let activeFilter = "all";
  let toastTimer;
  const liveTopic = "https://app.livemcq.com/app/topic-guru/";
  const subjectSources = { bangla: `${liveTopic}342?examType=0`, english: `${liveTopic}1453?examType=0&ancestors=342`, math: `${liveTopic}1553?examType=0&ancestors=342,1455,1484`, gk: `${liveTopic}1454?examType=0&ancestors=342`, ict: `${liveTopic}1454?examType=0&ancestors=342` };

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const bn = (value) => String(value).replace(/\d/g, (digit) => "০১২৩৪৫৬৭৮৯"[Number(digit)]);
  const subjectFor = (id) => subjects.find((subject) => subject.id === id);
  const lessonIndex = (id) => lessons.findIndex((lesson) => lesson.id === id);
  function save() {
    try { localStorage.setItem(storageKey, JSON.stringify(state)); return true; }
    catch { $(".saved-chip").textContent = "এই ব্রাউজারে সেভ করা যাচ্ছে না"; return false; }
  }
  const completed = (id) => state.completed.includes(id);

  function showToast(message) {
    const toast = $("#toast");
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
  }

  function setView(view) {
    activeView = view;
    $$(".view").forEach((section) => section.classList.add("hidden"));
    $(`#${view}-view`)?.classList.remove("hidden");
    $$(".nav-item").forEach((button) => button.classList.toggle("active", button.dataset.view === view));
    const labels = { home: "আজকের পড়া", course: "সব লেসন", lesson: "লেসন পড়া" };
    $("#crumb-current").textContent = labels[view] || labels.home;
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function renderSubjectNav() {
    $("#subject-nav").innerHTML = subjects.map((subject) => {
      const total = lessons.filter((lesson) => lesson.subject === subject.id).length;
      return `<button class="subject-item" data-subject-filter="${subject.id}"><span class="subject-swatch" style="--subject-color:${subject.color}"></span>${subject.name}<span class="subject-total">${bn(total)}</span></button>`;
    }).join("");
    $("#nav-count").textContent = bn(lessons.length);
  }

  function renderProgress() {
    const done = lessons.filter((lesson) => completed(lesson.id)).length;
    const percent = lessons.length ? Math.round(done / lessons.length * 100) : 0;
    $("#progress-percent").textContent = `${bn(percent)}%`;
    $("#progress-label").textContent = `${bn(done)} / ${bn(lessons.length)} লেসন শেষ`;
    $("#progress-fill").style.width = `${percent}%`;
    $("#progress-fill").parentElement.setAttribute("aria-label", `কোর্সের ${bn(percent)} শতাংশ শেষ`);
    $("#mini-subjects").innerHTML = subjects.map((subject) => {
      const group = lessons.filter((lesson) => lesson.subject === subject.id);
      const count = group.filter((lesson) => completed(lesson.id)).length;
      return `<span class="mini-subject" title="${subject.name}: ${bn(count)}/${bn(group.length)}" style="--subject-color:${subject.color}"><span style="width:${group.length ? count / group.length * 100 : 0}%"></span></span>`;
    }).join("");
    const next = lessons.find((lesson) => !completed(lesson.id)) || lessons[0];
    const subject = subjectFor(next.subject);
    $("#hero-subject").textContent = completed(next.id) ? "আবার ঝালিয়ে নাও" : `${subject.name} · ${bn(next.minutes)} মিনিট`;
    $("#hero-title").textContent = completed(next.id) ? "সব লেসন শেষ—চমৎকার!" : next.title;
    $("#hero-desc").textContent = completed(next.id) ? "চাইলে যেকোনো লেসন আবার খুলে অনুশীলন করতে পারো।" : next.summary;
    $("#continue-button").innerHTML = `${completed(next.id) ? "লেসন আবার খোলো" : "লেসন শুরু করো"} <span>↗</span>`;
    $("#continue-button").dataset.lesson = next.id;
    $("#lesson-preview-grid").innerHTML = lessons.filter((lesson) => !completed(lesson.id)).slice(0, 3).map(previewCard).join("");
    if (!$("#lesson-preview-grid").innerHTML) $("#lesson-preview-grid").innerHTML = lessons.slice(-3).map(previewCard).join("");
    $("#today-date").textContent = new Intl.DateTimeFormat("bn-BD", { weekday: "long", day: "numeric", month: "long" }).format(new Date());
  }

  function previewCard(lesson) {
    const subject = subjectFor(lesson.subject);
    const status = completed(lesson.id) ? "✓ শেষ হয়েছে" : `${bn(lesson.minutes)} মিনিট · লেসন পড়ো`;
    return `<button class="preview-card ${completed(lesson.id) ? "completed" : ""}" data-open-lesson="${lesson.id}" style="--subject-bg:${subject.bg};--subject-ink:${subject.ink}"><span class="preview-top"><span class="subject-pill">${subject.name}</span><span class="preview-number">${bn(String(lessonIndex(lesson.id) + 1).padStart(2, "0"))}</span></span><h3>${lesson.title}</h3><p>${lesson.summary}</p><div class="preview-status">${status}</div></button>`;
  }

  function renderFilters() {
    $("#course-filters").innerHTML = `<button class="filter-chip ${activeFilter === "all" ? "active" : ""}" data-filter="all">সব বিষয়</button>` + subjects.map((subject) => `<button class="filter-chip ${activeFilter === subject.id ? "active" : ""}" data-filter="${subject.id}">${subject.name}</button>`).join("");
  }

  function renderCourse() {
    renderFilters();
    $("#course-list").innerHTML = subjects.filter((subject) => activeFilter === "all" || activeFilter === subject.id).map((subject) => {
      const group = lessons.filter((lesson) => lesson.subject === subject.id);
      const done = group.filter((lesson) => completed(lesson.id)).length;
      return `<section class="course-group"><div class="course-group-header"><span class="subject-swatch" style="--subject-color:${subject.color}"></span><span class="course-group-title">${subject.name}</span><span class="course-group-total">${bn(done)} / ${bn(group.length)} শেষ</span></div><div class="course-group-body">${group.map((lesson) => `<button class="course-row ${completed(lesson.id) ? "completed" : ""}" data-open-lesson="${lesson.id}"><span class="course-row-index">${completed(lesson.id) ? "✓" : bn(String(lessonIndex(lesson.id) + 1).padStart(2, "0"))}</span><span><h3>${lesson.title}</h3><p>${lesson.summary}</p></span><span class="row-arrow">→</span></button>`).join("")}</div></section>`;
    }).join("");
  }

  function renderLesson(lesson) {
    selectedLesson = lesson.id;
    const index = lessonIndex(lesson.id);
    const subject = subjectFor(lesson.subject);
    $("#lesson-position").textContent = `লেসন ${bn(index + 1)} / ${bn(lessons.length)}`;
    $("#lesson-subject-pill").textContent = subject.name;
    $("#lesson-subject-pill").style.setProperty("--subject-bg", subject.bg);
    $("#lesson-subject-pill").style.setProperty("--subject-ink", subject.ink);
    $("#lesson-reading-time").textContent = `পড়ার সময় প্রায় ${bn(lesson.minutes)} মিনিট`;
    $("#lesson-title").textContent = lesson.title;
    $("#lesson-lead").textContent = lesson.summary;
    $("#lesson-content").innerHTML = lesson.content;
    $("#quiz-count").textContent = `${bn(lesson.quiz.length)} প্রশ্ন`;
    $("#quiz-questions").innerHTML = lesson.quiz.map((question, questionIndex) => `<div class="quiz-question" data-question="${questionIndex}"><p>${bn(questionIndex + 1)}. ${question.q}</p>${question.options.map((option, optionIndex) => `<label class="quiz-option"><input type="radio" name="q-${lesson.id}-${questionIndex}" value="${optionIndex}"><span>${option}</span></label>`).join("")}<p class="question-explanation" hidden></p></div>`).join("");
    const previous = state.quizScores[lesson.id];
    $("#quiz-result").textContent = previous ? `আগের কুইজ: ${bn(previous.total)}টির মধ্যে ${bn(previous.score)}টি সঠিক।` : "";
    $("#quiz-result").className = "quiz-result";
    updateCompletion();
    const source = lesson.subject === "math" && lesson.id !== "math-1" ? `${liveTopic}1484?examType=0&ancestors=342,1455` : subjectSources[lesson.subject];
    $("#lesson-source").innerHTML = `আরও অনুশীলন: <a href="${source}" target="_blank" rel="noreferrer">LiveMCQ-তে বিষয়টি খোলো ↗</a>। সেখানে আলাদা লগইন লাগতে পারে।`;
    $("#prev-lesson").disabled = index === 0;
    $("#prev-lesson").style.opacity = index === 0 ? ".4" : "1";
    $("#next-lesson").disabled = index === lessons.length - 1;
    $("#next-lesson").style.opacity = index === lessons.length - 1 ? ".4" : "1";
    $("#prev-lesson").dataset.target = lessons[index - 1]?.id || "";
    $("#next-lesson").dataset.target = lessons[index + 1]?.id || "";
    setView("lesson");
  }

  function openLesson(id) {
    const lesson = lessons.find((item) => item.id === id);
    if (lesson) renderLesson(lesson);
  }

  document.addEventListener("click", (event) => {
    const viewButton = event.target.closest("[data-view]");
    if (viewButton) {
      event.preventDefault();
      activeFilter = "all";
      renderCourse();
      setView(viewButton.dataset.view);
      return;
    }
    const openButton = event.target.closest("[data-open-lesson]");
    if (openButton) { openLesson(openButton.dataset.openLesson); return; }
    const filterButton = event.target.closest("[data-filter]");
    if (filterButton) { activeFilter = filterButton.dataset.filter; renderCourse(); return; }
    const subjectButton = event.target.closest("[data-subject-filter]");
    if (subjectButton) {
      activeFilter = subjectButton.dataset.subjectFilter;
      renderCourse();
      setView("course");
      return;
    }
    if (event.target.closest("#continue-button")) { openLesson($("#continue-button").dataset.lesson); return; }
    if (event.target.closest("#back-button")) { renderCourse(); setView("course"); return; }
    const adjacent = event.target.closest("#prev-lesson, #next-lesson");
    if (adjacent?.dataset.target) { openLesson(adjacent.dataset.target); return; }
    if (event.target.closest("#complete-button")) {
      if (!selectedLesson) return;
      if (!completed(selectedLesson)) {
        state.completed.push(selectedLesson);
        const persisted = save();
        updateCompletion();
        renderProgress();
        renderCourse();
        showToast(persisted ? "লেসন শেষ হিসেবে সেভ হয়েছে ✓" : "শেষ হিসেবে চিহ্নিত হয়েছে। ব্রাউজারে সেভ করা যায়নি।");
      } else {
        state.completed = state.completed.filter((id) => id !== selectedLesson);
        save(); updateCompletion(); renderProgress(); renderCourse();
        showToast("লেসনটি আবার অসমাপ্ত হিসেবে রাখা হলো");
      }
      return;
    }
    if (event.target.closest("#check-quiz")) { checkQuiz(); return; }
    if (event.target.closest("#reset-progress")) {
      if ((state.completed.length || Object.keys(state.quizScores).length) && window.confirm("তোমার সেভ করা লেসন-অগ্রগতি ও কুইজের নম্বর মুছবে?")) {
        state = cleanState(); const persisted = save(); renderProgress(); renderCourse();
        if (activeView === "lesson" && selectedLesson) renderLesson(lessons[lessonIndex(selectedLesson)]);
        showToast(persisted ? "অগ্রগতি মুছে ফেলা হয়েছে" : "ব্রাউজারের সেভ করা অগ্রগতি মোছা যায়নি");
      }
    }
  });

  function updateCompletion() {
    const done = completed(selectedLesson);
    $("#complete-button").classList.toggle("is-complete", done);
    $("#complete-button").setAttribute("aria-pressed", String(done));
    $("#complete-button").innerHTML = done ? "✓ <span>শেষ হয়েছে</span>" : "✓ <span>লেসন শেষ করেছি</span>";
    $("#complete-title").textContent = done ? "এই লেসনটি শেষ করা হয়েছে" : "লেসন শেষ?";
  }

  function checkQuiz() {
    const lesson = lessons.find((item) => item.id === selectedLesson);
    if (!lesson) return;
    let score = 0;
    let answered = 0;
    lesson.quiz.forEach((question, questionIndex) => {
      const block = $(`[data-question="${questionIndex}"]`, $("#quiz-questions"));
      const selected = $(`input[name="q-${lesson.id}-${questionIndex}"]:checked`, block);
      const explanation = $(".question-explanation", block);
      if (selected) answered++;
      const isCorrect = selected && Number(selected.value) === question.answer;
      if (isCorrect) score++;
      $$(".quiz-option", block).forEach((label, optionIndex) => {
        label.classList.toggle("correct", optionIndex === question.answer);
        label.classList.toggle("incorrect", Boolean(selected) && optionIndex === Number(selected.value) && !isCorrect);
      });
      explanation.hidden = false;
      explanation.textContent = `${isCorrect ? "সঠিক। " : "সঠিক উত্তর: "}${question.options[question.answer]} — ${question.why}`;
    });
    state.quizScores[lesson.id] = { score, total: lesson.quiz.length, at: new Date().toISOString() };
    save();
    const result = $("#quiz-result");
    result.className = `quiz-result ${score === lesson.quiz.length ? "good" : "try-again"}`;
    result.textContent = answered < lesson.quiz.length
      ? `${bn(answered)} / ${bn(lesson.quiz.length)}টির উত্তর দিয়েছ। ওপরে সঠিক উত্তর ও ব্যাখ্যা দেখো।`
      : `${bn(lesson.quiz.length)}টির মধ্যে ${bn(score)}টি সঠিক। উত্তরের ব্যাখ্যা ওপরে দেওয়া আছে।`;
  }

  renderSubjectNav();
  renderProgress();
  renderCourse();
})();
