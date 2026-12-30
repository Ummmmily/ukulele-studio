const $ = (id) => document.getElementById(id),
  chords = { C: "0003", Am: "2000", F: "2010", G: "0232", Em: "0432" },
  fingers = { C: "0003", Am: "2000", F: "2010", G: "0132", Em: "0321" },
  names = ["空弦", "食指", "中指", "无名指", "小指"];
function board(f, d, wide = false, pluck = 0) {
  let s = "",
    w = wide ? 276 : 126,
    h = wide ? 142 : 156;
  for (let j = 0; j < 5; j++)
    ((s += wide
      ? '<path d="M' + (35 + j * 57) + ' 22v99"'
      : '<path d="M18 ' + (26 + j * 29) + 'h90"'),
      (s += ' stroke="#ac9e85" stroke-width="' + (j ? 1.5 : 5) + '"/>'));
  for (let a = 0; a < 4; a++) {
    let x = wide ? 35 : 18 + a * 30,
      y = wide ? 121 - a * 33 : 26,
      k = +f[a],
      cx = wide ? x + 57 * (k - 0.5) : x,
      cy = wide ? y : y + 29 * (k - 0.5);
    s +=
      '<path d="M' +
      x +
      " " +
      y +
      (wide ? "h228" : "v116") +
      '" stroke="' +
      (pluck === 4 - a ? "#ea754a" : "#6b7265") +
      '" stroke-width="2"/><text x="' +
      (wide ? 14 : x) +
      '" y="' +
      (wide ? y + 5 : 16) +
      '">' +
      (wide ? 4 - a : k ? "GCEA"[a] : "○") +
      "</text>";
    if (k)
      s +=
        '<circle cx="' +
        cx +
        '" cy="' +
        cy +
        '" r="12" fill="#da6039"/><text fill="white" x="' +
        cx +
        '" y="' +
        (cy + 5) +
        '">' +
        d[a] +
        "</text>";
  }
  return (
    '<svg viewBox="0 0 ' +
    w +
    " " +
    h +
    '" text-anchor="middle" fill="#21463e" font-size="15">' +
    s +
    "</svg>"
  );
}
