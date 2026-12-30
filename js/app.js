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
    .forEach((el, i) => el.classList.toggle("on", Boolean(i) === songs));
  hero.innerHTML = songs
    ? "<h1>弹唱片段</h1><p>先练换和弦，再把歌声加进来。</p>"
    : "<h1>基础练习</h1><p>从一根弦开始，慢慢把每个音弹清楚。</p>";
  menu.innerHTML = songs ? "<b>曲目</b>" : "<b>练习清单</b>";
  for (const item of catalog[section]) {
    const button = document.createElement("button");
    button.innerHTML =
      item.title +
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
  lesson = item;
  steps = item.picking || item.lines || item.chords.map((chord) => ({ chord }));
  speed.value = item.bpm;
  tempo.textContent = item.bpm + " BPM";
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
  if (step.string)
    content = "<b>" + step.fret + "</b><small>" + step.string + "弦</small>";
  else {
    content = "<b>" + step.chord + "</b>";
    if (step.lyrics)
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
  const step = steps[pos],
    chord = lesson.holdChord || step.chord;
  const frets = chord
    ? chords[chord]
    : [4, 3, 2, 1].map((n) => (n === step.string ? step.fret : 0)).join("");
  const hand = chord ? fingers[chord] : frets;
  const description =
    Array.from(frets, (k, i) =>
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
      "拨弦"
    : step.string
      ? "拇指拨弦"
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
    board(frets, hand, !!step.string, step.string) +
    "<div><strong>" +
    heading +
    "</strong><p>" +
    description +
    "</p><b>" +
    action +
    "</b></div></div>";
  const columns = lesson.lines ? 2 : 8;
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
      ? "上排数字是品位，0 表示空弦。横图最上方是 1 弦。"
      : "下一和弦　" + (next?.chord || "结束")) +
    "</p>";
}
for (const chord of Object.keys(chords)) {
  const button = document.createElement("button");
  button.innerHTML =
    "<b>" + chord + "</b>" + board(chords[chord], fingers[chord]);
  button.onclick = () =>
    choose({
      title: chord + " 和弦",
      bpm: 50,
      beats: 4,
      chords: [chord],
      tip: "先从 4 弦到 1 弦分别拨响，再跟拍下扫。",
    });
  bank.append(button);
}
loop.onchange = draw;
openSection("exercises");
