const FINAL_CODE = "1749";
const GAME_DURATION_SECONDS = 10 * 60;

const state = {
  started: false,
  finished: false,
  secondsLeft: GAME_DURATION_SECONDS,
  timerId: null,
  clues: {
    clock: null,
    painting: null,
    desk: null,
    lamp: null
  }
};

const startButton = document.getElementById("startButton");
const restartButton = document.getElementById("restartButton");
const storyCard = document.getElementById("storyCard");
const room = document.getElementById("room");
const timer = document.getElementById("timer");
const timerCard = document.querySelector(".timer-card");
const roomMessage = document.getElementById("roomMessage");

const modalBackdrop = document.getElementById("modalBackdrop");
const closeModalButton = document.getElementById("closeModalButton");
const modalIcon = document.getElementById("modalIcon");
const modalTitle = document.getElementById("modalTitle");
const modalContent = document.getElementById("modalContent");

const ending = document.getElementById("ending");
const endingIcon = document.getElementById("endingIcon");
const endingTitle = document.getElementById("endingTitle");
const endingText = document.getElementById("endingText");

const progressText = document.getElementById("progressText");
const discoveredDigits = document.querySelectorAll(
  "#discoveredDigits span"
);

const objectButtons = document.querySelectorAll(".room-object");

startButton.addEventListener("click", startGame);
restartButton.addEventListener("click", restartGame);
closeModalButton.addEventListener("click", closeModal);

modalBackdrop.addEventListener("click", event => {
  if (event.target === modalBackdrop) {
    closeModal();
  }
});

document.addEventListener("keydown", event => {
  if (event.key === "Escape") {
    closeModal();
  }
});

objectButtons.forEach(button => {
  button.addEventListener("click", () => {
    inspectObject(button.dataset.object);
  });
});

function startGame() {
  state.started = true;

  storyCard.classList.add("hidden");
  room.classList.remove("hidden");

  roomMessage.textContent =
    "لا تثق في كل ما تراه. بعض الأشياء تخفي أكثر مما تظهر.";

  playTone(180, 0.25);

  state.timerId = window.setInterval(() => {
    state.secondsLeft--;

    updateTimer();

    if (state.secondsLeft <= 0) {
      loseGame();
    }
  }, 1000);
}

function inspectObject(objectName) {
  if (!state.started || state.finished) {
    return;
  }

  switch (objectName) {
    case "clock":
      showClockPuzzle();
      break;

    case "painting":
      showPaintingPuzzle();
      break;

    case "desk":
      showDeskPuzzle();
      break;

    case "lamp":
      showLampPuzzle();
      break;

    case "door":
      showDoorPuzzle();
      break;
  }
}

function showClockPuzzle() {
  openModal({
    icon: "🕰️",
    title: "الساعة المتوقفة",
    content: `
      <p>
        عقارب الساعة متوقفة عند
        <strong>10:15</strong>.
      </p>

      <p>
        تحتها نقش صغير:
        <br>
        "خذ أول رقم تراه، ولا تنظر إلى الوقت."
      </p>

      <button id="clockAnswerButton" type="button">
        اكتشفت الرقم
      </button>
    `
  });

  document
    .getElementById("clockAnswerButton")
    .addEventListener("click", () => {
      discoverClue("clock", "1");
      closeModal();
    });
}

function showPaintingPuzzle() {
  openModal({
    icon: "🖼️",
    title: "اللوحة المائلة",
    content: `
      <p>
        حرّكت اللوحة، فوجدت خلفها ورقة قديمة.
      </p>

      <p>
        كُتب عليها:
      </p>

      <blockquote>
        سبعة أيام مرّت، ولم يفتح أحد الباب.
      </blockquote>

      <button id="paintingAnswerButton" type="button">
        أخذ الورقة
      </button>
    `
  });

  document
    .getElementById("paintingAnswerButton")
    .addEventListener("click", () => {
      discoverClue("painting", "7");
      closeModal();
    });
}

function showDeskPuzzle() {
  openModal({
    icon: "🗄️",
    title: "درج المكتب",
    content: `
      <p>
        الدرج مغلق بكلمة مكونة من أربعة أحرف.
      </p>

      <p>
        بجواره عبارة:
        <strong>أنا أظهر ليلًا وأختفي نهارًا.</strong>
      </p>

      <input
        id="deskInput"
        type="text"
        maxlength="10"
        placeholder="اكتب الإجابة بالإنجليزية"
        autocomplete="off"
      >

      <button id="deskSubmitButton" type="button">
        فتح الدرج
      </button>

      <p class="feedback" id="deskFeedback"></p>
    `
  });

  const input = document.getElementById("deskInput");
  const submitButton = document.getElementById("deskSubmitButton");

  submitButton.addEventListener("click", () => {
    const answer = input.value.trim().toLowerCase();
    const feedback = document.getElementById("deskFeedback");

    if (answer === "moon") {
      feedback.textContent =
        "انفتح الدرج. بداخله حجر محفور عليه الرقم 4.";
      feedback.className = "feedback success";

      discoverClue("desk", "4");
      playSuccessSound();
      return;
    }

    feedback.textContent = "الكلمة غير صحيحة.";
    feedback.className = "feedback error";
    playErrorSound();
  });

  input.addEventListener("keydown", event => {
    if (event.key === "Enter") {
      submitButton.click();
    }
  });

  input.focus();
}

function showLampPuzzle() {
  openModal({
    icon: "💡",
    title: "المصباح الوامض",
    content: `
      <p>
        المصباح يومض بتتابع غريب:
      </p>

      <p>
        <strong>••• ——— •••</strong>
      </p>

      <p>
        وتحت المصباح تسعة خدوش على الحائط.
      </p>

      <button id="lampAnswerButton" type="button">
        عدّ الخدوش
      </button>
    `
  });

  document
    .getElementById("lampAnswerButton")
    .addEventListener("click", () => {
      discoverClue("lamp", "9");
      closeModal();
    });
}

function showDoorPuzzle() {
  const discoveredCount = getDiscoveredCount();

  openModal({
    icon: "🚪",
    title: "الباب الحديدي",
    content: `
      <p>
        أمامك لوحة أرقام.
      </p>

      <p>
        اكتشفت حتى الآن
        <strong>${discoveredCount} من 4</strong>
        أسرار.
      </p>

      <input
        id="doorCodeInput"
        type="text"
        inputmode="numeric"
        maxlength="4"
        placeholder="0000"
        autocomplete="off"
      >

      <button id="doorSubmitButton" type="button">
        فتح الباب
      </button>

      <p class="feedback" id="doorFeedback"></p>
    `
  });

  const input = document.getElementById("doorCodeInput");
  const submitButton = document.getElementById("doorSubmitButton");

  input.addEventListener("input", () => {
    input.value = input.value.replace(/\D/g, "");
  });

  submitButton.addEventListener("click", () => {
    const code = input.value;
    const feedback = document.getElementById("doorFeedback");

    if (code === FINAL_CODE) {
      feedback.textContent = "تم قبول الرمز...";
      feedback.className = "feedback success";

      playUnlockSound();

      window.setTimeout(() => {
        winGame();
      }, 850);

      return;
    }

    feedback.textContent = "رمز خاطئ. سمعت صوتًا خلفك.";
    feedback.className = "feedback error";

    roomMessage.textContent =
      "هناك شيء يتحرك خلف الجدار... أسرع.";

    state.secondsLeft = Math.max(0, state.secondsLeft - 30);

    updateTimer();
    playErrorSound();
  });

  input.addEventListener("keydown", event => {
    if (event.key === "Enter") {
      submitButton.click();
    }
  });

  input.focus();
}

function discoverClue(name, digit) {
  if (state.clues[name] !== null) {
    return;
  }

  state.clues[name] = digit;

  const order = ["clock", "painting", "desk", "lamp"];
  const clueIndex = order.indexOf(name);

  discoveredDigits[clueIndex].textContent = digit;

  const button = document.querySelector(
    `[data-object="${name}"]`
  );

  button?.classList.add("solved");

  const count = getDiscoveredCount();

  progressText.textContent = `${count} / 4`;

  roomMessage.textContent =
    count === 4
      ? "جمعت الأرقام كلها. حان وقت تجربة الباب."
      : `وجدت الرقم ${digit}. ما زال هناك ${4 - count} أسرار.`;

  playSuccessSound();
}

function getDiscoveredCount() {
  return Object.values(state.clues).filter(
    value => value !== null
  ).length;
}

function openModal({ icon, title, content }) {
  modalIcon.textContent = icon;
  modalTitle.textContent = title;
  modalContent.innerHTML = content;

  modalBackdrop.classList.remove("hidden");

  playTone(240, 0.08);
}

function closeModal() {
  modalBackdrop.classList.add("hidden");
}

function updateTimer() {
  const minutes = Math.floor(state.secondsLeft / 60);
  const seconds = state.secondsLeft % 60;

  timer.textContent =
    `${String(minutes).padStart(2, "0")}:` +
    `${String(seconds).padStart(2, "0")}`;

  timerCard.classList.toggle(
    "danger",
    state.secondsLeft <= 60
  );
}

function winGame() {
  finishGame();

  closeModal();

  endingIcon.textContent = "🚪";
  endingTitle.textContent = "لقد فتحت الباب";
  endingText.innerHTML = `
    خرجت من الغرفة، لكن الممر أمامك كان مظلمًا.
    <br><br>
    خلفك أُغلق الباب، وظهر على الحائط رقم جديد:
    <strong>14</strong>.
    <br><br>
    أنت لم تهرب من الغرفة...
    <br>
    لقد فتحت الغرفة التالية.
  `;

  ending.classList.remove("hidden");
}

function loseGame() {
  finishGame();

  closeModal();

  endingIcon.textContent = "⌛";
  endingTitle.textContent = "انتهى الوقت";
  endingText.innerHTML = `
    انطفأ المصباح، وتوقفت الساعة عن إصدار الصوت.
    <br><br>
    في الظلام، سمعت الباب يُفتح...
    <br>
    لكن ليس من جهتك.
  `;

  ending.classList.remove("hidden");

  playErrorSound();
}

function finishGame() {
  state.finished = true;

  window.clearInterval(state.timerId);
}

function restartGame() {
  window.location.reload();
}

function playTone(frequency, duration) {
  const AudioContextClass =
    window.AudioContext || window.webkitAudioContext;

  if (!AudioContextClass) {
    return;
  }

  const context = new AudioContextClass();
  const oscillator = context.createOscillator();
  const gain = context.createGain();

  oscillator.frequency.value = frequency;
  oscillator.type = "sine";

  gain.gain.setValueAtTime(0.08, context.currentTime);
  gain.gain.exponentialRampToValueAtTime(
    0.001,
    context.currentTime + duration
  );

  oscillator.connect(gain);
  gain.connect(context.destination);

  oscillator.start();
  oscillator.stop(context.currentTime + duration);
}

function playSuccessSound() {
  playTone(440, 0.12);

  window.setTimeout(() => {
    playTone(660, 0.18);
  }, 110);
}

function playErrorSound() {
  playTone(160, 0.22);

  window.setTimeout(() => {
    playTone(110, 0.3);
  }, 150);
}

function playUnlockSound() {
  const notes = [220, 330, 440, 660];

  notes.forEach((note, index) => {
    window.setTimeout(() => {
      playTone(note, 0.2);
    }, index * 130);
  });
}