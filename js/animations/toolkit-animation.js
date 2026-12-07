
(() => {
  'use strict';

  const rows = [...document.querySelectorAll('.toolkit-card-row')];
  const panelEl = document.querySelector('.toolkit-panel');
  const readingCards = document.getElementById('toolkitReadingCards');
  const readingCanvases = readingCards
    ? [...readingCards.querySelectorAll('canvas')]
    : [];
  const categoryEl = document.getElementById('toolkitCategory');
  const nameEl = document.getElementById('toolkitName');
  const verbEl = document.getElementById('toolkitVerb');
  const descriptionEl = document.getElementById('toolkitDescription');
  const drawButton = document.getElementById('toolkitDraw');

  if (
    rows.length !== 3 ||
    readingCanvases.length !== 3 ||
    !categoryEl ||
    !nameEl ||
    !verbEl ||
    !descriptionEl ||
    !drawButton
  ) {
    console.error('Toolkit: Required HTML elements are missing.');
    return;
  }

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const groups = [
    {
      name: 'AI & Machine Learning',
      color: '#d4a0c0',
      tools: ['Python', 'PyTorch', 'Computer Vision', 'Deep Learning', 'Open3D', 'Audio ML']
    },
    {
      name: 'Development',
      color: '#e8cd7c',
      tools: ['HTML', 'CSS', 'JavaScript', 'React', 'Vite', 'Tailwind CSS', 'NestJS', 'Prisma']
    },
    {
      name: 'Hardware & Tools',
      color: '#b7a6ee',
      tools: ['Raspberry Pi', 'ESP32', 'Git', 'GitHub', 'VS Code', 'Linux', 'Figma']
    }
  ];

  const verbs = {
    Python: 'glues everything together',
    PyTorch: 'trains the model',
    'Computer Vision': 'sees the world',
    'Deep Learning': 'finds the patterns',
    Open3D: 'maps it in 3-D',
    'Audio ML': 'listens closely',
    HTML: 'gives it structure',
    CSS: 'gives it style',
    JavaScript: 'makes it move',
    React: 'builds the interface',
    Vite: 'ships it fast',
    'Tailwind CSS': 'styles it quickly',
    NestJS: 'powers the backend',
    Prisma: 'talks to the data',
    'Raspberry Pi': 'is the tiny brain',
    ESP32: 'senses and transmits',
    Git: 'remembers every step',
    GitHub: 'shares it with the world',
    'VS Code': 'is where it gets written',
    Linux: 'runs underneath',
    Figma: 'designs it first'
  };

  const projectUse = {
    'DIY 3D LiDAR Scanner': ['Raspberry Pi', 'ESP32', 'Open3D', 'PyTorch'],
    'Speech Emotion Recognition': ['PyTorch', 'Python', 'Audio ML', 'Deep Learning'],
    'Desk Helper': ['React'],
    'Masked Flipper': ['Raspberry Pi', 'Python', 'Linux'],
    AeroCadastra: ['ESP32', 'Computer Vision']
  };

  const usedIn = {};

  Object.entries(projectUse).forEach(([project, tools]) => {
    tools.forEach(tool => (usedIn[tool] ||= []).push(project));
  });

  const palette = {
    gold: '#e8cd7c',
    ink: '#f6e9f0',
    dark: '#150e1b',
    frame: '#33243d',
    lilac: '#b7a6ee',
    white: '#fff4d6'
  };

  const allCards = [];
  let selectedIndex = -1;

  const hash = value => {
    let h = 2166136261;

    for (let i = 0; i < value.length; i++) {
      h ^= value.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }

    return h;
  };

  const randomFrom = seed => () => {
    let t = seed += 0x6D2B79F5;
    t = Math.imul(t ^ t >>> 15, 1 | t);
    t ^= t + Math.imul(t ^ t >>> 7, 61 | t);

    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };

  function roundedRect(ctx, x, y, width, height, radius) {
    ctx.beginPath();
    ctx.roundRect(x, y, width, height, radius);
  }

  function drawFace(ctx, card) {
    const color = groups[card.group].color;
    const rand = randomFrom(hash(card.name));
    const cx = 100;
    const cy = 119;

    ctx.clearRect(0, 0, 200, 280);

    const bg = ctx.createLinearGradient(0, 0, 0, 280);
    bg.addColorStop(0, '#38263f');
    bg.addColorStop(1, palette.dark);

    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 200, 280);

    const glow = ctx.createRadialGradient(cx, cy, 4, cx, cy, 100);
    glow.addColorStop(0, `${color}66`);
    glow.addColorStop(1, `${color}00`);

    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, 200, 280);

    ctx.strokeStyle = palette.gold;
    ctx.lineWidth = 2;
    roundedRect(ctx, 6, 6, 188, 268, 14);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(246,233,240,.28)';
    ctx.lineWidth = 1;
    roundedRect(ctx, 14, 14, 172, 252, 10);
    ctx.stroke();

    ctx.fillStyle = palette.gold;
    ctx.font = 'italic 17px Georgia,serif';
    ctx.textAlign = 'center';
    ctx.fillText(String(card.index + 1).padStart(2, '0'), cx, 40);

    if (card.group === 0) {
      const inner = 5 + Math.floor(rand() * 3);
      const outer = 9 + Math.floor(rand() * 4);

      [25, 54].forEach(radius => {
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.strokeStyle = `${color}88`;
        ctx.lineWidth = 1;
        ctx.stroke();
      });

      const innerPoints = Array.from({ length: inner }, (_, i) => [
        cx + Math.cos(i / inner * Math.PI * 2) * 25,
        cy + Math.sin(i / inner * Math.PI * 2) * 25
      ]);

      const outerPoints = Array.from({ length: outer }, (_, i) => [
        cx + Math.cos(i / outer * Math.PI * 2) * 54,
        cy + Math.sin(i / outer * Math.PI * 2) * 54
      ]);

      ctx.strokeStyle = `${color}99`;

      outerPoints.forEach(point => {
        for (let j = 0; j < 2; j++) {
          const target = innerPoints[Math.floor(rand() * inner)];

          ctx.beginPath();
          ctx.moveTo(...point);
          ctx.lineTo(...target);
          ctx.stroke();
        }
      });

      [...innerPoints, ...outerPoints].forEach((point, i) => {
        ctx.beginPath();
        ctx.arc(...point, i < inner ? 3 : 4, 0, Math.PI * 2);
        ctx.fillStyle = i < inner ? palette.gold : color;
        ctx.fill();
      });

      ctx.fillStyle = palette.white;
      ctx.font = '23px sans-serif';
      ctx.fillText('✦', cx, cy + 8);

    } else if (card.group === 1) {
      const count = 5;

      for (let i = 0; i < count; i++) {
        const size = 86 - i * 12;

        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(i * (.12 + rand() * .13));

        ctx.strokeStyle = i % 2 ? color : palette.gold;
        ctx.lineWidth = 1.7;

        roundedRect(ctx, -size / 2, -size / 2, size, size, 5 + i);
        ctx.stroke();

        ctx.restore();
      }

      ctx.fillStyle = palette.white;
      ctx.beginPath();
      ctx.arc(cx, cy, 5, 0, Math.PI * 2);
      ctx.fill();

    } else {
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.7;
      roundedRect(ctx, cx - 15, cy - 15, 30, 30, 4);
      ctx.stroke();

      for (let side of [-1, 1]) {
        for (let i = 0; i < 4; i++) {
          const y = cy - 13 + i * 8.5;
          const x1 = cx + side * 15;
          const x2 = x1 + side * (12 + rand() * 22);
          const y2 = y + (rand() - .5) * 34;

          ctx.strokeStyle = i % 2 ? color : palette.gold;

          ctx.beginPath();
          ctx.moveTo(x1, y);
          ctx.lineTo(x2, y);
          ctx.lineTo(x2, y2);
          ctx.lineTo(x2 + side * 12, y2);
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(x2 + side * 12, y2, 3, 0, Math.PI * 2);
          ctx.fillStyle = i % 2 ? color : palette.gold;
          ctx.fill();
        }
      }

      ctx.fillStyle = palette.white;
      ctx.beginPath();
      ctx.arc(cx, cy, 4, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = 'rgba(0,0,0,.38)';
    roundedRect(ctx, 19, 220, 162, 38, 5);
    ctx.fill();

    ctx.strokeStyle = `${palette.gold}aa`;
    roundedRect(ctx, 19, 220, 162, 38, 5);
    ctx.stroke();

    let size = 17;
    ctx.font = `${size}px Georgia,serif`;

    while (ctx.measureText(card.name.toUpperCase()).width > 150 && size > 9) {
      size--;
      ctx.font = `${size}px Georgia,serif`;
    }

    ctx.fillStyle = palette.ink;
    ctx.textBaseline = 'middle';
    ctx.fillText(card.name.toUpperCase(), 100, 239);
    ctx.textBaseline = 'alphabetic';
  }

  function drawBack(ctx) {
    ctx.clearRect(0, 0, 200, 280);

    const bg = ctx.createLinearGradient(0, 0, 0, 280);
    bg.addColorStop(0, '#38263f');
    bg.addColorStop(1, palette.dark);

    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 200, 280);

    ctx.strokeStyle = palette.gold;
    ctx.lineWidth = 2;
    roundedRect(ctx, 6, 6, 188, 268, 14);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(246,233,240,.28)';
    ctx.lineWidth = 1;
    roundedRect(ctx, 14, 14, 172, 252, 10);
    ctx.stroke();

    const rand = randomFrom(77);

    for (let i = 0; i < 55; i++) {
      ctx.beginPath();
      ctx.arc(
        22 + rand() * 156,
        22 + rand() * 236,
        .8 + rand() * 1.5,
        0,
        Math.PI * 2
      );

      ctx.fillStyle = `rgba(232,205,124,${.25 + rand() * .55})`;
      ctx.fill();
    }

    ctx.fillStyle = palette.gold;
    ctx.font = '64px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('✦', 100, 158);
  }

  
function drawGrain(ctx, width, height, seed) {
  const rand = randomFrom(seed);

  ctx.save();

  for (let i = 0; i < 1800; i++) {
    const x = rand() * width;
    const y = rand() * height;
    const alpha = .08 + rand() * .3;

    ctx.fillStyle = rand() > .5
      ? `rgba(255,225,170,${alpha})`
      : `rgba(225,170,220,${alpha})`;

    ctx.fillRect(x, y, 1 + rand() * 2, 1 + rand() * 2);
  }

  ctx.restore();
}

function drawReadingBack(canvas, index) {
  const ctx = canvas.getContext('2d');
  canvas.width = 200;
  canvas.height = 280;

  drawBack(ctx);
  drawGrain(ctx, 200, 280, 100 + index);

  const gradient = ctx.createLinearGradient(0, 0, 200, 280);
  gradient.addColorStop(0, 'rgba(210,165,210,.12)');
  gradient.addColorStop(.5, 'rgba(235,210,160,.22)');
  gradient.addColorStop(1, 'rgba(160,125,180,.18)');

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 200, 280);
}

  let descriptionToken = 0;
  const revealTokens = new WeakMap();

  const highlightTerms = [
    ...groups.flatMap(group => group.tools),
    ...Object.keys(projectUse)
  ].sort((a, b) => b.length - a.length);

  const highlightPattern = new RegExp(
    `\\b(${highlightTerms.map(term => term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})\\b`,
    'gi'
  );

  function appendHighlightedText(element, text) {
    element.replaceChildren();

    const matches = [];
    let match;

    highlightPattern.lastIndex = 0;
    while ((match = highlightPattern.exec(text)) !== null) {
      matches.push({
        start: match.index,
        end: match.index + match[0].length
      });
    }

    const tokens = text.match(/\S+\s*/g) || [];
    let offset = 0;

    tokens.forEach(token => {
      const tokenStart = offset;
      const tokenEnd = offset + token.length;
      const isHighlighted = matches.some(
        range => tokenStart < range.end && tokenEnd > range.start
      );

      if (isHighlighted) {
        const span = document.createElement('span');
        span.className = 'toolkit-highlight';
        span.style.color = '#e8cd7c';
        span.textContent = token;
        element.appendChild(span);
      } else {
        element.appendChild(document.createTextNode(token));
      }

      offset = tokenEnd;
    });
  }

  function typeDescription(text) {
    const token = ++descriptionToken;
    const tokens = text.trim().match(/\S+\s*/g) || [];
    let index = 0;

    const fullText = text.trim();
    const matches = [];
    let match;

    highlightPattern.lastIndex = 0;
    while ((match = highlightPattern.exec(fullText)) !== null) {
      matches.push({
        start: match.index,
        end: match.index + match[0].length
      });
    }

    descriptionEl.replaceChildren();

    if (reducedMotion) {
      appendHighlightedText(descriptionEl, fullText);
      return;
    }

    function showNextWord() {
      if (token !== descriptionToken || index >= tokens.length) return;

      const current = tokens[index];
      const start = tokens.slice(0, index).join('').length;
      const end = start + current.length;
      const highlighted = matches.some(
        range => start < range.end && end > range.start
      );

      if (highlighted) {
        const span = document.createElement('span');
        span.className = 'toolkit-highlight';
        span.style.color = '#e8cd7c';
        span.textContent = current;
        descriptionEl.appendChild(span);
      } else {
        descriptionEl.appendChild(document.createTextNode(current));
      }

      index++;
      if (index < tokens.length) setTimeout(showNextWord, 85);
    }

    showNextWord();
  }

  function revealPixelatedCard(canvas, card, delay = 0) {
    const token = (revealTokens.get(canvas) || 0) + 1;
    revealTokens.set(canvas, token);

    const source = document.createElement('canvas');
    source.width = 200;
    source.height = 280;

    const sourceCtx = source.getContext('2d');
    drawFace(sourceCtx, card);

    const ctx = canvas.getContext('2d');
    canvas.width = 200;
    canvas.height = 280;

    if (reducedMotion) {
      drawFace(ctx, card);
      return;
    }

    // Same noise texture palette as the Experience animation
    const noise = document.createElement('canvas');
    noise.width = noise.height = 256;

    const noiseCtx = noise.getContext('2d');
    const noiseImage = noiseCtx.createImageData(256, 256);

    const noisePalette = [
      [212, 160, 192],
      [232, 205, 124],
      [183, 166, 238],
      [60, 40, 70],
      [245, 230, 240]
    ];

    for (let i = 0; i < 65536; i++) {
      const color = noisePalette[
        Math.floor(Math.random() * noisePalette.length)
      ];

      noiseImage.data[i * 4] = color[0];
      noiseImage.data[i * 4 + 1] = color[1];
      noiseImage.data[i * 4 + 2] = color[2];
      noiseImage.data[i * 4 + 3] =
        Math.random() < 0.6 ? 255 : 90;
    }

    noiseCtx.putImageData(noiseImage, 0, 0);

    const small = document.createElement('canvas');
    const smallCtx = small.getContext('2d');

    let progress = 0;
    let startTime = null;

    const duration = 1250;

    function paint(p) {
      const W = 200;
      const H = 280;
      const remaining = 1 - p;

      ctx.clearRect(0, 0, W, H);

      if (p >= 0.995) {
        ctx.imageSmoothingEnabled = true;
        ctx.drawImage(source, 0, 0, W, H);
        return;
      }

      // Exact coarse-block resolution formula from Experience
      const factor = 1 + Math.round(
        remaining * remaining * 46
      );

      const sw = Math.max(2, Math.ceil(W / factor));
      const sh = Math.max(2, Math.ceil(H / factor));

      small.width = sw;
      small.height = sh;

      smallCtx.imageSmoothingEnabled = true;
      smallCtx.imageSmoothingQuality = 'high';
      smallCtx.drawImage(source, 0, 0, sw, sh);

      // Nearest-neighbour enlargement creates the pixel effect
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(
        small,
        0, 0, sw, sh,
        0, 0, W, H
      );

      // Same coloured grain overlay as Experience
      const noiseAlpha = Math.pow(remaining, 1.3) * 0.92;

      if (noiseAlpha > 0.02) {
        const pattern = ctx.createPattern(noise, 'repeat');

        ctx.save();
        ctx.globalAlpha = noiseAlpha;
        ctx.translate(
          -Math.random() * 256,
          -Math.random() * 256
        );
        ctx.scale(0.6, 0.6);
        ctx.fillStyle = pattern;
        ctx.fillRect(0, 0, (W + 256) / 0.6, (H + 256) / 0.6);
        ctx.restore();
      }
    }

    function animate(timestamp) {
      if (revealTokens.get(canvas) !== token) return;

      if (startTime === null) startTime = timestamp;

      const elapsed = timestamp - startTime;
      progress = Math.min(1, elapsed / duration);

      paint(progress);

      if (progress < 1) {
        requestAnimationFrame(animate);
      } else {
        drawFace(ctx, card);
      }
    }

    setTimeout(() => {
      if (revealTokens.get(canvas) !== token) return;
      requestAnimationFrame(animate);
    }, delay);
  }


  function setReadingSpread(cards, reveal = false) {
    if (!readingCanvases.length) return;

    readingCards.classList.toggle('is-single', !reveal);

    readingCanvases.forEach((canvas, index) => {
      canvas.width = 200;
      canvas.height = 280;

      const card = cards[index];

      if (card && (reveal || index === 0)) {
        revealPixelatedCard(canvas, card, index * 180);

        canvas.classList.add('is-revealed');
        canvas.classList.remove('is-hidden-card', 'is-glitching');
      } else {
        drawReadingBack(canvas, index);
        canvas.classList.add('is-hidden-card');
        canvas.classList.remove('is-revealed', 'is-glitching');
      }
    });
  }


function resetReadingSpread() {
  if (!readingCards) return;

  readingCards.classList.remove('is-revealing');
  panelEl?.classList.add('is-empty');
  descriptionEl.hidden = true;
  setReadingSpread([], false);
}


  function selectCard(index) {
    selectedIndex = index;
    panelEl?.classList.remove('is-empty');
    descriptionEl.hidden = false;

    allCards.forEach((card, i) => {
      card.button.classList.toggle('is-selected', i === index);
      card.button.classList.remove('is-drawn');
    });

    const card = allCards[index];

    setReadingSpread([card], false);

    categoryEl.textContent = groups[card.group].name;
    nameEl.textContent = card.name;
    appendHighlightedText(verbEl, `${card.name} ${verbs[card.name]}.`);

    const projects = usedIn[card.name];

        typeDescription(
      projects
        ? `Used in ${projects.join(' · ')}.`
        : 'Explored through coursework, experiments and hands-on practice.'
    );
  }

  groups.forEach((group, groupIndex) => {
    group.tools.forEach((name, toolIndex) => {
      const button = document.createElement('button');

      button.type = 'button';
      button.className = 'toolkit-card';
      button.setAttribute('aria-label', `${name}, ${group.name}`);
      button.setAttribute('aria-pressed', 'false');

      const canvas = document.createElement('canvas');
      canvas.width = 200;
      canvas.height = 280;

      button.appendChild(canvas);

      const card = {
        name,
        group: groupIndex,
        index: allCards.length,
        button,
        canvas
      };

      drawFace(canvas.getContext('2d'), card);

      button.addEventListener('click', () => {
        selectCard(card.index);

        allCards.forEach((item, i) => {
          item.button.setAttribute('aria-pressed', String(i === card.index));
        });
      });

      button.addEventListener('pointermove', event => {
        if (reducedMotion || event.pointerType === 'touch') return;

        const rect = button.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width;
        const y = (event.clientY - rect.top) / rect.height;

        button.style.setProperty('--mx', `${x * 100}%`);
        button.style.setProperty('--my', `${y * 100}%`);
        button.style.setProperty('--ry', `${(x - .5) * 14}deg`);
        button.style.setProperty('--rx', `${(.5 - y) * 10}deg`);
      });

      button.addEventListener('pointerleave', () => {
        button.style.setProperty('--rx', '0deg');
        button.style.setProperty('--ry', '0deg');
      });

      rows[groupIndex].appendChild(button);
      allCards.push(card);
    });
  });

  
drawButton.addEventListener('click', () => {
  panelEl?.classList.remove('is-empty');
  descriptionEl.hidden = false;

  // Bias readings toward combinations represented in real projects.
  // Projects spanning multiple toolkit categories are more likely to be chosen.
  const projectOptions = Object.entries(projectUse).map(([project, tools]) => ({
    project,
    tools,
    categoryCount: new Set(
      tools
        .map(tool => allCards.find(card => card.name === tool)?.group)
        .filter(groupIndex => groupIndex !== undefined)
    ).size
  }));

  const weightedChoice = (items, getWeight) => {
    const weights = items.map(item => Math.max(0, getWeight(item)));
    const totalWeight = weights.reduce((sum, weight) => sum + weight, 0);
    let roll = Math.random() * totalWeight;

    for (let index = 0; index < items.length; index++) {
      roll -= weights[index];
      if (roll < 0) return items[index];
    }

    return items[items.length - 1];
  };

  const targetProject = weightedChoice(
    projectOptions,
    project => project.categoryCount >= 2 ? 4 : 1
  );

  const picks = groups.map((group, groupIndex) => {
    const candidates = allCards.filter(card => card.group === groupIndex);

    // A card used in the target project gets 8x the chance of an unrelated
    // card in the same category. Categories not used by that project stay random.
    return weightedChoice(
      candidates,
      card => targetProject.tools.includes(card.name) ? 12 : 1
    );
  });

  allCards.forEach(card => {
    card.button.classList.remove('is-selected', 'is-drawn');
    card.button.setAttribute('aria-pressed', 'false');
  });

  picks.forEach(card => card.button.classList.add('is-drawn'));

  selectedIndex = -1;

  if (readingCards) {
    readingCards.classList.remove('is-revealing');

    void readingCards.offsetWidth;

    readingCards.classList.add('is-revealing');
  }

  // A reading reveals all three selected cards; false left cards two and three
  // showing their noisy backs, which looked like a rendering glitch.
  setReadingSpread(picks, true);

  categoryEl.textContent = 'A reading';
  nameEl.textContent = 'Three cards, one idea.';

  appendHighlightedText(
    verbEl,
    picks.map(card => `${card.name} ${verbs[card.name]}`).join(' · ') + '.'
  );

  const sharedProject = Object.keys(projectUse).find(project =>
    picks.filter(card => projectUse[project].includes(card.name)).length >= 2
  );

    typeDescription(
    sharedProject
      ? `A combination that comes together in ${sharedProject}.`
      : 'A combination I have not built yet — perhaps the next experiment.'
  );
});

  resetReadingSpread();

  if (!reducedMotion) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;

        entry.target.classList.add('toolkit-in-view');
        observer.unobserve(entry.target);
      });
    }, { threshold: .2 });

    document.querySelectorAll('.toolkit-section .reveal').forEach(element => {
      observer.observe(element);
    });
  }
})();