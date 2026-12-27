/* The same colors and key sounds the app uses. Without this script the page simply leaves these parts out. */
const themes = [
  ["Aurora", "#5ad1d8", "#8c7bff", "#f58ac9", "#4b5fd6"],
  ["Sunset", "#ffb36b", "#ff6f91", "#9b6bff", "#d2456b"],
  ["Lagoon", "#4fe3c1", "#3aa6ff", "#5b6cff", "#1477b8"],
  ["Meadow", "#c9f27b", "#5fcf9a", "#3fb5c9", "#2a7f56"],
  ["Candy", "#ff9bd2", "#ffc1a1", "#a7b8ff", "#c23e8c"],
  ["Citrus", "#ffe066", "#ffa94d", "#9be15d", "#b0600b"],
  ["Grape", "#b388ff", "#7c4dff", "#e58aff", "#6b3fd1"],
  ["Berry", "#ff7a9e", "#b05cff", "#5b8cff", "#b52e6b"],
  ["Glacier", "#bfe9ff", "#9cc8ff", "#d9d6ff", "#2c6fb0"],
  ["Dusk", "#5b6cb8", "#8e6fb5", "#d98fa8", "#5d55b0"],
  ["Ember", "#ff8a5b", "#e0483e", "#ffc466", "#b8431f"],
  ["Clay", "#e8c9a8", "#d9a58c", "#b7b79b", "#98583b"],
  ["Mono", "#dadde2", "#c2c7cf", "#e9eaed", "#4a525c"],
  ["Original", "#f2f5f0", "#f2f5f0", "#f2f5f0", "#1f87a3"],
];

const themeBox = document.querySelector("#themes");
for (const [name, a, b, c, tone] of themes) {
  const button = Object.assign(document.createElement("button"), { type: "button", title: name });
  button.setAttribute("aria-label", name);
  button.setAttribute("aria-pressed", String(name === "Aurora"));
  for (const [key, value] of [["--a", a], ["--b", b], ["--c", c]]) button.style.setProperty(key, value);
  button.addEventListener("click", () => {
    for (const other of themeBox.querySelectorAll("button")) other.setAttribute("aria-pressed", String(other === button));
    for (const [key, value] of [["--c1", a], ["--c2", b], ["--c3", c], ["--tone", tone]]) document.body.style.setProperty(key, value);
  });
  themeBox.querySelector("[role=group]").append(button);
}
themeBox.hidden = false;

/** One key press. Mirrors KeySound in the app. */
export function press(sound, variant, rate) {
  const pitch = 0.94 + 0.03 * (variant % 5);
  const count = Math.floor(rate * (sound === "Bubbles" ? 0.09 : 0.075));
  const output = new Float32Array(count);
  let low = 0;
  for (let index = 0; index < count; index += 1) {
    const time = index / rate, white = Math.random() * 2 - 1;
    const tone = (hertz, decay) => Math.sin(2 * Math.PI * hertz * pitch * time) * Math.exp(-time * decay);
    let body;
    if (sound === "Thock") {
      low += (white - low) * 0.16;
      body = tone(185, 70) * 0.7 + tone(410, 110) * 0.25 + low * Math.exp(-time * 190) * 0.9;
    } else if (sound === "Clicky") {
      body = tone(240, 100) * 0.35 + white * Math.exp(-time * 700) * 0.6 + tone(3100, 420) * 0.35;
    } else if (sound === "Typewriter") {
      body = white * Math.exp(-time * 320) * 0.7 + tone(980, 95) * 0.25 + tone(2350, 160) * 0.2;
    } else {
      body = Math.sin(2 * Math.PI * pitch * (320 * time + 3400 * time * time)) * Math.exp(-time * 42) * 0.8;
    }
    const edge = Math.min(index / 20, (count - 1 - index) / 200, 1);
    output[index] = Math.max(-1, Math.min(1, body * edge)) * 0.6;
  }
  return output;
}

let audio, chosen = "Thock", presses = 0;
function play() {
  audio ??= new AudioContext();
  audio.resume();
  presses += 1;
  const samples = press(chosen, presses, audio.sampleRate);
  const buffer = audio.createBuffer(1, samples.length, audio.sampleRate);
  buffer.copyToChannel(samples, 0);
  const source = audio.createBufferSource();
  source.buffer = buffer;
  source.connect(audio.destination);
  source.start();
}

const keyBox = document.querySelector("#keys");
if ("AudioContext" in window) {
  for (const letter of "THOCK") {
    const key = Object.assign(document.createElement("button"), { type: "button", textContent: letter });
    key.addEventListener("click", play);
    keyBox.querySelector(".keys").append(key);
  }
  for (const name of ["Thock", "Clicky", "Typewriter", "Bubbles"]) {
    const option = Object.assign(document.createElement("button"), { type: "button", textContent: name });
    option.setAttribute("aria-pressed", String(name === chosen));
    option.addEventListener("click", () => {
      chosen = name;
      for (const other of keyBox.querySelectorAll(".sounds button")) other.setAttribute("aria-pressed", String(other === option));
      play();
    });
    keyBox.querySelector(".sounds").append(option);
  }
  keyBox.hidden = false;
}

const lines = ["“Hey!”", "“Betrayal!”", "“Oof. Rough day?”", "“I know where your files are.”", "“High five!”",
  "“That’s going in your permanent record.”", "“Ow. I forgive you.”", "“Do that again. See what happens.”"];
const slapBox = document.querySelector("#slap"), says = slapBox.querySelector(".says");
let slaps = 0;
slapBox.querySelector("button").addEventListener("click", () => {
  says.textContent = lines[slaps % lines.length];
  slaps += 1;
  says.classList.remove("shaking");
  void says.offsetWidth;
  says.classList.add("shaking");
});
slapBox.hidden = false;
