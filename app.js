const pwInput = document.getElementById("pwInput");
const toggleVis = document.getElementById("toggleVis");
const clearBtn = document.getElementById("clearBtn");

const meterFill = document.getElementById("meterFill");
const strengthLabel = document.getElementById("strengthLabel");
const checksCount = document.getElementById("checksCount");

const statLen = document.getElementById("statLen");
const statEntropy = document.getElementById("statEntropy");
const statPool = document.getElementById("statPool");
const statCrack = document.getElementById("statCrack");

const suggestionsSection = document.getElementById("suggestionsSection");
const suggestionsList = document.getElementById("suggestionsList");

const alternativesSection = document.getElementById("alternativesSection");
const altGrid = document.getElementById("altGrid");
const refreshAlts = document.getElementById("refreshAlts");

const historySection = document.getElementById("historySection");
const historyList = document.getElementById("historyList");

const toast = document.getElementById("toast");

const history = [];

const commonPasswords = [
"password",
"password123",
"123456",
"12345678",
"qwerty",
"admin",
"welcome",
"letmein",
"iloveyou"
];

const dictionaryWords = [
"hello",
"india",
"football",
"dragon",
"monkey",
"computer",
"secret",
"welcome"
];

function showToast(message) {
toast.textContent = message;
toast.classList.add("show");

setTimeout(() => {
toast.classList.remove("show");
}, 2000);
}

function calculateCharset(password) {
let size = 0;

if (/[a-z]/.test(password)) size += 26;
if (/[A-Z]/.test(password)) size += 26;
if (/[0-9]/.test(password)) size += 10;
if (/[^A-Za-z0-9]/.test(password)) size += 33;

return size;
}

function calculateEntropy(password) {
const pool = calculateCharset(password);
if (!pool || !password.length) return 0;

return Math.round(password.length * Math.log2(pool));
}

function estimateCrackTime(entropy) {
const guessesPerSecond = 1e10;
const seconds = Math.pow(2, entropy) / guessesPerSecond;

if (seconds < 60) return "Instant";
if (seconds < 3600) return `${Math.floor(seconds / 60)} min`;
if (seconds < 86400) return `${Math.floor(seconds / 3600)} hrs`;
if (seconds < 31536000) return `${Math.floor(seconds / 86400)} days`;

return `${Math.floor(seconds / 31536000)} years`;
}

function hasRepeatingPattern(password) {
return /(.)\1{2,}/.test(password);
}

function updateCheck(id, passed) {
const el = document.getElementById(id);

el.classList.remove("pass", "fail");
el.classList.add(passed ? "pass" : "fail");
}

function generatePassword(length = 16) {
const chars =
"abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()_+-=[]{}";

let result = "";

for (let i = 0; i < length; i++) {
result += chars[Math.floor(Math.random() * chars.length)];
}

return result;
}

function generateAlternatives() {
altGrid.innerHTML = "";

const variants = [
{ type: "Random 16", length: 16 },
{ type: "Random 20", length: 20 },
{ type: "Random 24", length: 24 }
];

variants.forEach(v => {
const pw = generatePassword(v.length);

const card = document.createElement("div");
card.className = "alt-card";

card.innerHTML = `
  <div class="alt-card-inner">
    <div class="alt-type">${v.type}</div>
    <div class="alt-pw">${pw}</div>
    <div class="alt-meta">${calculateEntropy(pw)} bits</div>
  </div>
`;

card.addEventListener("click", async () => {
  await navigator.clipboard.writeText(pw);
  showToast("Password copied");
});

altGrid.appendChild(card);

});

alternativesSection.style.display = "block";
}

function addHistory(password, strength, entropy) {
if (!password.length) return;

history.unshift({
password: "*".repeat(Math.min(password.length, 12)),
strength,
entropy
});

history.splice(8);

historyList.innerHTML = "";

history.forEach(item => {
const row = document.createElement("div");
row.className = "history-item";

row.innerHTML = `
  <div class="history-dot" style="background:${strengthColor(item.strength)}"></div>
  <div class="history-masked">${item.password}</div>
  <div class="history-strength">${item.strength}</div>
  <div class="history-entropy">${item.entropy} bits</div>
`;

historyList.appendChild(row);

});

historySection.style.display = "block";
}

function strengthColor(label) {
switch (label) {
case "Weak":
return "#f87171";
case "Fair":
return "#fbbf24";
case "Good":
return "#60a5fa";
case "Strong":
return "#34d399";
default:
return "#6c7fff";
}
}

function analyzePassword(password) {
const checks = {
len: password.length >= 12,
upper: /[A-Z]/.test(password),
lower: /[a-z]/.test(password),
digit: /[0-9]/.test(password),
special: /[^A-Za-z0-9]/.test(password),
common: !commonPasswords.includes(password.toLowerCase()),
dict: !dictionaryWords.includes(password.toLowerCase()),
repeat: !hasRepeatingPattern(password)
};

updateCheck("chk-len", checks.len);
updateCheck("chk-upper", checks.upper);
updateCheck("chk-lower", checks.lower);
updateCheck("chk-digit", checks.digit);
updateCheck("chk-special", checks.special);
updateCheck("chk-nocommon", checks.common);
updateCheck("chk-nodeict", checks.dict);
updateCheck("chk-norep", checks.repeat);

const passed = Object.values(checks).filter(Boolean).length;
const score = Math.round((passed / 8) * 100);

let label = "Weak";
let color = "#f87171";

if (score >= 40) {
label = "Fair";
color = "#fbbf24";
}

if (score >= 65) {
label = "Good";
color = "#60a5fa";
}

if (score >= 85) {
label = "Strong";
color = "#34d399";
}

meterFill.style.width = score + "%";
meterFill.style.background = color;

strengthLabel.textContent = label;
strengthLabel.style.color = color;

checksCount.textContent = `${passed}/8 checks`;

const entropy = calculateEntropy(password);

statLen.textContent = password.length;
statEntropy.innerHTML = `${entropy} <span class="stat-unit">bits</span>`;
statPool.textContent = calculateCharset(password);
statCrack.textContent = estimateCrackTime(entropy);

const suggestions = [];

if (!checks.len) suggestions.push("Use at least 12 characters.");
if (!checks.upper) suggestions.push("Add uppercase letters.");
if (!checks.lower) suggestions.push("Add lowercase letters.");
if (!checks.digit) suggestions.push("Add numbers.");
if (!checks.special) suggestions.push("Add special symbols.");
if (!checks.repeat) suggestions.push("Avoid repeated characters.");
if (!checks.common) suggestions.push("Avoid common passwords.");

suggestionsList.innerHTML = "";

if (suggestions.length) {
suggestions.forEach(text => {
const li = document.createElement("li");
li.className = "suggestion-item";
li.innerHTML = `<span class="suggestion-icon">⚠️</span><span>${text}</span>`;
suggestionsList.appendChild(li);
});

suggestionsSection.style.display = "block";

} else {
suggestionsSection.style.display = "none";
}

generateAlternatives();

return { label, entropy };
}

pwInput.addEventListener("input", () => {
const password = pwInput.value;

if (!password.length) {
meterFill.style.width = "0%";
strengthLabel.textContent = "—";
checksCount.textContent = "";
return;
}

const result = analyzePassword(password);

clearTimeout(window.historyTimer);

window.historyTimer = setTimeout(() => {
addHistory(password, result.label, result.entropy);
}, 1500);
});

toggleVis.addEventListener("click", () => {
pwInput.type =
pwInput.type === "password" ? "text" : "password";
});

clearBtn.addEventListener("click", () => {
pwInput.value = "";
pwInput.dispatchEvent(new Event("input"));
});

refreshAlts.addEventListener("click", generateAlternatives);

generateAlternatives();
