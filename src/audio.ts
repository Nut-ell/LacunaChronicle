let bgm: HTMLAudioElement | null = null;
let currentSrc = "";

export const playBgm = (src: string, volume = 0.6) => {
  if (src === currentSrc) return;
  if (bgm) { bgm.pause(); bgm = null; }
  currentSrc = src;
  const audio = new Audio(src);
  audio.loop = true;
  audio.volume = volume;
  bgm = audio;
  audio.play().catch(() => {});
};

export const stopBgm = () => {
  if (bgm) { bgm.pause(); bgm = null; currentSrc = ""; }
};

export const playSting = (src: string, volume = 0.7) => {
  const audio = new Audio(src);
  audio.volume = volume;
  audio.play().catch(() => {});
};
