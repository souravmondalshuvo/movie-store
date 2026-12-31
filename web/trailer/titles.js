// Each animation brings the letters of a text to their places, one after another.
const animations = {
  type: (timeline, chars, at) => timeline.from(chars, { alpha: 0, duration: 0.01, stagger: 0.04 }, at),

  rise: (timeline, chars, at) =>
    timeline.from(chars, { alpha: 0, y: '+=80', duration: 0.4, stagger: 0.02, ease: 'power3.out' }, at),

  bounce: (timeline, chars, at) =>
    timeline.from(chars, { alpha: 0, y: '-=200', duration: 0.6, stagger: 0.02, ease: 'bounce.out' }, at),

  flicker: (timeline, chars, at) =>
    timeline
      .set(chars, { alpha: 0 }, 0)
      .to(chars, { keyframes: { alpha: [0, 1, 0.1, 1, 0.3, 1] }, duration: 0.4, stagger: 0.03 }, at),

  blur: (timeline, chars, at) =>
    timeline
      .from(chars, { alpha: 0, duration: 0.6, stagger: 0.03 }, at)
      .from(scales(chars), { x: 1.8, y: 1.8, duration: 0.6, stagger: 0.03, ease: 'power2.out' }, at),

  slam: (timeline, chars, at) =>
    timeline
      .from(chars, { alpha: 0, duration: 0.15 }, at)
      .from(scales(chars), { x: 5, y: 5, duration: 0.25, ease: 'power4.in' }, at),

  track: (timeline, chars, at) =>
    timeline
      .from(chars, { alpha: 0, duration: 0.5 }, at)
      .from(scales(chars), { x: 0, duration: 0.7, stagger: { amount: 0.2, from: 'center' }, ease: 'power3.out' }, at),
};

const scales = (chars) => chars.map((char) => char.scale);

export function animateText(timeline, animation, label, at) {
  if (label.chars.length) animations[animation](timeline, label.chars, at);
}
