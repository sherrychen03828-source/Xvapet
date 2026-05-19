const state = {
  page: 0,
  petName: "Axolotl",
  petSrc: "assets/generated-selection/pet-axolotl.png",
  backgroundName: "Blue Meadow",
  backgroundSrc: "assets/generated-selection/bg-blue-meadow.png",
  nickname: "Sprout Friend",
  reminder: "After school",
  frequency: "a few times a week",
  timing: "after school"
};

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => Array.from(document.querySelectorAll(selector));
const pageCount = $$(".page").length;

function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  window.clearTimeout(showToast.timeout);
  showToast.timeout = window.setTimeout(() => toast.classList.remove("show"), 1800);
}

function updatePreview() {
  const petImage = $("#selectedPetImage");
  const backgroundImage = $("#selectedBackgroundImage");
  const cutoutSrc = getPetCutoutSrc();
  petImage.src = cutoutSrc;
  petImage.alt = `Selected pet: ${state.petName}`;
  backgroundImage.src = state.backgroundSrc;
  backgroundImage.alt = `Selected background: ${state.backgroundName}`;
  $("#selectionText").textContent = `${state.petName} + ${state.backgroundName}`;

  [
    "#featurePetImage",
    "#journeyPetImage",
    "#planPetImage"
  ].forEach((selector) => {
    const image = $(selector);
    if (!image) return;
    image.src = cutoutSrc;
    image.alt = `Selected pet: ${state.petName}`;
  });

  [
    "#featureBackgroundImage",
    "#journeyBackgroundImage"
  ].forEach((selector) => {
    const image = $(selector);
    if (!image) return;
    image.src = state.backgroundSrc;
    image.alt = `Selected background: ${state.backgroundName}`;
  });

  updatePlan();
}

function getPetCutoutSrc() {
  return state.petSrc.replace("/pet-", "/cutout-pet-");
}

function saveSelection() {
  localStorage.setItem("sproutPalStarterSet", JSON.stringify({
    petName: state.petName,
    petSrc: state.petSrc,
    backgroundName: state.backgroundName,
    backgroundSrc: state.backgroundSrc,
    nickname: state.nickname,
    reminder: state.reminder,
    frequency: state.frequency,
    timing: state.timing
  }));
}

function restoreSelection() {
  const saved = localStorage.getItem("sproutPalStarterSet");
  if (!saved) return;

  try {
    const parsed = JSON.parse(saved);
    Object.assign(state, parsed);
    $$(".pet-card").forEach((card) => {
      card.classList.toggle("selected", card.dataset.name === state.petName);
    });
    $$(".bg-card").forEach((card) => {
      card.classList.toggle("selected", card.dataset.name === state.backgroundName);
    });
  } catch {
    localStorage.removeItem("sproutPalStarterSet");
  }
}

function setPage(page) {
  collectInputs();
  updatePlan();
  state.page = Math.max(0, Math.min(page, pageCount - 1));
  if (Number(window.location.hash.replace("#", "")) !== state.page) {
    window.history.replaceState(null, "", `#${state.page}`);
  }
  $$(".page").forEach((panel, index) => {
    panel.classList.toggle("active", index === state.page);
  });
  $$(".dots span").forEach((dot, index) => {
    dot.classList.toggle("active", index === state.page);
  });
  $("#backButton").style.visibility = state.page === 0 ? "hidden" : "visible";
  $("#nextButton").textContent = state.page === pageCount - 1 ? "Save" : "Next";
}

function collectInputs() {
  const nicknameInput = $("#nicknameInput");
  const reminderInput = $("#reminderInput");
  const frequencyInput = $('input[name="frequency"]:checked');
  const timingInput = $('input[name="timing"]:checked');

  if (nicknameInput) state.nickname = nicknameInput.value || "Sprout Friend";
  if (reminderInput) state.reminder = reminderInput.value;
  if (frequencyInput) state.frequency = frequencyInput.value;
  if (timingInput) state.timing = timingInput.value;
}

function updateOptionStyles() {
  $$(".option-card").forEach((card) => {
    const input = card.querySelector("input");
    card.classList.toggle("selected", input.checked);
  });
}

function updatePlan() {
  const title = $("#planTitle");
  if (!title) return;

  const timingText = state.timing || "after school";
  const frequencyText = state.frequency || "a few times a week";
  $("#planSubtitle").textContent = `Made for ${state.petName} and your ${state.backgroundName} routine.`;
  title.textContent = `${state.petName}'s first care plan`;
  $("#planIntro").textContent = `Based on ${frequencyText}, your companion will start with small care tasks around ${timingText}.`;
  $("#planTaskOne").textContent = `${timingText.replace(/^\w/, (letter) => letter.toUpperCase())} comfort quest`;
}

function selectCard(card) {
  const kind = card.dataset.kind;
  const selector = kind === "pet" ? ".pet-card" : ".bg-card";
  $$(selector).forEach((item) => item.classList.remove("selected"));
  card.classList.add("selected");

  if (kind === "pet") {
    state.petName = card.dataset.name;
    state.petSrc = card.dataset.src;
  } else {
    state.backgroundName = card.dataset.name;
    state.backgroundSrc = card.dataset.src;
  }

  updatePreview();
  saveSelection();
  showToast(`${card.dataset.name} selected`);
}

$$(".choice-card").forEach((card) => {
  card.addEventListener("click", () => selectCard(card));
});

$$(".option-card input").forEach((input) => {
  input.addEventListener("change", () => {
    collectInputs();
    updateOptionStyles();
    updatePlan();
    saveSelection();
  });
});

["#nicknameInput", "#reminderInput"].forEach((selector) => {
  const input = $(selector);
  if (!input) return;
  input.addEventListener("input", () => {
    collectInputs();
    updatePlan();
    saveSelection();
  });
  input.addEventListener("change", () => {
    collectInputs();
    updatePlan();
    saveSelection();
  });
});

$("#backButton").addEventListener("click", () => setPage(state.page - 1));

$("#nextButton").addEventListener("click", () => {
  if (state.page < pageCount - 1) {
    setPage(state.page + 1);
    return;
  }
  saveSelection();
  showToast(`${state.petName}'s care plan saved`);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "ArrowRight") setPage(state.page + 1);
  if (event.key === "ArrowLeft") setPage(state.page - 1);
});

function initialPageFromHash() {
  const page = Number(window.location.hash.replace("#", ""));
  return Number.isFinite(page) ? page : 0;
}

if ("serviceWorker" in navigator && window.location.protocol.startsWith("http")) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./service-worker.js");
  });
}

restoreSelection();
updateOptionStyles();
updatePreview();
setPage(initialPageFromHash());
