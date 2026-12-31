// <movie-reviews> shows the likes and the reviews of a movie.
class MovieReviews extends HTMLElement {
  show({ likes, reviews }) {
    this.replaceChildren(
      createElement('p', 'fw-semibold mb-2', `♥ ${count(likes, 'like')} · ${count(reviews.length, 'review')}`),
      ...reviews.map(createReview),
    );
  }
}

const count = (number, word) => `${number} ${word}${number === 1 ? '' : 's'}`;

function createReview({ author, text }) {
  const review = createElement('blockquote', 'review', text);
  review.append(createElement('footer', 'text-body-secondary', author));
  return review;
}

function createElement(tag, className, text) {
  return Object.assign(document.createElement(tag), { className, textContent: text });
}

customElements.define('movie-reviews', MovieReviews);
