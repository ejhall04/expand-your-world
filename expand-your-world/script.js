const welcomeScreen = document.querySelector("#welcomeScreen");
const instructionScreen = document.querySelector("#instructionScreen");
const scanScreen = document.querySelector("#scanScreen");
const diveButton = document.querySelector("#diveButton");
const getStartedButton = document.querySelector("#getStartedButton");
const backToInstructionsButton = document.querySelector("#backToInstructionsButton");
const scanButton = document.querySelector("#scanButton");
const artifactModal = document.querySelector("#artifactModal");
const exploreArtifactButton = document.querySelector("#exploreArtifactButton");
const scanNextArtifactButton = document.querySelector("#scanNextArtifactButton");
const modalArtifactEyebrow = document.querySelector("#modalArtifactEyebrow");
const modalArtifactTitle = document.querySelector("#modalArtifactTitle");
const modalArtifactCopy = document.querySelector("#modalArtifactCopy");
const scanInstructions = document.querySelector("#scanInstructions");
const progressLabel = document.querySelector("#progressLabel");
const progressBar = document.querySelector("#progressBar");
const scanFrame = document.querySelector("#scan-frame");
const scanStatus = document.querySelector("#scanStatus");
const scanPreview = document.querySelector(".scan-preview");
const scanStatusIcon = scanStatus.querySelector(".status-icon");
const scanStatusText = scanStatus.querySelector("p");
const completionResult = document.querySelector("#completionResult");
const thankYouResult = document.querySelector("#thankYouResult");
const viewArchetypeButton = document.querySelector("#viewArchetypeButton");
const endExperienceButton = document.querySelector("#endExperienceButton");

// This prototype tour contains four stops. The API validates the actual object
// IDs and their order; this value is used only for the progress display.
const ARTIFACT_COUNT = 4;
const API_URL = new URL("business%20layer/api.php", window.location.href).toString();

let apiTours = [];
let activeTour = null;
let activeSession = null;
let progressStorageKey = null;
let discoveredCount = 0;
let currentArtifact = null;
let scanner = null;
let scannerRunning = false;
let scanLocked = false;
let modalStage = "match";
let journeyInitialized = false;

async function apiRequest(method, action, data = {}) {
  const url = `${API_URL}?action=${encodeURIComponent(action)}`;
  const options = {
    method,
    credentials: "same-origin",
    headers: { "Accept": "application/json" }
  };

  if (method === "POST") {
    options.headers["Content-Type"] = "application/x-www-form-urlencoded;charset=UTF-8";
    options.body = new URLSearchParams(data).toString();
  }

  const response = await fetch(url, options);
  const raw = await response.text();
  let result;

  try {
    result = raw ? JSON.parse(raw) : null;
  } catch {
    throw new Error(`The ${action} API returned an unreadable response.`);
  }

  if (!response.ok || result?.exception) {
    throw new Error(result?.exception || `${action} failed (${response.status}).`);
  }

  return result;
}

const apiGet = (action) => apiRequest("GET", action);
const apiPost = (action, data = {}) => apiRequest("POST", action, data);

function setScanStatus(state, message) {
  scanFrame.classList.toggle("detected", state === "detected");
  scanFrame.classList.toggle("error", state === "error");
  scanStatus.classList.toggle("is-detected", state === "detected");
  scanStatus.classList.toggle("is-error", state === "error");

  scanStatusIcon.textContent = state === "detected" ? "✓" : state === "error" ? "!" : "⌖";
  scanStatusText.textContent = message;
}

function resetScanVisuals() {
  setScanStatus("ready", "Camera is ready. Point it at the next artifact's QR code.");
  scanPreview.classList.remove("camera-active");
  scanLocked = false;
}

function updateProgress() {
  progressLabel.textContent = `Artifact ${discoveredCount} of ${ARTIFACT_COUNT} discovered`;
  progressBar.style.width = `${(discoveredCount / ARTIFACT_COUNT) * 100}%`;
}

function saveProgress() {
  if (!progressStorageKey) return;
  try {
    localStorage.setItem(progressStorageKey, String(discoveredCount));
  } catch (error) {
    console.warn("Could not save journey progress in this browser:", error);
  }
}

function restoreProgress(session) {
  const sessionId = session?.session_id;
  progressStorageKey = sessionId ? `exyowo-progress-${sessionId}` : null;
  let savedCount = 0;

  if (progressStorageKey) {
    try {
      savedCount = Number.parseInt(localStorage.getItem(progressStorageKey) || "0", 10);
    } catch (error) {
      console.warn("Could not restore journey progress:", error);
    }
  }

  discoveredCount = Number.isFinite(savedCount)
    ? Math.max(0, Math.min(savedCount, ARTIFACT_COUNT))
    : 0;
  updateProgress();
}

async function initializeApiJourney() {
  if (journeyInitialized) return;

  // createUser sets the HttpOnly visitor cookie on a first visit. The current
  // backend returns "User already exists" for returning visitors, so that
  // specific response is safe to ignore: the browser already has the cookie.
  try {
    await apiPost("createUser");
  } catch (error) {
    if (!/user already exists/i.test(error.message)) throw error;
  }

  apiTours = await apiGet("listTours");
  if (!Array.isArray(apiTours) || apiTours.length === 0) {
    throw new Error("No tours are currently available from the API.");
  }

  // Prefer the exhibit journey if the database contains several tours.
  activeTour = apiTours.find((tour) => /ancient|expand your world|cincinnati/i.test(tour.name || ""))
    || apiTours[0];

  let session = await apiGet("getSession");

  if (!session || session === false) {
    await apiPost("startSession", { tour_id: activeTour.id });
    session = await apiGet("getSession");
  } else {
    activeTour = apiTours.find((tour) => String(tour.id) === String(session.tour_id)) || activeTour;
  }

  if (!session || !session.session_id) {
    throw new Error("The API did not return an active visitor session. Check that the visitor cookie is being sent with API requests.");
  }

  activeSession = session;
  restoreProgress(activeSession);
  journeyInitialized = true;

  if (discoveredCount > 0) {
    scanInstructions.textContent = "Welcome back! Continue by scanning the next artifact marker in your tour.";
  }

  if (discoveredCount >= ARTIFACT_COUNT) {
    completionResult.hidden = false;
    scanButton.hidden = true;
  }
}

async function stopScanner() {
  if (scanner && scannerRunning) {
    try {
      await scanner.stop();
    } catch (error) {
      console.warn("Could not stop the QR scanner cleanly:", error);
    } finally {
      scannerRunning = false;
    }
  }
}

async function startScanner() {
  if (scannerRunning || discoveredCount >= ARTIFACT_COUNT) return;

  try {
    if (!scanner) scanner = new Html5Qrcode("qr-reader");

    resetScanVisuals();
    scanStatusText.textContent = "Looking for a QR code…";
    scanPreview.classList.add("camera-active");
    scanButton.disabled = true;
    scanButton.textContent = "Scanning…";

    await scanner.start(
      { facingMode: "environment" },
      { fps: 10, qrbox: { width: 250, height: 250 } },
      handleQrDetected,
      () => {}
    );

    scannerRunning = true;
    scanButton.disabled = true;
  } catch (error) {
    console.error("Error starting the scanner:", error);
    scanPreview.classList.remove("camera-active");
    scanButton.disabled = false;
    scanButton.textContent = "Try scanning again";
    setScanStatus("error", "Camera could not start. Check camera permission and try again.");
  }
}

function openArtifactModal() {
  modalStage = "match";
  modalArtifactEyebrow.textContent = `ARTIFACT ${discoveredCount} OF ${ARTIFACT_COUNT}`;
  modalArtifactTitle.textContent = currentArtifact.name;
  modalArtifactCopy.textContent = "You expanded your world! Explore this artifact or continue to the next stop.";
  exploreArtifactButton.textContent = "Explore this artifact";
  scanNextArtifactButton.hidden = false;
  scanNextArtifactButton.textContent = discoveredCount >= ARTIFACT_COUNT
    ? "Continue"
    : "Scan next artifact";
  artifactModal.hidden = false;
  document.body.classList.add("modal-open");
  exploreArtifactButton.focus();
}

function closeArtifactModal() {
  artifactModal.hidden = true;
  document.body.classList.remove("modal-open");
}

async function showArtifactInvestigation() {
  modalStage = "investigation";
  modalArtifactEyebrow.textContent = "YOUR INVESTIGATION";
  modalArtifactTitle.textContent = currentArtifact.name;

  // readMore marks the latest stop as explored, which contributes to the
  // backend's archetype calculation. Fall back to the short description if
  // the API has no extended description configured for this object.
  try {
    const extendedDescription = await apiPost("readMore");
    modalArtifactCopy.textContent = typeof extendedDescription === "string" && extendedDescription.trim()
      ? extendedDescription
      : currentArtifact.description;
  } catch (error) {
    console.warn("Could not record/read the extended artifact description:", error);
    modalArtifactCopy.textContent = currentArtifact.description;
  }

  exploreArtifactButton.textContent = discoveredCount >= ARTIFACT_COUNT
    ? "Continue"
    : "Back to scanning";
  scanNextArtifactButton.hidden = true;
}

async function handleQrDetected(decodedText) {
  if (scanLocked) return;
  scanLocked = true;

  try {
    // QR payload is the database object_id. The backend determines whether
    // this is the correct next object in the visitor's active tour.
    const result = await apiPost("scan", { object_id: String(decodedText).trim() });

    if (!result || typeof result !== "object" || !result.name) {
      throw new Error("The scan was accepted, but the API did not return artifact details.");
    }

    currentArtifact = {
      name: result.name,
      description: result.description || "Explore this artifact to learn more."
    };
    discoveredCount = Math.min(discoveredCount + 1, ARTIFACT_COUNT);
    saveProgress();
    updateProgress();

    setScanStatus("detected", `${currentArtifact.name} detected!`);
    scanInstructions.textContent = discoveredCount < ARTIFACT_COUNT
      ? "Artifact found! Explore this match, then scan the next artifact marker."
      : "You found all four artifacts! Explore this match, then choose what to do next.";

    completionResult.hidden = true;

    if (discoveredCount >= ARTIFACT_COUNT) {
      await stopScanner();
      scanButton.hidden = true;
    } else {
      scanButton.textContent = "Scanning paused";
      scanButton.disabled = true;
    }

    openArtifactModal();
  } catch (error) {
    console.warn("QR scan was not accepted:", error);
    setScanStatus("error", /not the next item/i.test(error.message)
      ? "That isn't the next artifact in your tour. Find the marker for the next stop and try again."
      : error.message);
    // Briefly lock callbacks so one incorrect QR code does not flood the API.
    window.setTimeout(() => { scanLocked = false; }, 1200);
  }
}

async function resumeScanningAfterModal() {
  closeArtifactModal();

  if (discoveredCount >= ARTIFACT_COUNT) {
    completionResult.hidden = false;
    completionResult.scrollIntoView({ behavior: "smooth", block: "nearest" });
    viewArchetypeButton.focus();
    return;
  }

  resetScanVisuals();
  if (scannerRunning) {
    scanStatusText.textContent = "Looking for the next QR code…";
    scanPreview.classList.add("camera-active");
    scanButton.textContent = "Scanning…";
    scanButton.disabled = true;
  } else {
    await startScanner();
  }
}

async function viewMyArchetype() {
  viewArchetypeButton.disabled = true;
  endExperienceButton.disabled = true;
  viewArchetypeButton.textContent = "Calculating your archetype…";

  try {
    await stopScanner();
    await apiPost("endSession");
    const result = await apiPost("setArchetype");

    if (!result?.archetype) {
      throw new Error("The API did not return an archetype. Please check the backend response.");
    }

    sessionStorage.setItem("exyowo-archetype-result", JSON.stringify(result.archetype));
    window.location.href = "archetype-result.html";
  } catch (error) {
    console.error("Could not calculate archetype:", error);
    viewArchetypeButton.disabled = false;
    endExperienceButton.disabled = false;
    viewArchetypeButton.textContent = "View My Archetype";
    setScanStatus("error", error.message);
  }
}

async function endMyExperience() {
  endExperienceButton.disabled = true;
  viewArchetypeButton.disabled = true;
  endExperienceButton.textContent = "Ending your experience…";

  try {
    await stopScanner();
    await apiPost("endSession");
    if (progressStorageKey) {
      try { localStorage.removeItem(progressStorageKey); } catch {}
    }
    completionResult.hidden = true;
    thankYouResult.hidden = false;
    thankYouResult.scrollIntoView({ behavior: "smooth", block: "center" });
  } catch (error) {
    console.error("Could not end the session:", error);
    endExperienceButton.disabled = false;
    viewArchetypeButton.disabled = false;
    endExperienceButton.textContent = "End My Experience";
    setScanStatus("error", error.message);
  }
}

async function showScreen(screenToShow) {
  welcomeScreen.hidden = screenToShow !== welcomeScreen;
  instructionScreen.hidden = screenToShow !== instructionScreen;
  scanScreen.hidden = screenToShow !== scanScreen;
  window.scrollTo({ top: 0, behavior: "smooth" });
}

diveButton.addEventListener("click", () => showScreen(instructionScreen));

getStartedButton.addEventListener("click", async () => {
  getStartedButton.disabled = true;
  try {
    await initializeApiJourney();
    await showScreen(scanScreen);
    if (discoveredCount >= ARTIFACT_COUNT) {
      completionResult.hidden = false;
      scanButton.hidden = true;
    } else {
      await startScanner();
    }
  } catch (error) {
    console.error("Could not initialize the visitor journey:", error);
    alert(`The exhibit journey could not connect to the API.\n\n${error.message}\n\nMake sure the frontend and API are being served from the same local website and that the database is running.`);
  } finally {
    getStartedButton.disabled = false;
  }
});

backToInstructionsButton.addEventListener("click", async () => {
  await stopScanner();
  scanButton.disabled = false;
  scanButton.textContent = discoveredCount > 0 ? "Scan Next Artifact" : "Start scanning";
  showScreen(instructionScreen);
});

scanButton.addEventListener("click", startScanner);

exploreArtifactButton.addEventListener("click", async () => {
  if (modalStage === "match") {
    await showArtifactInvestigation();
    return;
  }
  await resumeScanningAfterModal();
});

scanNextArtifactButton.addEventListener("click", resumeScanningAfterModal);
viewArchetypeButton.addEventListener("click", viewMyArchetype);
endExperienceButton.addEventListener("click", endMyExperience);

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !artifactModal.hidden) {
    resumeScanningAfterModal();
  }
});

window.addEventListener("pagehide", () => {
  if (scanner && scannerRunning) scanner.stop().catch(() => {});
});
