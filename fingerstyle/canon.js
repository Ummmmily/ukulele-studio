// Pachelbel Canon, Berlin Mus. 16481-8. C major arrangement for high-G ukulele.
// Each two-digit token is string/fret. Stacked notes sound together, melody first.
{
  const bars = [
    ["C", "17+30 20 40 13"],
    ["G", "15+40 32 40 12"],
    ["Am", "13+30 20 42 10"],
    ["Em", "12+20 40 20 40"],
    ["F", "10+21 30 21 42"],
    ["C", "40+30 20 30 20"],
    ["F", "10+21 30 42 21"],
    ["G", "12+32 40 23 15"],
    ["C", "13+30 20 40 17"],
    ["G", "15+40 12 13 15"],
    ["Am", "17+30 20 13 10"],
    ["Em", "12+20 40 12 13"],
    ["F", "10+21 13 15 10"],
    ["C", "40+30 20 13 17"],
    ["F", "18+30 17 15 13"],
    ["G", "12+32 40 10 12"],
    ["C", "13+20+30 - - -"],
  ];
  const picking = bars.flatMap(([harmony, pattern]) =>
    pattern.split(" ").map((token, index) => {
      const notes =
        token === "-"
          ? []
          : token.split("+").map((pair) => {
              const [string, fret] = Array.from(pair, Number);
              const finger =
                token === "12+32"
                  ? string === 1
                    ? 2
                    : 1
                  : fret > 4
                    ? fret - 4
                    : fret;
              return { string, fret, finger };
            });
      return {
        harmony,
        notes,
        accent: index === 0 || (harmony === "G" && index === 3),
      };
    }),
  );
  catalog.fingerstyle.push({
    title: "卡农 · 流动的和声",
    level: 3,
    bpm: 116,
    beats: 1,
    solo: true,
    layered: true,
    tip: "帕赫贝尔 · C 调指弹改编。第 1–8 小节突出旋律，第 9 小节起是变奏。先听一遍，再降到 65 BPM 练双音。",
    picking,
  });
}
