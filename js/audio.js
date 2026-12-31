// G4 C4 E4 A4, equal temperament. Reuse the same samples for WAV and live playback.
const rate = 24000,
  samples = new Map();
let ringing;
function sample(chord, direction, note = null) {
  const key = note
    ? "note:" + note.string + ":" + note.fret
    : chord + direction;
  if (samples.has(key)) return samples.get(key);
  const data = new Float32Array(rate * 1.6);
  Array.from(note ? "0000" : chords[chord]).forEach((f, i) => {
    if (note) {
      if (i !== 4 - note.string) return;
      f = note.fret;
    }
    const hz = 440 * 2 ** (([67, 60, 64, 69][i] + Number(f) - 69) / 12);
    const start = note
      ? 0
      : Math.round(rate * 0.018 * (direction === "↓" ? i : 3 - i));
    for (let j = start; j < data.length; j++) {
      const t = (j - start) / rate,
        p = t * 2 * Math.PI * hz;
      const body =
        Math.sin(p) +
        0.33 * Math.sin(2.002 * p) * Math.exp(-4 * t) +
        0.21 * Math.sin(3.005 * p) * Math.exp(-7 * t) +
        0.13 * Math.sin(4 * p) * Math.exp(-14 * t);
      data[j] +=
        (note?.string ? 0.36 : 0.145) *
        body *
        Math.min(1, t * 320) *
        Math.exp(-4.3 * t) *
        Math.min(1, (data.length - j) / 250);
    }
  });
  samples.set(key, data);
  return data;
}
function enableAudio() {
  if (!window.AudioContext) return;
  ctx ??= new AudioContext();
  ctx.resume();
}
function quiet() {
  for (const string of voices.keys()) dampString(string);
  if (!ringing) return;
  const { gain, source } = ringing;
  gain.gain.setTargetAtTime(0, ctx.currentTime, 0.008);
  source.stop(ctx.currentTime + 0.05);
  ringing = null;
}
function strum(chord, direction, note = null) {
  if (!ctx || direction === "—") return;
  quiet();
  const data = sample(chord, direction, note),
    source = ctx.createBufferSource(),
    gain = ctx.createGain();
  source.buffer = ctx.createBuffer(1, data.length, rate);
  source.buffer.copyToChannel(data, 0);
  source.connect(gain).connect(ctx.destination);
  source.start();
  ringing = { gain, source };
}
function exportSong(status) {
  const interval = (rate * 60) / Number(speed.value),
    length = Math.ceil(interval * steps.length * 4);
  if (length > rate * 900) {
    status.textContent = "超过 15 分钟，请分段导出。";
    return;
  }
  const data = new DataView(new ArrayBuffer(44 + length * 2));
  function word(at, s) {
    for (let i = 0; i < s.length; i++) data.setUint8(at + i, s.charCodeAt(i));
  }
  word(0, "RIFF");
  word(8, "WAVEfmt ");
  word(36, "data");
  for (const [offset, v] of [
    [4, 36 + length * 2],
    [16, 16],
    [24, rate],
    [28, rate * 2],
    [40, length * 2],
  ])
    data.setUint32(offset, v, true);
  for (const [offset, v] of [
    [20, 1],
    [22, 1],
    [32, 2],
    [34, 16],
  ])
    data.setUint16(offset, v, true);
  steps.forEach(({ chord }, i) =>
    strokes[pattern].forEach((dir, k) => {
      if (dir === "—") return;
      const clip = sample(chord, dir),
        start = Math.round((4 * i + k) * interval);
      const n = Math.min(
        clip.length,
        length - start,
        Math.floor(interval * (pattern === "slow" ? 2 : 1)),
      );
      for (let j = 0; j < n; j++)
        data.setInt16(
          44 + 2 * (start + j),
          Math.round(clip[j] * 31000 * Math.min(1, (n - j) / 300)),
          true,
        );
    }),
  );
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([data.buffer], { type: "audio/wav" }));
  a.download =
    (lesson.artist
      ? $("score").querySelector("h2").textContent
      : lesson.title) +
    "-" +
    speed.value +
    "bpm.wav";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
  status.textContent = "已生成一遍伴奏 · " + speed.value + " BPM";
}

// Let different strings ring together while damping a string before its next attack.
const voices = new Map();
function dampString(string) {
  const voice = voices.get(string);
  if (!voice) return;
  voice.gain.gain.setTargetAtTime(0, ctx.currentTime, 0.008);
  voice.source.stop(ctx.currentTime + 0.05);
  voices.delete(string);
}
function pluckTogether(step) {
  if (!ctx) return;
  step.notes.forEach((note, i) => {
    dampString(note.string);
    const data = sample(null, "↓", note);
    const source = ctx.createBufferSource(),
      gain = ctx.createGain();
    source.buffer = ctx.createBuffer(1, data.length, rate);
    source.buffer.copyToChannel(data, 0);
    gain.gain.value = i ? 0.43 : step.accent ? 1 : 0.65;
    source.connect(gain).connect(ctx.destination);
    source.onended = () => {
      if (voices.get(note.string)?.source === source)
        voices.delete(note.string);
    };
    voices.set(note.string, { source, gain });
    source.start(ctx.currentTime + (step.notes.length - i - 1) * 0.009);
  });
}
