import { Application, Container, Graphics } from 'pixi.js';
import { OldFilmFilter } from 'pixi-filters';
import gsap from 'gsap';
import { Player, start as startSound } from 'tone';
import { renderMusic } from './music.js';
import { createScene, WIDTH, HEIGHT } from './scene.js';
import { animateText } from './titles.js';
import { transitions } from './transitions.js';

const TRANSITION_SECONDS = 0.3;
const BAR_HEIGHT = 70;

// The picture has to keep up with the sound, even when the browser drops frames.
gsap.ticker.lagSmoothing(0);

let app;
let stopCurrent = () => {};

// Plays a trailer inside the element and returns a function that stops it.
export async function playTrailer(element, trailer, onEnd) {
  // Safari allows sound only when it starts right after the click.
  startSound();
  stopCurrent();
  let stopped = false;
  const cleanUps = [onEnd];
  const stop = () => {
    if (stopped) return;
    stopped = true;
    cleanUps.forEach((cleanUp) => cleanUp());
  };
  stopCurrent = stop;

  const [music, scenes] = await Promise.all([
    renderMusic(trailer),
    Promise.all(trailer.shots.map((shot) => createScene(shot, trailer.grade))),
    startApp(),
  ]);
  if (stopped) return stop;

  const film = createFilm(scenes);
  const timeline = createTimeline(scenes, trailer.beatSeconds, stop);
  const sound = new Player(music).toDestination();

  app.stage.addChild(film);
  element.append(app.canvas);
  sound.start();
  timeline.play();

  cleanUps.push(
    () => timeline.kill(),
    () => sound.dispose(),
    () => film.destroy({ children: true, texture: true, textureSource: true }),
    () => app.canvas.remove(),
  );
  return stop;
}

async function startApp() {
  if (app) return;
  app = new Application();
  await app.init({ width: WIDTH, height: HEIGHT, background: 'black', preference: 'webgl' });
}

// All scenes under cinema bars and a dark, slightly grainy edge.
function createFilm(scenes) {
  const bars = new Graphics()
    .rect(0, 0, WIDTH, BAR_HEIGHT)
    .rect(0, HEIGHT - BAR_HEIGHT, WIDTH, BAR_HEIGHT)
    .fill('black');
  const film = new Container({ children: [...scenes.map((scene) => scene.view), bars] });
  film.filters = [new OldFilmFilter({ sepia: 0, noise: 0.08, scratch: 0, vignetting: 0.25, vignettingBlur: 0.4 })];
  return film;
}

function createTimeline(scenes, beatSeconds, onEnd) {
  const timeline = gsap.timeline({ paused: true });
  let from = new Container();
  let at = 0;

  for (const scene of scenes) {
    const { beats, speed, zoom, transition, animation } = scene.shot;
    const seconds = beats * beatSeconds;

    timeline.call(() => playVideo(scene.video, speed), null, at);
    timeline.set(scene.view, { visible: true }, at);
    timeline.set(from, { visible: false }, at + TRANSITION_SECONDS);
    transitions[transition](timeline, from, scene.view, at, TRANSITION_SECONDS);
    timeline.fromTo(scene.camera.scale, { x: zoom[0], y: zoom[0] }, { x: zoom[1], y: zoom[1], duration: seconds + TRANSITION_SECONDS, ease: 'none' }, at);
    animateText(timeline, animation, scene.text, at + TRANSITION_SECONDS / 2);

    from = scene.view;
    at += seconds;
  }
  timeline.to(from, { alpha: 0, duration: TRANSITION_SECONDS }, at - TRANSITION_SECONDS);
  return timeline.call(onEnd, null, at);
}

function playVideo(video, speed) {
  video.currentTime = 0;
  video.playbackRate = speed;
  video.play();
}
