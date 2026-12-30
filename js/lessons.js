
/* =====================================
   LUGHATI - LESSON ENGINE
   Version 1.0
===================================== */

"use strict";

const LughatiLessons = (() => {

  const DATA_URL = "data/lessons.json";
  const STORAGE_KEY = "lughati_learning_progress";

  let lessons = [];
  let currentLesson = null;
  let currentQuestion = 0;
  let correctAnswers = 0;
  let answered = false;

  const getProgress = () => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {
        points: 0,
        completed: [],
        attempts: 0
      };
    } catch {
      return { points: 0, completed: [], attempts: 0 };
    }
  };

  const saveProgress = (progress) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  };

  const escapeHTML = (value) => {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    })[char]);
  };

  async function loadLessons() {
    try {
      const response = await fetch(DATA_URL);

      if (!response.ok) {
        throw new Error("Lessons could not be loaded");
      }

      const data = await response.json();
      lessons = Array.isArray(data.lessons) ? data.lessons : [];

      renderLessons();

      return lessons;
    } catch (error) {
      console.error("Lughati:", error);

      const root = document.getElementById("lughati-lessons");

      if (root) {
        root.textContent = "تعذر تحميل الدروس. حاول تحديث الصفحة.";
      }

      return [];
    }
  }

  function createInterface() {
    let root = document.getElementById("lughati-lessons");

    if (!root) {
      root = document.createElement("section");
      root.id = "lughati-lessons";

      const main = document.querySelector("main") || document.body;
      main.appendChild(root);
    }

    return root;
  }

  function renderLessons() {
    const root = createInterface();
    const progress = getProgress();

    root.innerHTML = `
      <div class="card">
        <h2>📚 أكاديمية Lughati</h2>
        <p>اختر درساً وابدأ رحلة التعلم.</p>

        <div class="grid">
          <div class="card">
            <strong>⭐ النقاط</strong>
            <h2>${progress.points}</h2>
          </div>

          <div class="card">
            <strong>🏆 الدروس المكتملة</strong>
            <h2>${progress.completed.length}</h2>
          </div>
        </div>

        <h3>دروس المستوى A1</h3>

        <div id="lesson-list">
          ${lessons.map((lesson, index) => `
            <div class="card">
              <h3>${escapeHTML(lesson.title_ar)}</h3>
              <p>${escapeHTML(lesson.title)}</p>
              <p>⏱️ ${lesson.duration_minutes || 10} دقائق</p>
              <button class="button" data-lesson="${index}">
                ابدأ الدرس
              </button>
            </div>
          `).join("")}
        </div>

        <div id="lesson-view"></div>
      </div>
    `;

    root.querySelectorAll("[data-lesson]").forEach(button => {
      button.addEventListener("click", () => {
        openLesson(Number(button.dataset.lesson));
      });
    });
  }

  function openLesson(index) {
    currentLesson = lessons[index];

    if (!currentLesson) return;

    currentQuestion = 0;
    correctAnswers = 0;
    answered = false;

    renderLessonContent();
  }

  function renderLessonContent() {
    const view = document.getElementById("lesson-view");

    if (!view || !currentLesson) return;

    const words = currentLesson.words || [];
    const phrases = currentLesson.phrases || [];
    const examples = currentLesson.examples || [];

    const vocabulary = [...words, ...phrases];

    view.innerHTML = `
      <div class="card">
        <h2>${escapeHTML(currentLesson.title_ar)}</h2>
        <h3>${escapeHTML(currentLesson.title)}</h3>

        ${currentLesson.explanation_ar
          ? `<p>${escapeHTML(currentLesson.explanation_ar)}</p>`
          : ""}

        ${vocabulary.length ? `
          <h3>📖 الكلمات والعبارات</h3>
          ${vocabulary.map(item => `
            <div class="lesson">
              <strong>${escapeHTML(item.english)}</strong>
              <span>${escapeHTML(item.arabic)}</span>
            </div>
            ${item.example ? `<p>${escapeHTML(item.example)}</p>` : ""}
          `).join("")}
        ` : ""}

        ${examples.length ? `
          <h3>أمثلة</h3>
          ${examples.map(item => `
            <div class="lesson">
              <strong>${escapeHTML(item.english)}</strong>
              <span>${escapeHTML(item.arabic)}</span>
            </div>
          `).join("")}
        ` : ""}

        <div id="quiz-area"></div>

        <button class="button" id="finish-lesson">
          إنهاء الدرس
        </button>

        <p id="lesson-feedback"></p>
      </div>
    `;

    document.getElementById("finish-lesson")
      .addEventListener("click", finishLesson);

    renderQuestion();
  }

  function renderQuestion() {
    const area = document.getElementById("quiz-area");
    const questions = currentLesson?.quiz || [];

    if (!area) return;

    if (!questions.length) {
      area.innerHTML = "<p>لا يوجد اختبار لهذا الدرس حالياً.</p>";
      return;
    }

    if (currentQuestion >= questions.length) {
      area.innerHTML = `
        <h3>🎉 انتهى الاختبار!</h3>
        <p>إجابات صحيحة: ${correctAnswers} من ${questions.length}</p>
      `;
      return;
    }

    const question = questions[currentQuestion];
    answered = false;

    area.innerHTML = `
      <h3>🧠 اختبار الدرس</h3>
      <p>السؤال ${currentQuestion + 1} من ${questions.length}</p>
      <h3>${escapeHTML(question.question_ar)}</h3>
      <p>${escapeHTML(question.question)}</p>

      <div id="answer-options">
        ${question.options.map((option, index) => `
          <button class="button quiz-option"
            data-answer="${index}"
            style="margin:5px">
            ${escapeHTML(option)}
          </button>
        `).join("")}
      </div>

      <p id="answer-feedback"></p>

      <button class="button" id="next-question" hidden>
        السؤال التالي
      </button>
    `;

    area.querySelectorAll("[data-answer]").forEach(button => {
      button.addEventListener("click", () => {
        checkAnswer(Number(button.dataset.answer));
      });
    });

    document.getElementById("next-question")
      .addEventListener("click", () => {
        currentQuestion++;
        renderQuestion();
      });
  }

  function checkAnswer(selected) {
    if (answered) return;

    answered = true;

    const question = currentLesson.quiz[currentQuestion];
    const feedback = document.getElementById("answer-feedback");
    const buttons = document.querySelectorAll(".quiz-option");

    const correct = selected === question.answer;

    if (correct) {
      correctAnswers++;

      feedback.textContent = "أحسنت! إجابة صحيحة 🎉";
      feedback.style.color = "green";
    } else {
      feedback.textContent = "إجابة غير صحيحة. حاول التعلم والاستمرار 💪";
      feedback.style.color = "red";
    }

    buttons.forEach(button => {
      button.disabled = true;
    });

    const next = document.getElementById("next-question");
    next.hidden = false;

    if (currentQuestion === currentLesson.quiz.length - 1) {
      next.textContent = "عرض النتيجة";
    }
  }

  function finishLesson() {
    if (!currentLesson) return;

    const progress = getProgress();

    const alreadyCompleted =
      progress.completed.includes(currentLesson.id);

    if (!alreadyCompleted) {
      progress.completed.push(currentLesson.id);
      progress.points += correctAnswers * 10 + 5;
    }

    progress.attempts++;

    saveProgress(progress);

    const feedback = document.getElementById("lesson-feedback");

    feedback.textContent =
      `أكملت الدرس! نقاطك الجديدة: ${progress.points} ⭐`;

    renderLessons();
  }

  function getStatistics() {
    return getProgress();
  }

  return {
    loadLessons,
    openLesson,
    getStatistics
  };

})();

document.addEventListener("DOMContentLoaded", () => {
  LughatiLessons.loadLessons();
});
