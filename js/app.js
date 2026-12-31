const [menu, hero, stage, bank, loop, sound, play, speed, tempo] =
  " menu hero stage bank loop sound play speed tempo".trim().split(" ").map($);
let lesson,
  steps,
  pos = 0,
  beat = 0;
function openSection(section) {
  const songs = section === "songs";
  document
    .querySelectorAll("nav button")
    .forEach((el, i) =>
      el.classList.toggle(
        "on",
        ["exercises", "library", "songs", "fingerstyle"][i] === section,
      ),
    );
  const library = section === "library";
  menu.hidden = library;
  document.querySelector("main").classList.toggle("library", library);
  if (library) {
    hero.innerHTML = "<h1>和弦库</h1><p>选一个和弦，听完再跟着扫弦。</p>";
    chooseChord("C", false);
    return;
  }
  hero.innerHTML = songs
    ? "<h1>弹唱片段</h1><p>先练换和弦，再把歌声加进来。</p>"
    : "<h1>基础练习</h1><p>从一根弦开始，慢慢把每个音弹清楚。</p>";
  if (section === "fingerstyle")
    hero.innerHTML = "<h1>指弹片段</h1><p>先听四拍，再跟着四线谱逐音练习。</p>";
  menu.innerHTML = songs ? "<b>曲目</b>" : "<b>练习清单</b>";
  for (const item of catalog[section]) {
    const button = document.createElement("button");
    button.innerHTML = item.key
      ? item.title +
        "<small>" +
        item.artist +
        " · " +
        scoreStatus(item) +
        "</small>"
      : item.title +
        "<small><i>" +
        "●".repeat(item.level) +
        "○".repeat(3 - item.level) +
        "</i>　" +
        ["", "入门", "初级", "进阶"][item.level] +
        " · " +
        item.bpm +
        " BPM</small>";
    button.onclick = () => choose(item, button);
    menu.append(button);
  }
  menu.querySelector("button").click();
}
function choose(item, button) {
  menu
    .querySelectorAll("button")
    .forEach((el) => el.classList.toggle("on", el === button));
  stop();
  document.querySelector("#editor")?.remove();
  stage.after(document.querySelector("footer"));
  songMode(item);
  $("compare").replaceChildren();
  $("demo").hidden = !!(item.key || item.lines);
  bank.closest("details").hidden = !item.library;
  if (item.library) {
    bank.closest("details").open = true;
    document.querySelector(".guide").hidden = true;
  }

  if (item.key || item.lines) sound.checked = false;
  else sound.checked = true;
  $("score").replaceChildren();
  document.querySelector("footer").hidden = !!item.key;
  if (item.key) return openScore(item, button);
  loadLesson(item);
}
function loadLesson(item) {
  stage.after(document.querySelector("footer"));
  lesson = item;
  steps = item.picking || item.lines || item.chords.map((chord) => ({ chord }));
  speed.value = item.bpm;
  tempo.textContent = item.bpm + " BPM";
  pos = beat = 0;
  if (item.layered) stage.replaceChildren();
  if (item.lines) buildSong();
  jump(0);
}
function jump(k) {
  stop();
  pos = k;
  beat = 0;
  draw();
}
function move(delta) {
  jump((pos + delta + steps.length) % steps.length);
}
function renderStep(step, index) {
  let content;
  if (step.custom)
    content = "<b>" + step.chord + "</b>" + safeText(step.caption);
  else if (step.string)
    content =
      "<b>" +
      step.string +
      "弦 · " +
      (step.fret ? step.fret + "品" : "空弦") +
      "</b><small>" +
      (lesson.holdChord ? "保持 " + lesson.holdChord : names[step.fret]) +
      "</small>";
  else {
    content = "<b>" + step.chord + "</b>";
    if (step.phrase)
      content +=
        step.prefix + "<u>" + step.phrase[0] + "</u>" + step.phrase.slice(1);
    else if (step.lyrics)
      content += Array.from(step.lyrics, (char, i) => {
        const active = index === pos && beat === i;
        return (
          '<span class="syllable">' +
          (step.notes?.[i] || "") +
          '<span class="' +
          (active ? "active" : "") +
          '">' +
          (i === 0 ? "<u>" + char + "</u>" : char) +
          "</span></span>"
        );
      }).join("");
  }
  return (
    '<button onclick="jump(' +
    index +
    ')" class="' +
    (index === pos ? "on" : "") +
    '">' +
    content +
    "</button>"
  );
}
function draw() {
  if (lesson.solo) return drawTab();
  if (lesson.lines) return highlightSong();
  const step = steps[pos],
    chord = lesson.holdChord || step.chord;
  const frets = chord
    ? chords[chord]
    : [4, 3, 2, 1].map((n) => (n === step.string ? step.fret : 0)).join("");
  const hand = chord ? fingers[chord] : frets;
  const climb = step.string && !chord;
  const description = climb
    ? climbingCue(step, steps[pos - 1])
    : Array.from(frets, (k, i) =>
        +k ? names[hand[i]] + "按 " + (4 - i) + " 弦 " + k + " 品" : "",
      )
        .filter(Boolean)
        .join("<br>") || "左手放松，不按弦";
  const heading = step.string
    ? step.string + " 弦 · " + (step.fret ? step.fret + " 品" : "空弦")
    : chord + " 和弦";
  const action = lesson.holdChord
    ? "保持 " +
      chord +
      " · " +
      ["", "中指", "食指", "拇指", "拇指"][step.string] +
      "拨第" +
      step.string +
      "弦"
    : step.string
      ? "右手拇指拨第" + step.string + "弦"
      : lesson.firstBeatOnly && beat
        ? "保持余音"
        : "↓ 向下扫弦";
  let html =
    "<small>步骤 " +
    (pos + 1) +
    " / " +
    steps.length +
    "　·　" +
    (step.string ? "单音练习" : beat + 1 + " / " + lesson.beats + " 拍") +
    "</small><h2>" +
    lesson.title +
    "</h2><p>" +
    lesson.tip +
    '</p><div class="focus">' +
    board(frets, hand, climb, step.string) +
    "<div><strong>" +
    heading +
    "</strong><p>" +
    description +
    "</p><b>" +
    action +
    "</b></div></div>";
  if (climb)
    html += "<small>实心为当前按指　描边为保留手指　▲ 为拨弦位置</small>";
  const columns = lesson.lines ? 2 : step.string ? 4 : 8;
  for (let j = 0; j < steps.length; j += columns)
    html +=
      '<div class="line">' +
      steps
        .slice(j, j + columns)
        .map((step, i) => renderStep(step, j + i))
        .join("") +
      "</div>";
  const next = steps[pos + 1] || (loop.checked && steps[0]);
  stage.innerHTML =
    html +
    "<p>" +
    (step.string
      ? climb
        ? connection(step)
        : "左手保持 C 和弦，右手只拨 ▲ 标出的弦。"
      : "下一和弦　" + (next?.chord || "结束")) +
    "</p>";
  const compare = $("compare");
  compare.replaceChildren();
  const listen = document.createElement("button");
  listen.textContent = step.string ? "▷ 听当前单音" : "▷ 听当前和弦";
  listen.onclick = () => preview(step);
  compare.append(listen);
  if (climb || lesson.holdChord) {
    const related = climb ? matchingChords(step) : [lesson.holdChord];
    if (related.length) {
      const label = document.createElement("p");
      label.textContent = climb
        ? "同一按弦位置 · 点图对比完整和弦"
        : "点图对比完整和弦";
      compare.append(label);
      const row = document.createElement("div");
      row.className = "charts";
      for (const c of related) {
        const btn = document.createElement("button");
        btn.innerHTML = c + board(chords[c], fingers[c]);
        btn.onclick = () => preview({ chord: c });
        row.append(btn);
      }
      compare.append(row);
    }
  }
}
for (const chord of Object.keys(chords)) {
  const button = document.createElement("button");
  button.innerHTML =
    "<b>" + chord + "</b>" + board(chords[chord], fingers[chord]);
  button.dataset.name = chord;
  button.onclick = () => chooseChord(chord, true);
  bank.append(button);
}
function chooseChord(chord, listen) {
  bank
    .querySelectorAll("button")
    .forEach((btn) =>
      btn.classList.toggle("current", btn.dataset.name === chord),
    );
  choose({
    library: true,
    title: chord + " 和弦",
    bpm: 50,
    beats: 4,
    chords: [chord],
    tip: "先从 4 弦到 1 弦分别拨响，再跟拍下扫。",
  });
  if (listen) preview({ chord });
}
loop.onchange = draw;
openSection("exercises");
