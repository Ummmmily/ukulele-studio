function drawTab() {
  if (lesson.layered) return drawArrangement();
  const { string, fret, finger } = steps[pos];
  const offset = fret > 4 ? 4 : 0;
  const cell = (n) => [4, 3, 2, 1].map((i) => (i === string ? n : 0));
  const hand = ["", "中指", "食指", "拇指", "拇指"][string];
  stage.innerHTML =
    "<h2>" +
    lesson.title +
    "</h2><p>" +
    lesson.tip +
    '</p><div class="focus">' +
    board(cell(fret), cell(finger), false, string, offset) +
    "<div><small>第 " +
    (1 + Math.floor(pos / 4)) +
    " 小节 · 第 " +
    ((pos % 4) + 1) +
    " 拍</small><br><strong>" +
    string +
    " 弦 · " +
    (fret ? fret + " 品" : "空弦") +
    "</strong><p>" +
    (fret ? "左手" + names[finger] + "按弦" : "左手不用按弦") +
    "</p><b>右手" +
    hand +
    "拨弦</b></div></div><p>四线谱从左往右读。数字是品位，0 是空弦。点数字听单音，点小节号听四拍。</p>";
  renderBars();
}
function renderBars() {
  for (let j = 0; j < steps.length; j += 8) {
    const blocks = document.createElement("div");
    blocks.className = "tabrow";
    for (let start = j; start < Math.min(steps.length, j + 8); start += 4) {
      const bar = document.createElement("div");
      bar.className = "tabbar";
      const listen = document.createElement("button");
      listen.textContent =
        "▷ 第 " + (start / 4 + 1) + " 小节　" + (steps[start].harmony || "");
      listen.onclick = () => {
        stop();
        demoOnce(start, Math.min(start + 4, steps.length));
      };
      bar.append(listen);
      const strings = document.createElement("div");
      strings.className = "strings";
      strings.innerHTML = "<small>1 A<br>2 E<br>3 C<br>4 G</small>";
      steps.slice(start, start + 4).forEach((note, i) => {
        const b = document.createElement("button");
        const notes = note.notes || [note];
        b.setAttribute(
          "aria-label",
          notes.map((n) => n.string + "弦" + n.fret + "品").join("和") ||
            "延音",
        );
        if (pos === start + i) b.className = "current";
        b.innerHTML =
          notes
            .map(
              (n) =>
                '<b style="grid-column:1;grid-row:' +
                n.string +
                '">' +
                n.fret +
                "</b>",
            )
            .join("") || "<b>—</b>";
        b.onclick = () => {
          jump(start + i);
          preview(note);
        };
        strings.append(b);
      });
      bar.append(strings);
      blocks.append(bar);
    }
    stage.append(blocks);
  }
}
function drawArrangement() {
  const step = steps[pos];
  const notes = step.notes.length
    ? step.notes
    : steps
        .slice(0, pos)
        .reverse()
        .find((s) => s.notes.length).notes;
  const cells = (field) =>
    [4, 3, 2, 1].map(
      (n) => notes.find((note) => note.string === n)?.[field] || 0,
    );
  const offset = Math.max(...cells("fret")) > 4 ? 4 : 0;
  const left = notes
    .map(
      (n) =>
        n.string +
        " 弦 · " +
        (n.fret ? names[n.finger] + "按 " + n.fret + " 品" : "空弦"),
    )
    .join("<br>");
  const right = notes
    .map((n) =>
      n.string === 3 && notes.some((v) => v.string === 4)
        ? "食指"
        : ["", "中指", "食指", "拇指", "拇指"][n.string],
    )
    .join("、");
  if (!$("canonFocus")) {
    $("stage").before(document.querySelector("footer"));
    stage.innerHTML =
      "<h2>" +
      lesson.title +
      "</h2><p>" +
      lesson.tip +
      '</p><div class="focus" id="canonFocus"></div><p>同列数字一起拨，0 是空弦，— 让余音延续。点小节号试听四拍，点数字听这一拍。</p>';
    renderBars();
  }
  $("canonFocus").innerHTML =
    board(
      cells("fret"),
      cells("finger"),
      false,
      notes.map((n) => n.string),
      offset,
    ) +
    "<div><small>第 " +
    (1 + Math.floor(pos / 4)) +
    " 小节 · 第 " +
    ((pos % 4) + 1) +
    " 拍</small><br><strong>" +
    step.harmony +
    " · " +
    (!step.notes.length ? "延音" : notes.length > 1 ? "同时拨" : "单音") +
    "</strong><p>" +
    left +
    "</p><b>" +
    (!step.notes.length ? "保持不动，听余音" : "右手" + right + "拨弦") +
    "</b></div>";
  stage
    .querySelectorAll(".strings button")
    .forEach((b, i) => b.classList.toggle("current", i === pos));
}
