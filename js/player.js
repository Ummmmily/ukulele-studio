let timer, ctx;
function stop() {
  quiet();
  clearTimeout(timer);
  timer = null;
  play.textContent = $("backing")?.checked ? "▶ 试听伴奏" : "▶ 开始跟练";
}
function tick() {
  draw();
  if (lesson.lines && $("backing").checked)
    strum(steps[pos].chord, strokes[pattern][beat]);
  if (sound.checked && ctx) {
    let o = ctx.createOscillator(),
      g = ctx.createGain();
    o.frequency.value = beat ? 650 : 980;
    g.gain.value = 0.09;
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.06);
    o.connect(g).connect(ctx.destination);
    o.start();
    o.stop(ctx.currentTime + 0.07);
  }
  timer = setTimeout(() => {
    if (++beat === lesson.beats) {
      beat = 0;
      if (pos === steps.length - 1 && !loop.checked) return jump(0);
      pos = (pos + 1) % steps.length;
    }
    tick();
  }, 60000 / speed.value);
}
function toggle() {
  if (timer) return stop();
  voice.pause();
  if (window.AudioContext) {
    ctx ??= new AudioContext();
    ctx.resume();
  }
  play.textContent = "Ⅱ 暂停";
  tick();
}
