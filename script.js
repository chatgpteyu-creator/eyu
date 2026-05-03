const bgmusic = document.getElementById("bgmusic");
const voiceNote = document.getElementById("voiceNote");
const soundToggle = document.getElementById("soundToggle");
const loveTrigger = document.getElementById("loveTrigger");
const continueButton = document.getElementById("continueButton");
const usernameInput = document.getElementById("username");
const greetingHeading = document.getElementById("greetingHeading");
const greetingText = document.getElementById("greetingText");
const heartStatus = document.getElementById("heartStatus");
const heartButtons = Array.from(document.querySelectorAll(".heart-gem"));
const storyTitle = document.getElementById("storyTitle");
const storyLine = document.getElementById("storyLine");
const storyHint = document.getElementById("storyHint");
const storyCounter = document.getElementById("storyCounter");
const storyProgress = document.getElementById("storyProgress");
const storyNextButton = document.getElementById("storyNextButton");
const voicePanel = document.getElementById("voicePanel");
const voiceButton = document.getElementById("voiceButton");
const voiceButtonIcon = document.getElementById("voiceButtonIcon");
const voiceButtonLabel = document.getElementById("voiceButtonLabel");
const commentForm = document.getElementById("commentForm");
const commentMessage = document.getElementById("commentMessage");
const commentStatus = document.getElementById("commentStatus");
const commentSubmitButton = document.getElementById("commentSubmitButton");
const floaters = document.getElementById("floaters");
const pageShell = document.querySelector(".page-shell");

const cards = {
  intro: document.getElementById("introCard"),
  name: document.getElementById("nameCard"),
  greeting: document.getElementById("greetingCard"),
  heart: document.getElementById("heartCard"),
  story: document.getElementById("storyCard")
};

const heartPrompts = [
  "Three more love gems to go.",
  "Two more and the surprise opens.",
  "One last tap. The final note is waiting.",
  "Perfect. Opening your message now..."
];

const floaterIcons = ["❤", "✦", "★", "∞"];
let currentName = "beautiful";
let poppedHearts = 0;
let floaterTimer = null;
let storySteps = [];
let storyIndex = 0;

function showCard(cardKey) {
  Object.entries(cards).forEach(([key, card]) => {
    if (key === cardKey) {
      card.classList.remove("hidden");
      card.classList.remove("reveal");
      void card.offsetWidth;
      card.classList.add("reveal");
    } else {
      card.classList.add("hidden");
    }
  });
}

async function startExperience() {
  await playMusic();
  resetCommentBox();
  soundToggle.classList.remove("hidden");
  showCard("name");
  usernameInput.focus();
}

async function playMusic() {
  bgmusic.volume = 0.55;

  try {
    await bgmusic.play();
    soundToggle.textContent = "Sound: On";
  } catch (error) {
    soundToggle.textContent = "Sound: Tap to play";
  }
}

function continueToGreeting() {
  const typedName = usernameInput.value.trim();
  currentName = typedName || "beautiful";

  greetingHeading.textContent = "Hi, " + currentName + " ✨";
  greetingText.textContent = "Eyu made this little glowing world just to remind you how special your energy feels.";

  showCard("greeting");

  window.setTimeout(() => {
    showCard("heart");
  }, 2600);
}

function handleHeartClick(button) {
  if (button.disabled) {
    return;
  }

  button.disabled = true;
  button.classList.add("is-popped");
  poppedHearts += 1;
  heartStatus.textContent = heartPrompts[poppedHearts - 1] || heartPrompts[heartPrompts.length - 1];

  window.setTimeout(() => {
    button.remove();
  }, 680);

  if (poppedHearts === heartButtons.length) {
    window.setTimeout(() => {
      startStory();
    }, 920);
  }
}

function buildStory(name) {
  return [
    {
      title: "Beauty has layers",
      text: "Some people turn heads with style. Some light up a room with confidence. Some leave a soft kind of calm behind them."
    },
    {
      title: "Then there is you",
      text: name + ", you somehow do all of that at once. You walk in and the whole mood gets prettier without even trying."
    },
    {
      title: "A tiny flirty truth",
      text: "Honestly, if being this cute was a competition, you would make it unfair for everyone else. That smile is dangerously charming."
    },
    {
      title: "Last message",
      text: "Stay exactly this radiant, " + name + ". You are rare, unforgettable, and so beautifully you that the whole room changes when you walk in. And yes... you are absolutely crush-worthy."
    }
  ];
}

function startStory() {
  showCard("story");
  storySteps = buildStory(currentName);
  storyIndex = 0;
  renderStoryStep();
}

function renderStoryStep() {
  const step = storySteps[storyIndex];
  const currentStep = storyIndex + 1;
  const totalSteps = storySteps.length;
  const isLastStep = currentStep === totalSteps;

  storyTitle.textContent = step.title;
  storyLine.textContent = step.text;
  storyCounter.textContent = String(currentStep).padStart(2, "0") + " / " + String(totalSteps).padStart(2, "0");
  storyProgress.style.width = (currentStep / totalSteps) * 100 + "%";
  storyHint.textContent = isLastStep
    ? "One last touch: press play and hear my voice."
    : "Take your time. Tap next only when you are ready.";
  storyNextButton.textContent = "Next message";
  storyNextButton.classList.toggle("hidden", isLastStep);
  commentForm.classList.toggle("hidden", !isLastStep);
  voicePanel.classList.toggle("hidden", !isLastStep);

  if (!isLastStep) {
    commentStatus.textContent = "Your note will show only after the final message.";
  }

  cards.story.classList.remove("reveal");
  void cards.story.offsetWidth;
  cards.story.classList.add("reveal");
}

function goToNextStoryStep() {
  if (!storySteps.length || storyIndex >= storySteps.length - 1) {
    return;
  }

  storyIndex += 1;
  stopVoiceNote();
  renderStoryStep();
}

function resetCommentBox() {
  commentForm.classList.add("hidden");
  voicePanel.classList.add("hidden");
  stopVoiceNote();
  commentForm.reset();
  commentStatus.textContent = "Your note will show only after the final message.";
  commentSubmitButton.disabled = false;
}

async function submitComment(event) {
  event.preventDefault();

  const message = commentMessage.value.trim();
  if (!message) {
    commentStatus.textContent = "Please write a message first.";
    return;
  }

  commentSubmitButton.disabled = true;
  commentStatus.textContent = "Sending your message to Eyu...";

  try {
    const response = await fetch("/api/comments", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        name: currentName,
        message,
        storyTitle: storyTitle.textContent
      })
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || "Could not send your message.");
    }

    commentStatus.textContent = result.message || "Your message was sent to Eyu.";
    commentForm.reset();
  } catch (error) {
    if (window.location.protocol === "file:") {
      commentStatus.textContent = "Open this site with the Flask app first, then the message can be sent to Eyu.";
    } else {
      commentStatus.textContent = error.message || "Something went wrong while sending the message.";
    }
  } finally {
    commentSubmitButton.disabled = false;
  }
}

function toggleSound() {
  if (bgmusic.paused) {
    playMusic();
    return;
  }

  bgmusic.pause();
  soundToggle.textContent = "Sound: Off";
}

function updateVoiceButton(isPlaying) {
  voiceButton.classList.toggle("is-playing", isPlaying);
  voiceButtonIcon.textContent = isPlaying ? "||" : ">";
  voiceButtonLabel.textContent = isPlaying ? "Pause voice note" : "Play voice note";
}

async function toggleVoiceNote() {
  if (voiceNote.paused) {
    try {
      bgmusic.volume = 0.18;
      await voiceNote.play();
      updateVoiceButton(true);
    } catch (error) {
      bgmusic.volume = 0.55;
      updateVoiceButton(false);
    }
    return;
  }

  stopVoiceNote();
}

function stopVoiceNote() {
  voiceNote.pause();
  voiceNote.currentTime = 0;
  bgmusic.volume = 0.55;
  updateVoiceButton(false);
}

function updateSpotlight(event) {
  const width = window.innerWidth || 1;
  const height = window.innerHeight || 1;
  const pointerX = (event.clientX / width) * 100;
  const pointerY = (event.clientY / height) * 100;

  pageShell.style.setProperty("--pointer-x", pointerX.toFixed(2) + "%");
  pageShell.style.setProperty("--pointer-y", pointerY.toFixed(2) + "%");
}

function setAmbientDepth() {
  const scrollAmount = window.scrollY || 0;
  const shift = Math.min(scrollAmount * 0.04, 24);
  pageShell.style.setProperty("--float-shift", shift.toFixed(2) + "px");
}

function setupTilt(card) {
  card.addEventListener("pointermove", (event) => {
    const rect = card.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    const rotateY = ((x - 0.5) * 10).toFixed(2) + "deg";
    const rotateX = ((0.5 - y) * 8).toFixed(2) + "deg";

    card.style.setProperty("--rotate-x", rotateX);
    card.style.setProperty("--rotate-y", rotateY);
  });

  card.addEventListener("pointerleave", () => {
    card.style.setProperty("--rotate-x", "0deg");
    card.style.setProperty("--rotate-y", "0deg");
  });
}

function spawnFloater() {
  const floater = document.createElement("span");
  const size = Math.floor(Math.random() * 26) + 42;
  const duration = Math.floor(Math.random() * 2800) + 5200;
  const left = Math.random() * 100;
  const drift = Math.floor(Math.random() * 140) - 70;
  const spin = Math.floor(Math.random() * 40) - 20;

  floater.className = "floater";
  floater.textContent = floaterIcons[Math.floor(Math.random() * floaterIcons.length)];
  floater.style.left = left + "vw";
  floater.style.width = size + "px";
  floater.style.height = size + "px";
  floater.style.fontSize = size * 0.45 + "px";
  floater.style.animationDuration = duration + "ms";
  floater.style.setProperty("--drift", drift + "px");
  floater.style.setProperty("--spin", spin + "deg");

  floaters.appendChild(floater);

  window.setTimeout(() => {
    floater.remove();
  }, duration);
}

loveTrigger.addEventListener("click", startExperience);
continueButton.addEventListener("click", continueToGreeting);
soundToggle.addEventListener("click", toggleSound);
storyNextButton.addEventListener("click", goToNextStoryStep);
voiceButton.addEventListener("click", toggleVoiceNote);
commentForm.addEventListener("submit", submitComment);
usernameInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    continueToGreeting();
  }
});

heartButtons.forEach((button) => {
  button.addEventListener("click", () => handleHeartClick(button));
});

Object.values(cards).forEach(setupTilt);

window.addEventListener("pointermove", updateSpotlight, { passive: true });
window.addEventListener("scroll", setAmbientDepth, { passive: true });
setAmbientDepth();

for (let i = 0; i < 10; i += 1) {
  window.setTimeout(spawnFloater, i * 320);
}

floaterTimer = window.setInterval(spawnFloater, 1200);
voiceNote.addEventListener("ended", () => {
  bgmusic.volume = 0.55;
  updateVoiceButton(false);
});

window.addEventListener("beforeunload", () => {
  window.clearInterval(floaterTimer);
  stopVoiceNote();
});

