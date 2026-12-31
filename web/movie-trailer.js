// The player and its libraries are big, so they load after the page.
const player = import('./trailer/player.js');

// <movie-trailer> shows the freeze frame with the title and plays the trailer in its place.
class MovieTrailer extends HTMLElement {
  connectedCallback() {
    this.innerHTML = `
      <img alt="" loading="lazy" />
      <strong></strong>
      <button class="btn btn-light" type="button"><i class="bi bi-play-fill"></i> Play</button>`;
    this.querySelector('button').addEventListener('click', () => this.play());
  }

  disconnectedCallback() {
    this.stop?.();
  }

  show(trailer) {
    this.stop?.();
    this.trailer = trailer;
    const { clip, text, font } = trailer.shots.at(-1);
    const { brightness, contrast, saturation } = trailer.grade;

    const image = this.querySelector('img');
    image.src = `/clips/${clip}.jpg`;
    image.style.filter = `brightness(${brightness}) contrast(${contrast}) saturate(${saturation})`;

    const title = this.querySelector('strong');
    title.textContent = text;
    title.style.fontFamily = `"${font}"`;
  }

  async play() {
    this.classList.add('playing');
    const showFreezeFrame = () => this.classList.remove('playing');
    try {
      const { playTrailer } = await player;
      this.stop = await playTrailer(this, this.trailer, showFreezeFrame);
    } catch (error) {
      showFreezeFrame();
      throw error;
    }
  }
}

customElements.define('movie-trailer', MovieTrailer);
