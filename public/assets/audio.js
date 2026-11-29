/* All sound is synthesised in the browser. Nothing plays until the visitor asks. */
(function () {
  'use strict';

  let context = null;
  let staticGain = null;
  let carrierGain = null;
  let enabled = false;
  let strength = 0;

  function build() {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return false;
    context = new AudioContext();

    // Two seconds of white noise, looped, then narrowed to sound like a radio.
    const buffer = context.createBuffer(1, context.sampleRate * 2, context.sampleRate);
    const samples = buffer.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
    const noise = context.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;
    const filter = context.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1400;
    filter.Q.value = 0.6;
    staticGain = context.createGain();
    noise.connect(filter).connect(staticGain).connect(context.destination);
    noise.start();

    const carrier = context.createOscillator();
    carrier.frequency.value = 404;
    carrierGain = context.createGain();
    carrier.connect(carrierGain).connect(context.destination);
    carrier.start();
    return true;
  }

  function mix() {
    if (!context) return;
    const now = context.currentTime;
    staticGain.gain.setTargetAtTime(enabled ? 0.004 + 0.05 * (1 - strength) : 0, now, 0.08);
    carrierGain.gain.setTargetAtTime(enabled ? 0.025 * strength : 0, now, 0.08);
  }

  function hush() {
    if (window.speechSynthesis) window.speechSynthesis.cancel();
  }

  window.VayuAudio = {
    toggle() {
      if (!context && !build()) return false;
      enabled = !enabled;
      if (enabled) context.resume();
      else hush();
      mix();
      return enabled;
    },
    setSignal(value) {
      strength = value;
      mix();
    },
    /** A short tone for each decoded character. */
    blip(group) {
      if (!enabled) return;
      const tone = context.createOscillator();
      const gain = context.createGain();
      const now = context.currentTime;
      tone.frequency.value = 520 + Number(group) * 11;
      gain.gain.setValueAtTime(0.05, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
      tone.connect(gain).connect(context.destination);
      tone.start(now);
      tone.stop(now + 0.1);
    },
    /** The station reads the opening digits aloud, where the browser has a voice. */
    recite(groups) {
      if (!enabled || !window.speechSynthesis) return;
      hush();
      const words = groups.slice(0, 12).map((g) => g.split('').join(' ')).join('. ');
      const line = new SpeechSynthesisUtterance(words);
      line.lang = 'en-GB';
      line.rate = 0.8;
      line.pitch = 0.7;
      line.volume = 0.7;
      window.speechSynthesis.speak(line);
    },
    hush,
  };

  document.addEventListener('visibilitychange', () => {
    if (!context) return;
    if (document.hidden) {
      hush();
      context.suspend();
    } else if (enabled) {
      context.resume();
    }
  });
})();
