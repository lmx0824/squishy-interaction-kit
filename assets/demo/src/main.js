import { mountDemo } from './play.js';

const canvas = document.querySelector('canvas');
const reset = document.querySelector('#reset');
const status = document.querySelector('#status');

try {
  mountDemo(canvas, reset);
} catch (error) {
  status.hidden = false;
  reset.disabled = true;
  console.error(error);
}
