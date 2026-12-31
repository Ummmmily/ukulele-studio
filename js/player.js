let timer,
  ctx,
  demonstrating = false;
function playStep(step) {
  if (step.notes) return pluckTogether(step);
  if (step.string) strum(null, "↓", step);
  else strum(step.chord, "↓");
}
function preview(step) {
  stop();
  enableAudio();
  playStep(step);
}
let demoEnd = 0,
  demoStart = 0;
function demoOnce(start = 0, end = steps.length) {
  if (demonstrating) return stop();
  stop();
  enableAudio();
  demoStart = pos = start;
  beat = 0;
  demoEnd = end;
  demonstrating = true;
  $("demo").textContent = "■ 停止试听";
  tick();
}
function stop() {
  if(rhythmOnly){
    rhythmOnly=false;beat=rhythmOrigin;
    if($("hearRhythm"))$("hearRhythm").textContent="▷ 节奏型试听";
  }
  demonstrating = false;
  $("demo").textContent = "▷ 试听一遍";
  quiet();
  clearTimeout(timer);
  timer = null;
  play.textContent = $("backing")?.checked ? "▶ 按谱试听" : "▶ 开始跟练";
}
function tick() {
  draw();
  if (lesson.lines && (rhythmOnly || $("backing").checked))
    strum(steps[pos].chord, strokeAt(beat));
  if (demonstrating) playStep(steps[pos]);
  if (!rhythmOnly && !demonstrating && sound.checked && ctx) {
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
    if (rhythmOnly) {
      if (++beat >= strokes[pattern].length) {stop();highlightSong();return;}
      tick();return;
    }
    if (++beat >= (lesson.lines ? durations[pos] : lesson.beats)) {
      if (demonstrating && pos + 1 >= demoEnd) return jump(demoStart);
      beat = 0;
      if (pos === steps.length - 1 && (demonstrating || !loop.checked))
        return jump(0);
      pos = (pos + 1) % steps.length;
    }
    tick();
  }, 60000 / speed.value * (lesson.lines && !rhythmOnly ? beatLength(pos,beat) : 1));
}
function toggle() {
  if (demonstrating || rhythmOnly) stop();
  else if (timer) return stop();
  voice.pause();
  if (window.AudioContext) {
    ctx ??= new AudioContext();
    ctx.resume();
  }
  play.textContent = "Ⅱ 暂停";
  tick();
}
