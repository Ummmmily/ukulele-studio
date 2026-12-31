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
  play.textContent = singing ? "▶ 按谱试听" : "▶ 开始跟练";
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
    '</div><h3>02　右手节奏型 <select aria-label="选择练习节奏"><option value="down">每拍下扫</option><option value="slow">隔拍下扫</option><option value="alternate">下上交替</option></select></h3><div class="pulse"></div><p>↓ 从 4 弦扫向 1 弦　↑ 反向扫　— 让余音延续</p><p>未标时值默认每处 4 拍。点歌词调整拍数，按谱试听按所选节奏和拍数播放伴奏，不含人声。</p><div id="transport"></div><h3>03　歌词与和弦 <small>点任意和弦从该处练习</small></h3><div class="sheet"></div>';
  const footer = document.querySelector("footer");
  $("transport").append(footer);
  const controls = document.createElement("div");
  controls.className = "extras";
  controls.innerHTML =
    '<label><input type="checkbox" checked id="backing">伴奏</label><button id="wav">下载伴奏 WAV</button><small role="status"></small>';
  $("transport").append(controls);
  $("backing").onchange = () => {
    stop();highlightSong();
  };
  $("wav").onclick = () => exportSong(controls.querySelector("small"));
  const select = stage.querySelector("select");
  select.value = pattern;
  function rhythm() {
    stop(); beat=0; pattern = select.value;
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
  setupTiming();
  highlightSong();
}
function highlightSong() {
  stage
    .querySelectorAll("[data-chord]")
    .forEach((el) =>
      el.classList.toggle("current", el.dataset.chord === steps[pos].chord),
    );
  stage
    .querySelectorAll(".pulse span")
    .forEach((el, i) => el.classList.toggle("current", beat % strokes[pattern].length === i));
  stage
    .querySelectorAll(".sheet button")
    .forEach((el, i) => el.classList.toggle("current", pos === i));
  updateTiming();
}

// One event per stroke. A short chord uses the beginning of the pattern;
// a long chord repeats it. Fractional final beats end at the next cue.
let durations = [], rhythmOnly = false, rhythmOrigin = 0, timingKey;
function strokeAt(index) {
  const sequence = strokes[pattern];
  return sequence[index % sequence.length];
}
function beatLength(index, localBeat) {
  return Math.min(1, durations[index] - localBeat);
}
function songEvents() {
  let time = 0;
  const events = [];
  steps.forEach(({chord}, index) => {
    for (let k=0; k<durations[index]; k++) {
      const dir = strokeAt(k);
      if (dir !== "—") events.push({time, chord, dir});
      time += beatLength(index,k);
    }
  });
  return {events, time};
}
function updateTiming() {
  const meta = $("cueTime");
  if (!meta) return;
  $("duration").value = durations[pos];
  meta.textContent = "第 "+(pos+1)+" 处 · "+steps[pos].chord+"　"+
    (rhythmOnly ? "节奏示范" : "已到 "+beat+" 拍 · 共 "+durations[pos]+" 拍");

}
function setupTiming() {
  timingKey = "studio.beats.v1."+JSON.stringify([lesson.key||lesson.title,steps.map(s=>s.chord)]);
  const defaults=steps.map(s=>s.beats||lesson.beats||4);
  durations=defaults.slice();
  try {
    const stored=JSON.parse(localStorage.getItem(timingKey));
    if(Array.isArray(stored)&&stored.length===steps.length&&stored.every(n=>Number.isInteger(n*2)&&n>=.5&&n<=16)) durations=stored;
  } catch {}
  const panel=document.createElement("div");
  panel.className="extras";
  panel.innerHTML='<button id="hearRhythm">▷ 节奏型试听</button><small>只弹当前和弦一轮，不换和弦</small>';
  stage.querySelector(".pulse").after(panel);
  const editor=document.createElement("div");
  editor.className="extras";
  editor.innerHTML='<strong id="cueTime" style="font:600 14px system-ui"></strong><label>此处时值 <select id="duration"></select></label><button id="resetTimes">恢复默认</button><small id="storedTime" role="status"></small>';
  stage.querySelector(".sheet").before(editor);
  for(let n=.5;n<=16;n+=.5) $("duration").add(new Option(n+" 拍",n));
  const cells=stage.querySelectorAll(".sheet button");
  function labels() {
    cells.forEach((cell,i)=>{
      const tag=cell.querySelector("small")||document.createElement("small");
      tag.style.cssText="font-size:11px;line-height:1.4;margin:2px 0;color:inherit;opacity:.8";
      tag.textContent=durations[i]+"拍";
      cell.append(tag);
    });
  }
  labels();
  function save(reset){
    stop();beat=0;
    if(reset)durations=defaults.slice();
    else durations[pos]=Number($("duration").value);
    try{
      if(reset)localStorage.removeItem(timingKey);
      else localStorage.setItem(timingKey,JSON.stringify(durations));
      $("storedTime").textContent=reset?"已恢复":"已保存到本机";
    }catch{$("storedTime").textContent="仅本次有效"}
    labels();highlightSong();
  }
  $("duration").onchange=()=>save(false);
  $("resetTimes").onclick=()=>save(true);
  $("hearRhythm").onclick=()=>{
    if(rhythmOnly){stop();highlightSong();return}
    stop();rhythmOrigin=beat;rhythmOnly=true;beat=0;
    if(!voice.paused)voice.pause();
    enableAudio();$("hearRhythm").textContent="■ 停止示范";tick();
  };
}
