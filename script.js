// ---------------- DATA ----------------
const QUIZ_QUESTIONS = [
  { q: "She _____ to school every day.", choices: ["go", "goes", "going", "gone"], answer: 1 },
  { q: "They _____ breakfast at 7:00.", choices: ["have", "has", "is having", "having"], answer: 0 },
  { q: "He _____ soccer on weekends.", choices: ["play", "plays", "playing", "played"], answer: 1 },
  { q: "I _____ my homework after dinner.", choices: ["do", "does", "doing", "did"], answer: 0 },
  { q: "The sun _____ in the east.", choices: ["rise", "rises", "rising", "rose"], answer: 1 },
  { q: "We _____ TV every night.", choices: ["watch", "watches", "watched", "watching"], answer: 0 },
  { q: "My dog _____ in the garden.", choices: ["run", "runs", "running", "ran"], answer: 1 },
  { q: "He _____ coffee every morning.", choices: ["drink", "drinks", "drinking", "drank"], answer: 1 },
  { q: "They _____ football on Fridays.", choices: ["play", "plays", "playing", "played"], answer: 0 },
  { q: "She _____ her car every weekend.", choices: ["wash", "washes", "washing", "washed"], answer: 1 },
];

const MATCH_PAIRS = [
  { left: "I", right: "play football" },
  { left: "She", right: "goes to school" },
  { left: "He", right: "drinks coffee" },
  { left: "They", right: "watch TV" },
  { left: "We", right: "do homework" },
  { left: "It", right: "rains often" },
  { left: "My dog", right: "runs fast" },
  { left: "My parents", right: "cook dinner" },
  { left: "She", right: "reads a book" },
  { left: "He", right: "plays guitar" },
];

const FILL_ITEMS = [
  { sentence: "I _____ (to play) video games.", answer: "play" },
  { sentence: "She _____ (to like) pizza.", answer: "likes" },
  { sentence: "We _____ (to go) to the park.", answer: "go" },
  { sentence: "They _____ (to watch) TV every night.", answer: "watch" },
  { sentence: "He _____ (to do) his homework.", answer: "does" },
  { sentence: "The cat _____ (to sleep) all day.", answer: "sleeps" },
  { sentence: "My mother _____ (to cook) dinner.", answer: "cooks" },
  { sentence: "We _____ (to study) English.", answer: "study" },
  { sentence: "She _____ (to wash) the dishes.", answer: "washes" },
  { sentence: "He _____ (to read) the newspaper.", answer: "reads" },
];

// ---------------- STATE ----------------
let score = 0;
let total = QUIZ_QUESTIONS.length + MATCH_PAIRS.length + FILL_ITEMS.length;
let currentStep = 0;

const sndCorrect = document.getElementById("sound-correct");
const sndWrong = document.getElementById("sound-wrong");

const gameArea = document.getElementById("game-area");
const resultPanel = document.getElementById("result-panel");
const progressBar = document.getElementById("progress-bar");

// ---------------- UTILS ----------------
function playSound(correct) {
  if (!sndCorrect || !sndWrong) return;
  (correct ? sndCorrect : sndWrong).play();
}

function updateProgress() {
  const percent = Math.round((currentStep / total) * 100);
  progressBar.style.width = percent + "%";
}

// ---------------- QUIZ ----------------
function showQuiz() {
  gameArea.innerHTML = "<h2>Selecciona la respuesta correcta</h2>";

  QUIZ_QUESTIONS.forEach((item, i) => {
    const card = document.createElement("div");
    card.className = "card";

    const question = document.createElement("p");
    question.textContent = `${i + 1}. ${item.q}`;
    card.appendChild(question);

    const optionsContainer = document.createElement("div");
    optionsContainer.className = "options";
    optionsContainer.dataset.answered = "false";

    item.choices.forEach((choice, idx) => {
      const btn = document.createElement("div");
      btn.className = "option";
      btn.textContent = choice;

      btn.onclick = () => {
        if (optionsContainer.dataset.answered === "true") return;

        optionsContainer.dataset.answered = "true";
        optionsContainer.querySelectorAll(".option").forEach(opt => {
          opt.style.pointerEvents = "none";
          opt.classList.add("disabled");
        });

        const correct = idx === item.answer;
        btn.classList.add(correct ? "correct" : "wrong");
        playSound(correct);
        if (correct) score++;
        currentStep++;
        updateProgress();
      };

      optionsContainer.appendChild(btn);
    });

    card.appendChild(optionsContainer);
    gameArea.appendChild(card);
  });

  const nextBtn = document.createElement("button");
  nextBtn.textContent = "Siguiente: Emparejar";
  nextBtn.disabled = true;
  gameArea.appendChild(nextBtn);

  const checkAnswered = setInterval(() => {
    const answeredCount = gameArea.querySelectorAll(".options[data-answered='true']").length;
    if (answeredCount === QUIZ_QUESTIONS.length) {
      nextBtn.disabled = false;
      clearInterval(checkAnswered);
    }
  }, 300);

  nextBtn.onclick = showMatch;
}

// ---------------- MATCH ----------------
function showMatch() {
  gameArea.innerHTML = "<h2>Empareja las frases</h2>";

  MATCH_PAIRS.forEach((pair) => {
    const row = document.createElement("div");
    row.className = "match-pair";

    const left = document.createElement("span");
    left.textContent = pair.left;

    const select = document.createElement("select");
    select.innerHTML =
      "<option value=''>Selecciona...</option>" +
      MATCH_PAIRS.map((p) => `<option value="${p.right}">${p.right}</option>`).join("");
    select.dataset.answered = "false";

    select.onchange = () => {
      if (select.dataset.answered === "true") return;

      select.dataset.answered = "true";
      const correct = select.value === pair.right;
      select.classList.add(correct ? "correct" : "wrong");
      playSound(correct);
      if (correct) score++;
      currentStep++;
      updateProgress();
    };

    row.append(left, select);
    gameArea.appendChild(row);
  });

  const nextBtn = document.createElement("button");
  nextBtn.textContent = "Siguiente: Completar";
  nextBtn.disabled = true;
  gameArea.appendChild(nextBtn);

  const checkAnswered = setInterval(() => {
    const answeredCount = gameArea.querySelectorAll("select[data-answered='true']").length;
    if (answeredCount === MATCH_PAIRS.length) {
      nextBtn.disabled = false;
      clearInterval(checkAnswered);
    }
  }, 300);

  nextBtn.onclick = showFill;
}

// ---------------- FILL ----------------
function showFill() {
  gameArea.innerHTML = "<h2>Completa las oraciones</h2>";

  FILL_ITEMS.forEach((item, i) => {
    const row = document.createElement("div");
    row.className = "fill-row";

    const label = document.createElement("span");
    label.textContent = `${i + 1}. ${item.sentence}`;

    const input = document.createElement("input");
    input.placeholder = "Respuesta...";
    input.dataset.answered = "false";

    input.addEventListener("blur", () => {
      if (input.dataset.answered === "true") return;

      input.dataset.answered = "true";
      const correct = input.value.trim().toLowerCase() === item.answer;
      input.classList.add(correct ? "correct" : "wrong");
      playSound(correct);
      if (correct) score++;
      currentStep++;
      updateProgress();
    });

    row.append(label, input);
    gameArea.appendChild(row);
  });

  const finishBtn = document.createElement("button");
  finishBtn.textContent = "Ver Resultado Final";
  finishBtn.disabled = true;
  gameArea.appendChild(finishBtn);

  const checkAnswered = setInterval(() => {
    const answeredCount = gameArea.querySelectorAll("input[data-answered='true']").length;
    if (answeredCount === FILL_ITEMS.length) {
      finishBtn.disabled = false;
      clearInterval(checkAnswered);
    }
  }, 300);

  finishBtn.onclick = showResult;
}

// ---------------- RESULTADO ----------------
function drawResultChart(percent) {
  const canvas = document.getElementById("result-chart");
  const ctx = canvas.getContext("2d");
  const radius = 80;
  const angle = (percent / 100) * 2 * Math.PI;

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = "#e5e7eb";
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.arc(100, 100, radius, 0, 2 * Math.PI);
  ctx.stroke();

  ctx.strokeStyle =
    percent >= 80 ? "#10b981" : percent >= 50 ? "#3b82f6" : "#ef4444";
  ctx.beginPath();
  ctx.arc(100, 100, radius, -Math.PI / 2, angle - Math.PI / 2);
  ctx.stroke();

  ctx.fillStyle = "#1e293b";
  ctx.font = "bold 20px Inter";
  ctx.textAlign = "center";
  ctx.fillText(`${percent}%`, 100, 110);
}

function showResult() {
  gameArea.classList.add("hidden");
  resultPanel.classList.remove("hidden");

  const percent = Math.round((score / total) * 100);
  const scoreOutOf10 = ((score / total) * 10).toFixed(1);

  let level =
    percent >= 80 ? "Avanzado" :
    percent >= 50 ? "Intermedio" :
    "Básico";

  document.getElementById("score-summary").textContent = `Puntaje: ${scoreOutOf10} / 10`;
  document.getElementById("level-summary").textContent = `Nivel: ${level}`;

  drawResultChart(percent);
}

// ---------------- INIT ----------------
document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("game-area").classList.remove("hidden");
  showQuiz();
  updateProgress();
});
