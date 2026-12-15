const input = document.getElementById("inputText");
const output = document.getElementById("outputText");
const source = document.getElementById("sourceLanguage");
const target = document.getElementById("targetLanguage");
const status = document.getElementById("statusMessage");
const translateButton = document.getElementById("translateButton");
const characterCount = document.getElementById("characterCount");

input.addEventListener("input", () => {
  characterCount.textContent = `${input.value.length} characters`;
});

translateButton.addEventListener("click", async () => {
  const text = input.value.trim();

  if (!text) {
    status.textContent = "Please enter some text first.";
    input.focus();
    return;
  }

  if (source.value === target.value) {
    status.textContent = "Please choose two different languages.";
    return;
  }

  translateButton.disabled = true;
  translateButton.textContent = "Translating...";
  status.textContent = "Connecting to translation service...";
  output.textContent = "Please wait...";

  try {
    const response = await fetch("/api/translate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        text,
        source: source.value,
        target: target.value
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Translation request failed.");
    }

    output.textContent = data.translatedText;
    status.textContent = "Translation completed successfully!";
  } catch (error) {
    output.textContent = "Translation could not be completed.";
    status.textContent = error.message + " Check your internet connection and try again.";
  } finally {
    translateButton.disabled = false;
    translateButton.innerHTML = 'Translate now <span>→</span>';
  }
});

document.getElementById("clearButton").addEventListener("click", () => {
  input.value = "";
  output.textContent = "Your translation will appear here...";
  characterCount.textContent = "0 characters";
  status.textContent = "Text cleared.";
});

document.getElementById("copyButton").addEventListener("click", async () => {
  const text = output.textContent;
  if (!text || text === "Your translation will appear here..." ||
      text === "Translation could not be completed." || text === "Please wait...") {
    status.textContent = "There is no translation to copy yet.";
    return;
  }
  try {
    await navigator.clipboard.writeText(text);
    status.textContent = "Translation copied!";
  } catch {
    status.textContent = "Copy is unavailable in this browser.";
  }
});

document.getElementById("speakButton").addEventListener("click", () => {
  const text = output.textContent;
  if (!text || text === "Your translation will appear here..." ||
      text === "Translation could not be completed." || text === "Please wait...") {
    status.textContent = "Translate some text before listening.";
    return;
  }
  if (!("speechSynthesis" in window)) {
    status.textContent = "Text-to-speech is not supported by this browser.";
    return;
  }
  window.speechSynthesis.cancel();
  const speech = new SpeechSynthesisUtterance(text);
  const languageNames = {
    en: "en-US", hi: "hi-IN", mr: "mr-IN", es: "es-ES",
    fr: "fr-FR", de: "de-DE", ja: "ja-JP", zh: "zh-CN",
    ar: "ar-SA", bn: "bn-IN", ta: "ta-IN", te: "te-IN"
  };
  speech.lang = languageNames[target.value] || target.value;
  window.speechSynthesis.speak(speech);
});

document.getElementById("swapButton").addEventListener("click", () => {
  const oldSource = source.value;
  source.value = target.value;
  target.value = oldSource;

  const oldInput = input.value;
  const oldOutput = output.textContent;
  if (oldOutput !== "Your translation will appear here..." &&
      oldOutput !== "Translation could not be completed." &&
      oldOutput !== "Please wait...") {
    input.value = oldOutput;
    output.textContent = oldInput || "Your translation will appear here...";
    characterCount.textContent = `${input.value.length} characters`;
  }
  status.textContent = "Languages swapped.";
});
