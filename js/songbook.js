// Practice patterns are independent of the recording's timing.
const strokes = {
  down: ["↓", "↓", "↓", "↓"],
  alternate: ["↓", "↑", "↓", "↑"],
  slow: ["↓", "—", "↓", "—"],
};
let pattern = "down",
  recordingURL;
const recording = document.createElement("details");
recording.innerHTML =
  '<summary>听自己的弹唱录音</summary><input type="file" accept="audio/*"><audio controls hidden></audio><p>仅在本机播放，不上传，录音与节拍器独立。</p>';
const voice = recording.querySelector("audio");
voice.onplay = () => stop();
recording.querySelector("input").onchange = (e) => {
  const file = e.target.files[0];
  if (!file) return;
  if (recordingURL) URL.revokeObjectURL(recordingURL);
  voice.src = recordingURL = URL.createObjectURL(file);
  voice.hidden = false;
};
function songMode(item) {
  const singing = !!(item.key || item.lines);
  if (!voice.paused) voice.pause();
  if (recordingURL) URL.revokeObjectURL(recordingURL);
  voice.removeAttribute("src");
  voice.hidden = true;
  recording.querySelector("input").value = "";
  recording.remove();
  document.querySelector(".guide").hidden = singing;

  if (singing) document.querySelector("article").append(recording);
  play.textContent = singing ? "▶ 试听伴奏" : "▶ 开始跟练";
}
function buildSong() {
  const unique = [...new Set(steps.map((s) => s.chord))];
  const charts = unique
    .map(
      (c) =>
        '<button data-chord="' +
        c +
        '" aria-label="试听 ' +
        c +
        '">' +
        c +
        board(chords[c], fingers[c]) +
        "</button>",
    )
    .join("");
  stage.innerHTML =
    "<h2>" +
    lesson.title +
    '</h2><h3>01　左手和弦 <small>点图听单个和弦</small></h3><div class="charts">' +
    charts +
    '</div><h3>02　右手节奏型 <select aria-label="选择练习节奏"><option value="down">每拍下扫</option><option value="slow">隔拍下扫</option><option value="alternate">下上交替</option></select></h3><div class="pulse"></div><p>↓ 从 4 弦扫向 1 弦　↑ 反向扫　— 让余音延续</p><p>练习版每个和弦四拍，合成伴奏无人声，节奏与原唱可能不同。</p><div id="transport"></div><h3>03　歌词与和弦 <small>点任意和弦从该处练习</small></h3><div class="sheet"></div>';
  const footer = document.querySelector("footer");
  $("transport").append(footer);
  const controls = document.createElement("div");
  controls.className = "extras";
  controls.innerHTML =
    '<label><input type="checkbox" checked id="backing">伴奏</label><button id="wav">下载伴奏 WAV</button><small role="status"></small>';
  $("transport").append(controls);
  $("backing").onchange = () => {
    if (!timer) stop();
  };
  $("wav").onclick = () => exportSong(controls.querySelector("small"));
  const select = stage.querySelector("select");
  select.value = pattern;
  function rhythm() {
    pattern = select.value;
    stage.querySelector(".pulse").innerHTML = strokes[pattern]
      .map(
        (x, i) =>
          "<span><small>第 " + (i + 1) + " 拍</small><b>" + x + "</b></span>",
      )
      .join("");
    highlightSong();
  }
  select.onchange = rhythm;
  for (const el of stage.querySelectorAll("[data-chord]"))
    el.onclick = () => {
      stop();
      voice.pause();
      enableAudio();
      strum(el.dataset.chord, "↓");
    };
  const sheet = stage.querySelector(".sheet");
  let row;
  steps.forEach((s, i) => {
    if (!row || (lesson.starts ? lesson.starts.includes(i) : i % 4 === 0)) {
      row = document.createElement("div");
      sheet.append(row);
    }
    const el = document.createElement("button");
    el.onclick = () => jump(i);
    const prefix = document.createElement("span"),
      part = document.createElement("span"),
      symbol = document.createElement("b");
    prefix.textContent = s.prefix || "";
    symbol.textContent = s.chord;
    const text = s.phrase || s.caption || "·";
    const mark = document.createElement("u");
    mark.textContent = Array.from(text)[0];
    const group = document.createElement("span");
    group.className = "cue";
    if (s.prefix) {
      prefix.className = "lead";
      group.append(prefix);
    }
    part.append(mark, Array.from(text).slice(1).join(""));
    el.append(symbol, part);
    group.append(el);
    row.append(group);
  });
  rhythm();
}
function highlightSong() {
  stage
    .querySelectorAll("[data-chord]")
    .forEach((el) =>
      el.classList.toggle("current", el.dataset.chord === steps[pos].chord),
    );
  stage
    .querySelectorAll(".pulse span")
    .forEach((el, i) => el.classList.toggle("current", beat === i));
  stage
    .querySelectorAll(".sheet button")
    .forEach((el, i) => el.classList.toggle("current", pos === i));
}
