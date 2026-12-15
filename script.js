// ---------- Mobile menu ----------
const navToggle = document.querySelector('.nav-toggle');
const navLinks = document.getElementById('nav-links');

function setMenu(open) {
  navLinks.classList.toggle('is-open', open);
  navToggle.setAttribute('aria-expanded', String(open));
  navToggle.textContent = open ? 'Close' : 'Menu';
}

navToggle.addEventListener('click', () => {
  setMenu(navToggle.getAttribute('aria-expanded') !== 'true');
});

navLinks.addEventListener('click', (e) => {
  if (e.target.closest('a')) setMenu(false);
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') setMenu(false);
});

// ---------- Photo viewer ----------
const lightbox = document.getElementById('lightbox');
const lbImg = document.getElementById('lb-img');
const lbCaption = document.getElementById('lb-caption');
const shots = Array.from(document.querySelectorAll('.shot'));
let current = 0;

function showShot(index) {
  current = (index + shots.length) % shots.length;
  const shot = shots[current];
  lbImg.src = shot.dataset.full;
  lbImg.alt = shot.dataset.alt;
  lbCaption.textContent = shot.dataset.alt;
}

shots.forEach((shot, i) => {
  shot.addEventListener('click', () => {
    showShot(i);
    lightbox.showModal();
    document.body.style.overflow = 'hidden';
  });
});

lightbox.querySelector('.lb-close').addEventListener('click', () => lightbox.close());
lightbox.querySelector('.lb-prev').addEventListener('click', () => showShot(current - 1));
lightbox.querySelector('.lb-next').addEventListener('click', () => showShot(current + 1));

// Clicking the dark area around the photo closes the viewer
lightbox.addEventListener('click', (e) => {
  if (e.target === lightbox) lightbox.close();
});

lightbox.addEventListener('close', () => {
  document.body.style.overflow = '';
});

lightbox.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowLeft') showShot(current - 1);
  if (e.key === 'ArrowRight') showShot(current + 1);
});

// ---------- Gallery: no gaps in the last row ----------
const gallery = document.querySelector('.gallery');

function fillGalleryRow() {
  const tiles = Array.from(gallery.children);
  const cols = getComputedStyle(gallery).gridTemplateColumns.split(' ').length;
  tiles.forEach((t) => { t.style.gridColumn = ''; });
  const cells = tiles.reduce((n, t) => n + (t.classList.contains('shot-wide') ? 2 : 1), 0);
  const leftover = cells % cols;
  const last = tiles[tiles.length - 1];
  if (leftover !== 0 && !last.classList.contains('shot-wide')) {
    last.style.gridColumn = 'span ' + (cols - leftover + 1);
  }
}

fillGalleryRow();
window.addEventListener('resize', fillGalleryRow);

// ---------- Contact form ----------
const form = document.getElementById('contact-form');
const statusEl = document.getElementById('form-status');

form.addEventListener('submit', async (e) => {
  e.preventDefault();

  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  statusEl.className = 'form-status';
  statusEl.textContent = 'Sending...';

  try {
    const response = await fetch(form.action, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(Object.fromEntries(new FormData(form)))
    });
    const result = await response.json();

    if (result.success) {
      form.reset();
      statusEl.classList.add('is-success');
      statusEl.textContent = "Message sent. I'll reply by email.";
    } else {
      throw new Error(result.message || 'Request failed');
    }
  } catch (err) {
    statusEl.classList.add('is-error');
    statusEl.textContent = "Your message didn't send. Check your connection and try again, or email me directly.";
  } finally {
    button.disabled = false;
  }
});
