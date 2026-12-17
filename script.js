const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#site-nav');

if (menuButton && navigation) {
  menuButton.addEventListener('click', () => {
    const isOpen = navigation.classList.toggle('is-open');
    menuButton.setAttribute('aria-expanded', String(isOpen));
    menuButton.querySelector('span').textContent = isOpen ? '－' : '＋';
  });

  navigation.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      navigation.classList.remove('is-open');
      menuButton.setAttribute('aria-expanded', 'false');
      menuButton.querySelector('span').textContent = '＋';
    });
  });
}

document.querySelector('#year').textContent = new Date().getFullYear();


// Schwebenden Nach-oben-Button erst nach etwas Scrollen einblenden.
const backTop = document.querySelector('#back-top');
if (backTop) {
  const updateBackTop = () => {
    backTop.classList.toggle('is-visible', window.scrollY > 320);
  };
  window.addEventListener('scroll', updateBackTop, { passive: true });
  updateBackTop();
}


// Hell-/Dunkelmodus: Auswahl speichern und beim nächsten Besuch wiederherstellen.
const themeToggle = document.querySelector('#theme-toggle');
const themeIcon = themeToggle?.querySelector('.theme-icon');
const themeLabel = themeToggle?.querySelector('.theme-label');
const themeMeta = document.querySelector('meta[name="theme-color"]');

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  const dark = theme === 'dark';
  if (themeIcon) themeIcon.textContent = dark ? '☀' : '☾';
  if (themeLabel) themeLabel.textContent = dark ? 'Light mode' : 'Dark mode';
  if (themeToggle) {
    const label = dark ? 'Hellmodus aktivieren' : 'Dunkelmodus aktivieren';
    themeToggle.setAttribute('aria-label', label);
    themeToggle.title = label;
  }
  if (themeMeta) themeMeta.setAttribute('content', dark ? '#171916' : '#171916');
}

let savedTheme = null;
try { savedTheme = localStorage.getItem('mkreichelt-theme'); } catch (_) {}
applyTheme(savedTheme === 'dark' ? 'dark' : 'light');

if (themeToggle) {
  themeToggle.addEventListener('click', () => {
    const nextTheme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    applyTheme(nextTheme);
    try { localStorage.setItem('mkreichelt-theme', nextTheme); } catch (_) {}
  });
}


// Saisonaler Schneefall: wenige, unterschiedlich große Flocken mit leichtem Seitendrift.
if (document.documentElement.classList.contains('holiday-theme')) {
  const snowCanvas = document.createElement('canvas');
  const snowContext = snowCanvas.getContext('2d');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  snowCanvas.className = 'holiday-snow-canvas';
  snowCanvas.setAttribute('aria-hidden', 'true');
  document.body.appendChild(snowCanvas);

  let snowWidth = 0;
  let snowHeight = 0;
  let flakes = [];
  let animationFrame = 0;

  function resizeSnow() {
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    snowWidth = window.innerWidth;
    snowHeight = window.innerHeight;
    snowCanvas.width = Math.round(snowWidth * pixelRatio);
    snowCanvas.height = Math.round(snowHeight * pixelRatio);
    snowContext.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

    const flakeCount = Math.min(110, Math.max(28, Math.round((snowWidth * snowHeight) / 14000)));
    flakes = Array.from({ length: flakeCount }, () => ({
      x: Math.random() * snowWidth,
      y: Math.random() * snowHeight,
      radius: 0.8 + Math.random() * 2.5,
      speed: 0.35 + Math.random() * 0.9,
      drift: -0.22 + Math.random() * 0.44,
      phase: Math.random() * Math.PI * 2,
      opacity: 0.18 + Math.random() * 0.32
    }));
  }

  function drawSnow(time = 0) {
    snowContext.clearRect(0, 0, snowWidth, snowHeight);
    const dark = document.documentElement.dataset.theme === 'dark';

    flakes.forEach((flake) => {
      snowContext.beginPath();
      snowContext.fillStyle = dark
        ? `rgba(245, 248, 255, ${flake.opacity})`
        : `rgba(104, 126, 111, ${flake.opacity})`;
      snowContext.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
      snowContext.fill();

      if (!reducedMotion.matches) {
        flake.y += flake.speed;
        flake.x += flake.drift + Math.sin(time / 900 + flake.phase) * 0.32;
        if (flake.y > snowHeight + flake.radius) {
          flake.y = -flake.radius;
          flake.x = Math.random() * snowWidth;
        }
        if (flake.x < -flake.radius) flake.x = snowWidth + flake.radius;
        if (flake.x > snowWidth + flake.radius) flake.x = -flake.radius;
      }
    });

    if (!reducedMotion.matches) animationFrame = window.requestAnimationFrame(drawSnow);
  }

  function updateSnowMotion() {
    window.cancelAnimationFrame(animationFrame);
    drawSnow();
  }

  resizeSnow();
  drawSnow();
  window.addEventListener('resize', () => {
    resizeSnow();
    if (reducedMotion.matches) drawSnow();
  }, { passive: true });
  reducedMotion.addEventListener?.('change', updateSnowMotion);
}
