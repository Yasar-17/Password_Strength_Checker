"use strict";

const passwordInput = document.querySelector("#password");
const nameInput = document.querySelector("#name");
const visibilityToggle = document.querySelector("#visibility-toggle");
const ratingOutput = document.querySelector("#rating");
const scoreOutput = document.querySelector("#score");
const scoreBar = document.querySelector("#score-bar");
const entropyOutput = document.querySelector("#entropy");
const guessTimeOutput = document.querySelector("#guess-time");
const suggestionsOutput = document.querySelector("#suggestions");

const CHARACTER_TYPES = [
  { name: "lowercase", pattern: /[a-z]/ },
  { name: "uppercase", pattern: /[A-Z]/ },
  { name: "digits", pattern: /[0-9]/ },
  { name: "special", pattern: /[^a-zA-Z0-9]/ }
];

function checkLength(password) {
  return {
    passed: password.length >= 12,
    suggestion: `Add ${Math.max(0, 12 - password.length)} more ${12 - password.length === 1 ? "character" : "characters"}`
  };
}

function checkVariety(password) {
  const present = CHARACTER_TYPES.filter((type) => type.pattern.test(password));
  const missing = CHARACTER_TYPES.filter((type) => !type.pattern.test(password));
  const labels = {
    lowercase: "a lowercase letter",
    uppercase: "an uppercase letter",
    digits: "a digit",
    special: "a special character"
  };
  return {
    count: present.length,
    suggestions: missing.map((type) => `Add ${labels[type.name]}`)
  };
}

function checkCommonPassword(password) {
  const normalized = password.toLowerCase();
  const withoutTrailingDigitsAndSymbols = normalized.replace(/[\d\W_]+$/u, "");
  return COMMON_PASSWORDS.has(normalized) || (
    withoutTrailingDigitsAndSymbols.length > 0 &&
    COMMON_PASSWORDS.has(withoutTrailingDigitsAndSymbols)
  );
}

function checkPersonalName(password, name) {
  const normalizedPassword = password.normalize("NFKD").replace(/\p{M}/gu, "").toLocaleLowerCase();
  const passwordLetters = normalizedPassword.replace(/[^\p{L}\p{N}]/gu, "");
  const nameParts = name
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .toLocaleLowerCase()
    .split(/[^\p{L}\p{N}]+/gu)
    .filter((part) => [...part].length >= 3);

  return nameParts.some((part) => passwordLetters.includes(part));
}

function checkSequence(password) {
  const normalized = password.toLowerCase();
  let runLength = 1;

  for (let index = 1; index < normalized.length; index += 1) {
    const previous = normalized.charCodeAt(index - 1);
    const current = normalized.charCodeAt(index);
    const isAscendingLetter = current >= 97 && current <= 122 && previous >= 97 && previous <= 122 && current === previous + 1;
    const isAscendingDigit = current >= 48 && current <= 57 && previous >= 48 && previous <= 57 && current === previous + 1;
    const isDescendingLetter = current >= 97 && current <= 122 && previous >= 97 && previous <= 122 && current === previous - 1;
    const isDescendingDigit = current >= 48 && current <= 57 && previous >= 48 && previous <= 57 && current === previous - 1;

    if (isAscendingLetter || isAscendingDigit || isDescendingLetter || isDescendingDigit) {
      runLength += 1;
      if (runLength >= 3) {
        return true;
      }
    } else {
      runLength = 1;
    }
  }

  return false;
}

function checkRepeat(password) {
  for (let index = 2; index < password.length; index += 1) {
    if (password[index] === password[index - 1] && password[index] === password[index - 2]) {
      return true;
    }
  }
  return false;
}

function checkKeyboardRow(password) {
  const normalized = password.toLowerCase();
  const rows = ["qwertyuiop", "asdfghjkl", "zxcvbnm"];

  return rows.some((row) => {
    const patterns = [row, [...row].reverse().join("")];
    return patterns.some((pattern) => {
      for (let index = 0; index <= pattern.length - 4; index += 1) {
        if (normalized.includes(pattern.slice(index, index + 4))) {
          return true;
        }
      }
      return false;
    });
  });
}

function calculateScore(password, checks) {
  let score = Math.min(password.length * 2.5, 40) + checks.variety.count * 10;
  const hasPenalty = checks.common || checks.sequence || checks.repeat || checks.keyboardRow || checks.personalName;

  if (!hasPenalty) {
    score += 20;
  }
  if (checks.sequence) {
    score -= 15;
  }
  if (checks.repeat) {
    score -= 10;
  }
  if (checks.keyboardRow) {
    score -= 15;
  }
  if (checks.personalName) {
    score -= 15;
  }

  if (checks.common) {
    score = Math.min(score, 10);
  }
  if (password.length < 8) {
    score = Math.min(score, 30);
  }
  if (password.length < 12) {
    score = Math.min(score, 69);
  }

  return Math.round(Math.max(0, Math.min(score, 100)));
}

function getEntropy(password) {
  let poolSize = 0;
  if (/[a-z]/.test(password)) poolSize += 26;
  if (/[A-Z]/.test(password)) poolSize += 26;
  if (/[0-9]/.test(password)) poolSize += 10;
  if (/[^a-zA-Z0-9]/.test(password)) poolSize += 32;
  return password.length * Math.log2(poolSize);
}

function formatDuration(seconds) {
  if (seconds < 1) return "Less than 1 second";
  if (seconds < 60) return `About ${Math.round(seconds)} seconds`;
  if (seconds < 3600) return `About ${Math.round(seconds / 60)} minutes`;
  if (seconds < 86400) return `About ${Math.round(seconds / 3600)} hours`;
  if (seconds < 365 * 86400) return `About ${Math.round(seconds / 86400)} days`;

  const years = seconds / (365 * 86400);
  if (years < 1_000_000) {
    return `About ${(Math.round(years / 10) * 10).toLocaleString("en-US")} years`;
  }
  if (years < 1_000_000_000) {
    return `About ${(years / 1_000_000).toLocaleString("en-US", { maximumFractionDigits: 1 })} million years`;
  }
  if (years < 1_000_000_000_000) {
    return `About ${(years / 1_000_000_000).toLocaleString("en-US", { maximumFractionDigits: 1 })} billion years`;
  }
  return `About ${years.toExponential(1).replace("e+", " × 10^")} years`;
}

function getSuggestions(password, checks) {
  const suggestions = [];
  if (password.length < 12) {
    suggestions.push(checkLength(password).suggestion);
  }
  suggestions.push(...checks.variety.suggestions);
  if (checks.common) suggestions.push("Choose a less common password");
  if (checks.sequence) suggestions.push("Remove ascending or descending letter and number sequences");
  if (checks.repeat) suggestions.push("Avoid repeating the same character");
  if (checks.keyboardRow) suggestions.push("Avoid neighboring keyboard keys");
  if (checks.personalName) suggestions.push("Remove your name from the password");
  return suggestions;
}

function updatePage() {
  const password = passwordInput.value;
  if (password.length === 0) {
    ratingOutput.textContent = "Waiting for a password";
    ratingOutput.className = "rating neutral";
    scoreOutput.innerHTML = "— <span>/ 100</span>";
    scoreBar.value = 0;
    scoreBar.style.setProperty("--rating-color", "var(--rating-neutral)");
    entropyOutput.textContent = "—";
    guessTimeOutput.textContent = "—";
    suggestionsOutput.replaceChildren();
    const emptySuggestion = document.createElement("li");
    emptySuggestion.className = "empty-suggestions";
    emptySuggestion.textContent = "Suggestions will appear here as you type.";
    suggestionsOutput.append(emptySuggestion);
    return;
  }

  const checks = {
    length: checkLength(password),
    variety: checkVariety(password),
    common: checkCommonPassword(password),
    sequence: checkSequence(password),
    repeat: checkRepeat(password),
    keyboardRow: checkKeyboardRow(password),
    personalName: checkPersonalName(password, nameInput.value)
  };
  const score = calculateScore(password, checks);
  const rating = score < 40 ? "Weak" : score < 70 ? "Medium" : "Strong";

  ratingOutput.textContent = rating;
  ratingOutput.className = `rating ${rating.toLowerCase()}`;
  scoreOutput.innerHTML = `${score} <span>/ 100</span>`;
  scoreBar.value = score;
  scoreBar.style.setProperty("--rating-color", `var(--rating-${rating.toLowerCase()})`);

  const entropyBits = getEntropy(password);
  const poolSize = (/[a-z]/.test(password) ? 26 : 0) +
    (/[A-Z]/.test(password) ? 26 : 0) +
    (/[0-9]/.test(password) ? 10 : 0) +
    (/[^a-zA-Z0-9]/.test(password) ? 32 : 0);
  const secondsToTryAll = poolSize ** password.length / 10_000_000_000;
  entropyOutput.textContent = `${Math.round(entropyBits)} bits`;
  guessTimeOutput.textContent = formatDuration(secondsToTryAll);

  const suggestions = getSuggestions(password, checks);
  suggestionsOutput.replaceChildren();
  if (suggestions.length === 0) {
    const positive = document.createElement("li");
    positive.textContent = "No issues found by these checks.";
    suggestionsOutput.append(positive);
  } else {
    suggestions.forEach((suggestion) => {
      const item = document.createElement("li");
      item.textContent = suggestion;
      suggestionsOutput.append(item);
    });
  }
}

passwordInput.addEventListener("input", updatePage);
nameInput.addEventListener("input", updatePage);
visibilityToggle.addEventListener("click", () => {
  const isVisible = passwordInput.type === "text";
  passwordInput.type = isVisible ? "password" : "text";
  visibilityToggle.setAttribute("aria-label", isVisible ? "Show password" : "Hide password");
  visibilityToggle.setAttribute("aria-pressed", String(!isVisible));
  visibilityToggle.dataset.visible = String(!isVisible);
  passwordInput.focus();
});

updatePage();
