
/* =========================================================
   HERO GLOBE — INTERACTIVE NEURAL NETWORK ANIMATION
   ========================================================= */

(() => {
  "use strict";

  const hero = document.getElementById("heroGlobe");
  const canvas = document.getElementById("heroGlobeCanvas");

  if (!hero || !canvas) return;

  const ctx = canvas.getContext("2d", { alpha: true });
  if (!ctx) return;

  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  const finePointer = window.matchMedia("(pointer: fine)").matches;

  const pointCount = window.innerWidth < 700 ? 150 : 260;
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));

  const points = [];
  const edges = [];
  const adjacency = Array.from({ length: pointCount }, () => []);

  let width = 0;
  let height = 0;
  let centerX = 0;
  let centerY = 0;
  let radius = 0;
  let pixelRatio = 1;

  let pointerX = -10000;
  let pointerY = -10000;
  let normalizedX = 0;
  let normalizedY = 0;

  let rotationX = -0.16;
  let rotationY = 0;
  let elapsedRotation = 0;

  let lastFrame = 0;
  let animationFrame = 0;
  let isVisible = true;
  let isDestroyed = false;
  let nextAutoPulse = 0;

  const pulses = [];
  const projected = new Array(pointCount);

  const orbitPaths = [
    { radius: 1.42, tilt: 0.55, rotation: 0.35, speed: 0.16 },
    { radius: 1.68, tilt: -0.75, rotation: -0.5, speed: -0.12 },
    { radius: 1.25, tilt: 1.15, rotation: 0.9, speed: 0.2 }
  ];

  const orbitLabels = [
    { orbit: 0, angle: 0.1, text: "AI student", type: "identity" },
    { orbit: 1, angle: 2.55, text: "Frontend developer", type: "identity" },
    { orbit: 2, angle: 1.1, text: "Robotics enthusiast", type: "identity" },
    { orbit: 0, angle: 3.55, text: "LiDAR scanner", type: "project" },
    { orbit: 1, angle: 5.35, text: "Desk Helper", type: "project" },
    { orbit: 2, angle: 4.4, text: "AeroCadastra", type: "project" },
    { orbit: 1, angle: 0.3, glyph: "✦", type: "orb" },
    { orbit: 0, angle: 5.2, glyph: "♡", type: "orb" }
  ];

  const pink = [201, 141, 165];
  const gold = [200, 168, 107];

  // Generate evenly distributed points on a sphere.
  for (let index = 0; index < pointCount; index += 1) {
    const y = 1 - (2 * (index + 0.5)) / pointCount;
    const horizontal = Math.sqrt(1 - y * y);
    const angle = goldenAngle * index;

    points.push({
      x: Math.cos(angle) * horizontal,
      y,
      z: Math.sin(angle) * horizontal
    });
  }

  // Connect each point to its three nearest neighbours.
  for (let index = 0; index < pointCount; index += 1) {
    const distances = [];

    for (let other = 0; other < pointCount; other += 1) {
      if (index === other) continue;

      const dx = points[index].x - points[other].x;
      const dy = points[index].y - points[other].y;
      const dz = points[index].z - points[other].z;

      distances.push([
        dx * dx + dy * dy + dz * dz,
        other
      ]);
    }

    distances.sort((a, b) => a[0] - b[0]);

    for (let neighbour = 0; neighbour < 3; neighbour += 1) {
      const target = distances[neighbour][1];

      if (!adjacency[index].includes(target)) {
        adjacency[index].push(target);
        adjacency[target].push(index);
        edges.push([index, target]);
      }
    }
  }

  // =======================================================
  // CANVAS RESIZING
  // =======================================================

  function resize() {
    const bounds = hero.getBoundingClientRect();

    width = Math.max(1, bounds.width);
    height = Math.max(1, bounds.height);
    pixelRatio = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);

    ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

    const mobile = width < 700;

    centerX = width * (mobile ? 0.5 : 0.64);
    centerY = height * (mobile ? 0.52 : 0.53);

    radius = mobile
      ? Math.min(width * 0.37, height * 0.39)
      : Math.min(width * 0.34, height * 0.46);

    drawFrame(performance.now(), true);
  }

  // =======================================================
  // 3D ROTATION AND PROJECTION
  // =======================================================

  function rotatePoint(x, y, z) {
    const cosY = Math.cos(rotationY);
    const sinY = Math.sin(rotationY);

    const rotatedX = x * cosY + z * sinY;
    const rotatedZ = -x * sinY + z * cosY;

    const cosX = Math.cos(rotationX);
    const sinX = Math.sin(rotationX);

    return [
      rotatedX,
      y * cosX - rotatedZ * sinX,
      y * sinX + rotatedZ * cosX
    ];
  }

  function project(vector) {
    const scale = 5.8 / (5.8 - vector[2]);

    return {
      x: centerX + vector[0] * radius * scale,
      y: centerY + vector[1] * radius * scale,
      scale,
      z: vector[2]
    };
  }

  // =======================================================
  // COLOUR UTILITIES
  // =======================================================

  function interpolateColor(amount) {
    const t = Math.max(0, Math.min(1, amount));

    const values = pink.map((value, index) =>
      Math.round(value + (gold[index] - value) * t)
    );

    return `rgb(${values[0]}, ${values[1]}, ${values[2]})`;
  }

  function rgba(color, alpha) {
    return `rgba(${color[0]}, ${color[1]}, ${color[2]}, ${alpha})`;
  }

  function getThemeColors() {
    const dark = document.body.dataset.theme === "dark";

    return dark
      ? {
          pink: [222, 165, 201],
          gold: [231, 199, 130],
          text: "#f7edf3",
          card: "rgba(43, 32, 47, .94)",
          orb: "rgba(43, 32, 47, .94)"
        }
      : {
          pink: [201, 141, 165],
          gold: [200, 168, 107],
          text: "#594451",
          card: "rgba(255, 249, 250, .97)",
          orb: "rgba(255, 249, 250, .98)"
        };
  }

  // =======================================================
  // ORBIT CALCULATIONS
  // =======================================================

  function pointOnOrbit(orbit, angle) {
    const x = orbit.radius * Math.cos(angle);
    const z = orbit.radius * Math.sin(angle);

    const cosTilt = Math.cos(orbit.tilt);
    const sinTilt = Math.sin(orbit.tilt);

    const y1 = -z * sinTilt;
    const z1 = z * cosTilt;

    const cosRotation = Math.cos(orbit.rotation);
    const sinRotation = Math.sin(orbit.rotation);

    return rotatePoint(
      x * cosRotation - y1 * sinRotation,
      x * sinRotation + y1 * cosRotation,
      z1
    );
  }

  // =======================================================
  // SIGNAL PULSE
  // =======================================================

  function launchPulse(origin) {
    const distances = new Int16Array(pointCount).fill(-1);
    const queue = [origin];

    distances[origin] = 0;

    for (
      let headIndex = 0;
      headIndex < queue.length;
      headIndex += 1
    ) {
      const current = queue[headIndex];

      adjacency[current].forEach(neighbour => {
        if (distances[neighbour] !== -1) return;

        distances[neighbour] = distances[current] + 1;
        queue.push(neighbour);
      });
    }

    pulses.push({
      started: performance.now(),
      distances
    });

    if (pulses.length > 3) {
      pulses.shift();
    }
  }

  // =======================================================
  // FLOATING ORBIT LABELS
  // =======================================================

  function drawOrbitLabels(now, theme) {
    orbitLabels.forEach(label => {
      const orbit = orbitPaths[label.orbit];

      const position = project(
        pointOnOrbit(orbit, label.angle)
      );

      const depthOpacity = Math.max(
        0.42,
        Math.min(1, 0.48 + 0.5 * ((position.z + 2) / 4))
      );

      const scale = Math.max(
        0.65,
        Math.min(1.15, position.scale * position.scale * 0.84)
      );

      ctx.save();
      ctx.translate(position.x, position.y);
      ctx.scale(scale, scale);
      ctx.globalAlpha = depthOpacity;

      if (label.type === "orb") {
        ctx.shadowColor = rgba(theme.pink, 0.55);
        ctx.shadowBlur = 14;
        ctx.fillStyle = theme.orb;

        ctx.beginPath();
        ctx.arc(0, 0, 16, 0, Math.PI * 2);
        ctx.fill();

        ctx.shadowBlur = 0;

        ctx.fillStyle = label.glyph === "♡"
          ? rgba(theme.pink, 1)
          : rgba(theme.gold, 1);

        ctx.font = "19px system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(label.glyph, 0, 1);

      } else {
        const isIdentity = label.type === "identity";
        const fontSize = isIdentity ? 12 : 10;
        const boxHeight = isIdentity ? 31 : 26;

        ctx.font =
          `500 ${fontSize}px "DM Sans", system-ui, sans-serif`;

        const textWidth = ctx.measureText(label.text).width;
        const boxWidth = textWidth + (isIdentity ? 26 : 30);

        ctx.fillStyle = theme.card;
        ctx.strokeStyle = rgba(
          theme.gold,
          isIdentity ? 0.72 : 0.5
        );

        ctx.lineWidth = 1;

        ctx.beginPath();

        ctx.roundRect(
          -boxWidth / 2,
          -boxHeight / 2,
          boxWidth,
          boxHeight,
          isIdentity ? 9 : boxHeight / 2
        );

        ctx.fill();
        ctx.stroke();

        if (!isIdentity) {
          ctx.fillStyle = rgba(theme.gold, 1);

          ctx.beginPath();
          ctx.arc(-boxWidth / 2 + 11, 0, 2, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.fillStyle = theme.text;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";

        ctx.fillText(
          label.text,
          isIdentity ? 0 : 5,
          1
        );
      }

      ctx.restore();
    });
  }

  // =======================================================
  // MAIN RENDERING FUNCTION
  // =======================================================

  function drawFrame(now, staticFrame = false) {
    if (isDestroyed || !width || !height) return;

    const theme = getThemeColors();

    ctx.clearRect(0, 0, width, height);

    if (!staticFrame && !reducedMotion) {
      const elapsed = Math.min(
        0.05,
        (now - lastFrame) / 1000
      );

      elapsedRotation += elapsed * 0.22;

      rotationX += (
        (-0.16 - normalizedY * 0.22) - rotationX
      ) * 0.055;

      rotationY = elapsedRotation + normalizedX * 0.42;

      if (now > nextAutoPulse) {
        launchPulse(
          Math.floor(Math.random() * pointCount)
        );

        nextAutoPulse = now + 4700;
      }
    }

    // Soft halo behind the neural sphere.
    const halo = ctx.createRadialGradient(
      centerX,
      centerY,
      radius * 0.15,
      centerX,
      centerY,
      radius * 2
    );

    halo.addColorStop(0, rgba(theme.pink, 0.19));
    halo.addColorStop(0.58, rgba(theme.pink, 0.055));
    halo.addColorStop(1, "rgba(0, 0, 0, 0)");

    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, width, height);

    // Project sphere nodes and apply pointer response.
    for (let index = 0; index < pointCount; index += 1) {
      const point = points[index];

      const position = project(
        rotatePoint(point.x, point.y, point.z)
      );

      const dx = position.x - pointerX;
      const dy = position.y - pointerY;
      const distance = Math.sqrt(dx * dx + dy * dy);

      const influence = finePointer
        ? Math.max(0, 1 - distance / (radius * 0.42))
        : 0;

      if (influence > 0) {
        position.x +=
          (dx / (distance || 1)) * influence * 13;

        position.y +=
          (dy / (distance || 1)) * influence * 13;
      }

      position.influence = influence;
      position.pulse = 0;

      projected[index] = position;
    }

    // Propagate pulses through the network.
    for (
      let pulseIndex = pulses.length - 1;
      pulseIndex >= 0;
      pulseIndex -= 1
    ) {
      const pulse = pulses[pulseIndex];

      if (now - pulse.started > 3000) {
        pulses.splice(pulseIndex, 1);
        continue;
      }

      const front =
        ((now - pulse.started) / 1000) * 8.5;

      for (let index = 0; index < pointCount; index += 1) {
        const distance = pulse.distances[index];

        const strength = Math.max(
          0,
          1 - Math.abs(distance - front) / 2.2
        );

        projected[index].pulse = Math.max(
          projected[index].pulse,
          strength
        );
      }
    }

    // Draw rotating orbital paths.
    ctx.lineWidth = 1;

    orbitPaths.forEach(orbit => {
      let previous = null;

      for (let step = 0; step <= 100; step += 1) {
        const current = project(
          pointOnOrbit(
            orbit,
            (step / 100) * Math.PI * 2
          )
        );

        if (previous) {
          const depth = (current.z + 2) / 4;

          ctx.strokeStyle = rgba(
            theme.gold,
            0.08 + 0.2 * depth
          );

          ctx.beginPath();
          ctx.moveTo(previous.x, previous.y);
          ctx.lineTo(current.x, current.y);
          ctx.stroke();
        }

        previous = current;
      }
    });

    // Draw connecting neural filaments.
    ctx.globalCompositeOperation = "lighter";

    edges.forEach(([start, end]) => {
      const first = projected[start];
      const second = projected[end];

      const depth = (
        (first.z + second.z) / 2 + 1
      ) / 2;

      const hover = Math.max(
        first.influence,
        second.influence
      );

      const pulse = Math.max(
        first.pulse,
        second.pulse
      );

      const intensity = Math.min(
        1,
        hover * 1.2 + pulse
      );

      const alpha =
        0.045 +
        depth * 0.13 +
        hover * 0.32 +
        pulse * 0.62;

      ctx.strokeStyle = intensity > 0.04
        ? interpolateColor(intensity)
        : rgba(theme.pink, alpha);

      ctx.globalAlpha = Math.min(
        0.9,
        alpha + intensity * 0.15
      );

      ctx.lineWidth = 0.55 + pulse * 1.1;

      ctx.beginPath();
      ctx.moveTo(first.x, first.y);
      ctx.lineTo(second.x, second.y);
      ctx.stroke();
    });

    // Draw sphere nodes.
    for (let index = 0; index < pointCount; index += 1) {
      const point = projected[index];
      const depth = (point.z + 1) / 2;

      const intensity = Math.min(
        1,
        point.influence * 1.2 + point.pulse
      );

      const dotRadius =
        (
          0.8 +
          1.5 * depth +
          point.influence * 1.8 +
          point.pulse * 2.5
        ) * point.scale;

      ctx.fillStyle = interpolateColor(intensity);

      ctx.globalAlpha = Math.min(
        1,
        0.32 + 0.58 * depth + intensity * 0.3
      );

      ctx.beginPath();
      ctx.arc(
        point.x,
        point.y,
        dotRadius,
        0,
        Math.PI * 2
      );

      ctx.fill();

      if (intensity > 0.34) {
        ctx.globalAlpha = 0.15 * intensity;

        ctx.beginPath();
        ctx.arc(
          point.x,
          point.y,
          dotRadius * 3,
          0,
          Math.PI * 2
        );

        ctx.fill();
      }
    }

    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";

    drawOrbitLabels(now, theme);
  }

  // =======================================================
  // ANIMATION LOOP
  // =======================================================

  function animate(now) {
    if (isDestroyed) return;

    if (!isVisible) {
      lastFrame = now;
      animationFrame = requestAnimationFrame(animate);
      return;
    }

    drawFrame(now);
    lastFrame = now;

    if (!reducedMotion) {
      animationFrame = requestAnimationFrame(animate);
    }
  }

  // =======================================================
  // POINTER INTERACTIONS
  // =======================================================

  function handlePointerMove(event) {
    const bounds = hero.getBoundingClientRect();

    pointerX = event.clientX - bounds.left;
    pointerY = event.clientY - bounds.top;

    normalizedX = (pointerX / width - 0.5) * 2;
    normalizedY = (pointerY / height - 0.5) * 2;
  }

  function handlePointerLeave() {
    pointerX = -10000;
    pointerY = -10000;

    normalizedX = 0;
    normalizedY = 0;
  }

  function handlePointerDown(event) {
    if (event.target.closest("a, button")) return;

    if (event.pointerType === "touch") {
      const bounds = hero.getBoundingClientRect();

      pointerX = event.clientX - bounds.left;
      pointerY = event.clientY - bounds.top;
    }

    const x = pointerX;
    const y = pointerY;

    let nearestPoint = 0;
    let nearestDistance = Infinity;

    for (let index = 0; index < pointCount; index += 1) {
      const point = projected[index];

      if (!point || point.z < -0.1) continue;

      const dx = point.x - x;
      const dy = point.y - y;
      const distance = dx * dx + dy * dy;

      if (distance < nearestDistance) {
        nearestDistance = distance;
        nearestPoint = index;
      }
    }

    launchPulse(nearestPoint);
  }

  hero.addEventListener(
    "pointermove",
    handlePointerMove,
    { passive: true }
  );

  hero.addEventListener(
    "pointerleave",
    handlePointerLeave
  );

  hero.addEventListener(
    "pointerdown",
    handlePointerDown
  );

  // =======================================================
  // OBSERVERS AND INITIALIZATION
  // =======================================================

  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(hero);

  const visibilityObserver = new IntersectionObserver(entries => {
    isVisible = entries[0].isIntersecting;

    if (
      isVisible &&
      !reducedMotion &&
      !animationFrame
    ) {
      lastFrame = performance.now();
      animationFrame = requestAnimationFrame(animate);
    }
  });

  visibilityObserver.observe(hero);

  resize();

  if (reducedMotion) {
    drawFrame(performance.now(), true);
  } else {
    lastFrame = performance.now();
    animationFrame = requestAnimationFrame(animate);
  }

  // Repaint when the portfolio switches between themes.
  const themeObserver = new MutationObserver(() => {
    drawFrame(performance.now(), true);
  });

  themeObserver.observe(document.body, {
    attributes: true,
    attributeFilter: ["data-theme"]
  });

  // =======================================================
  // CLEANUP
  // =======================================================

  window.addEventListener("beforeunload", () => {
    isDestroyed = true;

    cancelAnimationFrame(animationFrame);

    resizeObserver.disconnect();
    visibilityObserver.disconnect();
    themeObserver.disconnect();

    hero.removeEventListener("pointermove", handlePointerMove);
    hero.removeEventListener("pointerleave", handlePointerLeave);
    hero.removeEventListener("pointerdown", handlePointerDown);
  }, { once: true });

})();
