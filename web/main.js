import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.min.css';
import './fonts.css';
import './style.css';
import './movie-trailer.js';
import './movie-reviews.js';
import Alpine from 'alpinejs';
import intersect from '@alpinejs/intersect';
import { store } from './store.js';

Alpine.plugin(intersect);
Alpine.data('store', store);
Alpine.start();
