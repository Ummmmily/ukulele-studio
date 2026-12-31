// Pachelbel, Canon, violin I entry. Mus. 16481-8, Berlin, 19th-century copy.
// Transposed from D to C, with one pulse per note.
catalog.fingerstyle.push({
  title: "卡农 · 开头旋律",
  level: 2,
  bpm: 58,
  beats: 1,
  solo: true,
  tip: "帕赫贝尔 · C 调单旋律。前两音在 1 弦 7 品、5 品，第三音回到 3 品。换把时注意看左侧品号。",
  picking: [
    [1, 7, 3],
    [1, 5, 1],
    [1, 3, 3],
    [1, 2, 2],
    [1, 0],
    [2, 3, 3],
    [1, 0],
    [1, 2, 2],
    [1, 3, 3],
    [1, 2, 2],
    [1, 0],
    [2, 3, 3],
    [2, 1, 1],
    [2, 0],
    [2, 1, 1],
    [3, 2, 2],
  ].map(([string, fret, finger = 0]) => ({ string, fret, finger })),
});
