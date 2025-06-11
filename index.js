import { questions } from "./data/index.js";

// DOM Elements
const form = document.getElementById("nameForm");
const InputName = document.getElementById("hero-content");
const questionBox = document.getElementsByClassName("question-container")[0];
const submitButton = document.querySelector(".submit-btn");
const nextButton = document.getElementsByClassName("next-btn")[0];
const prevButton = document.getElementsByClassName("prev-btn")[0];

// Game State
let currentQuestionIndex = 0;
let correctAnswers = 0;
let wrongAnswers = 0;
let timerInterval;
let timeLeft = 60;

if (document.querySelector(".stats-container")) {
  updateTotalStats();
}

if (
  form &&
  InputName &&
  questionBox &&
  submitButton &&
  nextButton &&
  prevButton
) {
  form.addEventListener("submit", (e) => e.preventDefault());

  submitButton.addEventListener("click", startGame);
  nextButton.addEventListener("click", handleNext);
  prevButton.addEventListener("click", handlePrev);
}

function startGame() {
  const userName = document.getElementById("playerName").value.trim();
  if (!userName) {
    alert("الرجاء إدخال اسمك");
    return;
  }

  InputName.style.display = "none";
  questionBox.style.display = "block";
  localStorage.setItem("userName", userName);

  // Reset game state
  correctAnswers = wrongAnswers = currentQuestionIndex = 0;
  startTimer();
  displayQuestion();
}

function handleNext() {
  const selectedRadio = document.querySelector("input[name='answer']:checked");
  if (!selectedRadio) {
    alert("من فضلك قم باختيار إجابة للمتابعة");
    return;
  }

  checkAnswer(selectedRadio.value);

  if (currentQuestionIndex < questions.length - 1) {
    currentQuestionIndex++;
    displayQuestion();
  } else {
    saveResults();
    window.location.href = "pages/results.html";
  }
}

function handlePrev() {
  if (currentQuestionIndex > 0) {
    currentQuestionIndex--;
    displayQuestion();
  }
}

function startTimer() {
  timeLeft = 60;
  const timerElement = document.getElementById("timer");
  timerElement.textContent = timeLeft;
  clearInterval(timerInterval);

  timerInterval = setInterval(() => {
    timeLeft--;
    timerElement.textContent = timeLeft;

    if (timeLeft <= 10) timerElement.classList.add("warning");
    if (timeLeft <= 0) {
      clearInterval(timerInterval);
      saveResults();
      window.location.href = "index.html";
    }
  }, 1000);
}

function displayQuestion() {
  const question = questions[currentQuestionIndex];
  document.getElementsByClassName("question-title")[0].innerHTML =
    question.question;

  const answerElements = document.getElementsByClassName("answer-text");
  const answerInputs = document.getElementsByName("answer");

  question.answers.forEach((answer, index) => {
    answerElements[index].innerHTML = answer;
    answerInputs[index].checked = false;
  });

  prevButton.disabled = currentQuestionIndex === 0;
}

function checkAnswer(index) {
  const selectedAnswer = parseInt(index);
  const correctAnswer = questions[currentQuestionIndex].correctAnswerIndex;
  selectedAnswer === correctAnswer ? correctAnswers++ : wrongAnswers++;
}

// Results Management
function saveResults() {
  const results = JSON.parse(localStorage.getItem("quizResults") || "[]");
  results.push({
    userName: localStorage.getItem("userName"),
    correctAnswers,
    wrongAnswers,
    createdAt: new Date().toLocaleString(),
  });
  localStorage.setItem("quizResults", JSON.stringify(results));
}

function updateTotalStats() {
  const results = JSON.parse(localStorage.getItem("quizResults") || "[]");
  const stats = results.reduce(
    (acc, result) => ({
      plays: acc.plays + 1,
      correct: acc.correct + result.correctAnswers,
      wrong: acc.wrong + result.wrongAnswers,
    }),
    { plays: 0, correct: 0, wrong: 0 }
  );

  document.getElementById("totalPlays").textContent = stats.plays || 0;
  document.getElementById("totalCorrect").textContent = stats.correct || 0;
  document.getElementById("totalWrong").textContent = stats.wrong || 0;
}

function displayResults() {
  const resultsTable = document.querySelector(".results-table");
  if (!resultsTable) return;

  const results = JSON.parse(localStorage.getItem("quizResults") || "[]");
  const tbody = resultsTable.querySelector("tbody");

  tbody.innerHTML =
    results.length === 0
      ? `<tr><td>لا يوجد بيانات</td><td>0</td><td>0</td><td>0</td></tr>`
      : results
          .map(
            (result) => `
        <tr>
          <td>${result.userName}</td>
          <td>${result.correctAnswers}</td>
          <td>${result.wrongAnswers}</td>
          <td>${result.createdAt}</td>
        </tr>
      `
          )
          .join("");
}

// Results Page Button Handlers
const deleteBtn = document.querySelector(".delete-btn");
if (deleteBtn) {
  deleteBtn.addEventListener("click", () => {
    if (confirm("هل أنت متأكد من حذف جميع النتائج؟")) {
      localStorage.removeItem("quizResults");
      window.location.reload();
    }
  });
}

const playAgainBtn = document.querySelector(".play-again-btn");
if (playAgainBtn) {
  playAgainBtn.addEventListener("click", () => {
    window.location.href = "../index.html";
  });
}

// Initialize results display if on results page
if (document.querySelector(".results-table")) {
  displayResults();
}
