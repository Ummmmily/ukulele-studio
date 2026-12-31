const $ = (id) => document.getElementById(id),
  chords = {
    C: "0003",
    Am: "2000",
    Dm: "2210",
    G7: "0212",
    D: "2220",
    A: "2100",
    E7: "1202",
    F: "2010",
    G: "0232",
    Em: "0432",
  },
  fingers = {
    C: "0003",
    Am: "2000",
    Dm: "2310",
    G7: "0213",
    D: "1230",
    A: "2100",
    E7: "1203",
    F: "2010",
    G: "0132",
    Em: "0321",
  },
  names = ["空弦", "食指", "中指", "无名指", "小指"];
const shortNames = ["", "食", "中", "无", "小"];
function board(frets, hand, climb = false, pluck = 0, offset = 0) {
  const label = (x, y, text, size = 14, color = "currentColor") =>
    `<text x="${x}" y="${y}" font-size="${size}" fill="${color}">${text}</text>`;
  let svg = label(108, 14, "↑ 琴头", 12) + label(108, 262, "琴身 ↓", 12);
  for (let i = 0; i <= 4; i++) {
    const y = 65 + i * 40;
    svg += `<path d="M48 ${y}h120" stroke="#848b94" stroke-width="${i || offset ? 1 : 5}"/>`;
    if (i) svg += label(19, y - 15, i + offset + "品", 13);
  }
  for (let i = 0; i < 4; i++) {
    const x = 48 + i * 40,
      fret = Number(frets[i]),
      selected = Array.isArray(pluck) ? pluck.includes(4 - i) : pluck === 4 - i;
    svg += label(
      x,
      36,
      4 - i + "弦",
      14,
      selected ? "var(--accent)" : "currentColor",
    );
    svg += label(x, 56, "GCEA"[i], 14);
    svg += `<path d="M${x} 65v160" stroke="${selected ? "var(--accent)" : "#333941"}" stroke-width="${selected ? 3 : 1.6}"/>`;
    if (!fret && (!pluck || selected)) svg += label(x, 94, "○", 17);
    for (let k = climb ? 1 : fret; k > 0 && k <= fret; k++) {
      const held = k < fret,
        y = 45 + (k - offset) * 40;
      svg += `<circle class="${held ? "held" : "pressed"}" cx="${x}" cy="${y}" r="15" stroke="var(--accent)" stroke-width="1.8" fill="${held ? "var(--paper)" : "var(--accent)"}"/>`;
      svg += label(
        x,
        y + 5,
        shortNames[climb ? k : hand[i]],
        16,
        held ? "var(--accent)" : "white",
      );
    }
    if (selected) svg += label(x, 242, "▲", 13, "var(--accent)");
  }
  return (
    '<svg viewBox="0 0 204 270" text-anchor="middle" aria-label="琴头朝上，左起四弦到一弦">' +
    svg +
    "</svg>"
  );
}
function climbingCue(step, previous) {
  const { string, fret } = step;
  const count = previous?.string === string ? previous.fret : 0;
  const action =
    count === fret
      ? "手指保持不动，再拨一次"
      : count > fret
        ? "抬起" + names[count] + "，" + names[fret] + "继续按住"
        : names[fret] + "按第" + fret + "品";
  return (
    action + (fret > 1 ? "<br>保留" + names.slice(1, fret).join("、") : "")
  );
}
function matchingChords({ string, fret }) {
  return Object.keys(chords).filter(
    (c) => Number(chords[c][4 - string]) === fret,
  );
}
function connection(step) {
  const { string, fret } = step;
  const matches = matchingChords(step);
  if (!matches.length) return "这一拍练手指独立性。只拨标有 ▲ 的弦。";
  if (string === 1 && fret === 3)
    return "试试 C 和弦　暂停后松开食指和中指，保留无名指，向下扫响四根弦。";
  if (string === 4 && fret === 2)
    return "试试 Am 和弦　松开食指，只保留中指，向下扫响四根弦。这个位置也用于 F。";
  return (
    "相同位置也用于 " +
    matches.join("、") +
    " 和弦。完整指法见下方对照图，所用手指可能不同。"
  );
}
