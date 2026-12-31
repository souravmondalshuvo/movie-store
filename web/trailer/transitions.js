import { Graphics } from 'pixi.js';
import { RGBSplitFilter, ZoomBlurFilter } from 'pixi-filters';
import { WIDTH, HEIGHT } from './scene.js';

// Each transition leads from one scene to the next on the timeline.
export const transitions = {
  cut() {},

  fade: (timeline, from, to, at, duration) => timeline.from(to, { alpha: 0, duration }, at),

  dip(timeline, from, to, at, duration) {
    timeline.to(from, { alpha: 0, duration: duration / 2 }, at);
    timeline.from(to, { alpha: 0, duration: duration / 2 }, at + duration / 2);
  },

  slide(timeline, from, to, at, duration) {
    timeline.to(from, { x: `-=${WIDTH}`, duration, ease: 'power2.inOut' }, at);
    timeline.from(to, { x: `+=${WIDTH}`, duration, ease: 'power2.inOut' }, at);
  },

  flash(timeline, from, to, at, duration) {
    const light = new Graphics().rect(-WIDTH / 2, -HEIGHT / 2, WIDTH, HEIGHT).fill('white');
    to.addChild(light);
    timeline.to(light, { alpha: 0, duration: duration * 1.5 }, at);
  },

  zoom(timeline, from, to, at, duration) {
    const blur = new ZoomBlurFilter({ strength: 0.4, center: [WIDTH / 2, HEIGHT / 2] });
    to.filters = [blur];
    timeline.from(to.scale, { x: 1.6, y: 1.6, duration, ease: 'power3.out' }, at);
    timeline.to(blur, { strength: 0, duration, onComplete: () => (blur.enabled = false) }, at);
  },

  glitch(timeline, from, to, at, duration) {
    const split = new RGBSplitFilter();
    to.filters = [split];
    timeline.to(split, { duration, keyframes: { redX: [40, -30, 20, 0], blueX: [-40, 25, -15, 0] } }, at);
    timeline.to(to, { duration, keyframes: { x: [0.55, 0.46, 0.52, 0.5].map((part) => part * WIDTH) } }, at);
    timeline.set(split, { enabled: false }, at + duration);
  },
};
