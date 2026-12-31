import { ColorMatrixFilter, Container, SplitText, Sprite, Texture, VideoSource } from 'pixi.js';

export const WIDTH = 1280;
export const HEIGHT = 720;

const TEXT_WIDTH = WIDTH * 0.84;
const TEXT_HEIGHT = HEIGHT * 0.6;

// One shot of the trailer: a graded video clip with a text above it.
export async function createScene(shot, grade) {
  const [texture] = await Promise.all([loadVideo(shot.clip), document.fonts.load(`40px "${shot.font}"`, shot.text)]);

  const footage = new Sprite({ texture, anchor: 0.5, tint: grade.tint, filters: [createGrade(grade)] });
  footage.scale = Math.max(WIDTH / texture.width, HEIGHT / texture.height);
  const camera = new Container({ children: [footage] });
  const text = createText(shot);

  const view = new Container({ children: [camera, text], x: WIDTH / 2, y: HEIGHT / 2, visible: false });
  return { shot, view, camera, text, video: texture.source.resource };
}

async function loadVideo(clip) {
  const video = Object.assign(document.createElement('video'), { muted: true, playsInline: true, preload: 'auto' });
  await new Promise((resolve, reject) => {
    video.oncanplaythrough = resolve;
    video.onerror = () => reject(new Error(`Clip ${clip} did not load.`));
    video.src = `/clips/${clip}.mp4`;
  });
  return new Texture({ source: new VideoSource({ resource: video, autoPlay: false }) });
}

function createGrade({ brightness, contrast, saturation }) {
  const filter = new ColorMatrixFilter();
  filter.brightness(brightness, false);
  filter.contrast(contrast - 1, true);
  filter.saturate(saturation - 1, true);
  return filter;
}

// Every letter is an object of its own, so the animations can move them one by one.
function createText({ text, font, textSize, textY }) {
  const label = new SplitText({
    text,
    charAnchor: 0.5,
    style: {
      fontFamily: font,
      fontSize: textSize,
      letterSpacing: textSize * 0.03,
      fill: 'white',
      align: 'center',
      padding: 20,
      wordWrap: true,
      wordWrapWidth: TEXT_WIDTH,
      dropShadow: { color: 'black', blur: 16, distance: 0, alpha: 0.9 },
    },
  });
  label.scale = Math.min(1, TEXT_WIDTH / label.width, TEXT_HEIGHT / label.height);
  label.position.set(-label.width / 2, textY - label.height / 2);
  return label;
}
