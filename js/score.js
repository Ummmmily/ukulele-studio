function safeText(value) {
  const node = document.createElement("span");
  node.textContent = value;
  return node.innerHTML;
}
function readChart(item) {
  try {
    return localStorage.getItem("studio.chart." + item.key) || "";
  } catch {
    return "";
  }
}
function parseChart(text) {
  const lines = [];
  for (const row of text.trim().split(/\n/)) {
    if (!row.trim()) continue;
    const tokens = row
      .trim()
      .split(/[\s|,，]+/)
      .filter(Boolean);
    if (!tokens.length) continue;
    if (tokens.every((c) => Object.hasOwn(chords, c))) {
      for (const chord of tokens)
        lines.push({ chord, custom: true, caption: "" });
    } else {
      const [chord, ...rest] = row.trim().split(/\s+/);
      if (
        !Object.hasOwn(chords, chord) ||
        !rest.length ||
        /^[A-G][#b]?(m|maj|sus|dim|add)?\d*$/.test(rest[0])
      )
        throw Error("请检查这一行的和弦：" + row);
      lines.push({ chord, custom: true, caption: rest.join(" ") });
    }
  }
  if (!lines.length) throw Error("请先输入和弦。");
  return lines;
}
function levelFor(lines) {
  const types = new Set(lines.map((line) => line.chord));
  return types.size >= 5
    ? "进阶"
    : types.size > 2 ||
        [...types].some((c) => ["G", "Em", "Dm", "G7"].includes(c))
      ? "初级"
      : "入门";
}
function renderLevel(button, item, personalLines) {
  const labels = ["未定级", "入门", "初级", "进阶"];
  const source = personalLines ? item : item.chart || item;
  let level = source.level || 0;
  if (personalLines || (!level && item.key && !item.chart)) {
    try {
      level = labels.indexOf(levelFor(personalLines || parseChart(readChart(item))));
    } catch {
      level = 0;
    }
  }
  const meta = button.querySelector("small") || document.createElement("small");
  const dots = document.createElement("i");
  dots.textContent = "●".repeat(level) + "○".repeat(3 - level);
  meta.replaceChildren(dots, "　" + labels[level] + " · " + source.bpm + " BPM");
  button.append(meta);
}
function openScore(item, button) {
  stage.replaceChildren();
  const panel = $("score");
  panel.innerHTML =
    "<h2>" +
    item.title +
    "</h2><p>" +
    item.artist +
    '　·　<a target="_blank" rel="noopener noreferrer">在 YouTube 搜索弹唱教学 ↗</a></p><details open><summary>贴入我的和弦谱</summary><p>用空格分隔和弦，或每行写一个和弦，空一格后写对应歌词。支持 ' +
    Object.keys(chords).join("、") +
    '。</p><textarea aria-label="个人和弦谱" rows="4" maxlength="5000" placeholder="在这里粘贴或输入"></textarea><button>保存并练习</button><p>谱子仅保存在当前浏览器。每个和弦按四拍慢练，难度按指法估算。</p></details><p role="status"></p>';
  panel.querySelector("a").href =
    "https://www.youtube.com/results?search_query=" +
    encodeURIComponent(item.title + " " + item.artist + " 尤克里里 弹唱 教学");
  if (item.tutorial) {
    panel.querySelector("a").href = item.tutorial;
    panel.querySelector("a").textContent =
      item.tutorialLabel || "观看尤克里里教学 ↗";
    const intro = panel.querySelector("p");
    for (const video of item.videos || []) {
      const link = panel.querySelector("a").cloneNode(false);
      link.href = "https://www.youtube.com/watch?v=" + video.id;
      link.textContent = video.label;
      intro.append("　", link);
    }
  }
  if (!readChart(item)) {
    panel.querySelector("details").open = false;
    panel.querySelector("details").before(
      Object.assign(document.createElement("p"), {
        textContent:
          "这首歌暂无内置谱。添加和弦后可查看指法、选择节奏型并试听伴奏。",
      }),
    );
  }
  const input = panel.querySelector("textarea"),
    details = panel.querySelector("details"),
    status = panel.querySelector("[role=status]");
  input.value = readChart(item);
  function apply(save) {
    stop();
    try {
      const lines = parseChart(input.value);
      status.textContent = "";
      if (save)
        try {
          localStorage.setItem("studio.chart." + item.key, input.value);
        } catch {
          status.textContent = "浏览器未允许保存，本次仍可练习。";
        }
      renderLevel(button, item, lines);
      if (details.previousElementSibling?.textContent.startsWith("这首歌暂无"))
        details.previousElementSibling.remove();
      details.open = false;
      details.id = "editor";
      document.querySelector("footer").closest("article").append(details);
      details.querySelector("summary").textContent = "编辑我的和弦谱";
      details.append(status);
      document.querySelector("footer").hidden = false;
      loadLesson({
        ...item,
        title: "我的谱 · " + levelFor(lines),
        lines,
        tip: "每个和弦四拍，按自己的演唱速度调节。",
      });
    } catch (err) {
      status.textContent = err.message;
    }
  }
  panel.querySelector("button").onclick = () => apply(true);
  if (input.value) apply(false);
}
