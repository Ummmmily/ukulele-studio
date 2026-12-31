function drawTab() {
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
  for (let j = 0; j < steps.length; j += 8) {
    const blocks = document.createElement("div");
    blocks.className = "tabrow";
    for (let start = j; start < Math.min(steps.length, j + 8); start += 4) {
      const bar = document.createElement("div");
      bar.className = "tabbar";
      const listen = document.createElement("button");
      listen.textContent = "▷ 第 " + (start / 4 + 1) + " 小节";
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
        b.setAttribute("aria-label", note.string + " 弦 " + note.fret + " 品");
        if (pos === start + i) b.className = "current";
        b.innerHTML =
          '<b style="grid-row:' + note.string + '">' + note.fret + "</b>";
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
