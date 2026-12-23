const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const levels = [
  { number: 1, name: 'Level 1: Sandstone Court', hasDesertWind: false, gateReq1: 60, gateReq2: 75, gateReq3: 0, gateReq4: 0, gateCount: 2, beamGravity: 0.35, windSpeedMultiplier: 1 },
  { number: 2, name: 'Level 2: Sunlit Aqueduct', hasDesertWind: true, gateReq1: 70, gateReq2: 85, gateReq3: 0, gateReq4: 0, gateCount: 2, beamGravity: 0.35, windSpeedMultiplier: 1 },
  { number: 3, name: 'Level 3: Windward Obelisk', hasDesertWind: true, gateReq1: 75, gateReq2: 90, gateReq3: 0, gateReq4: 0, gateCount: 2, beamGravity: 0.55, windSpeedMultiplier: 1 },
  { number: 4, name: 'Level 4: Sunken Cistern', hasDesertWind: true, gateReq1: 80, gateReq2: 90, gateReq3: 85, gateReq4: 0, gateCount: 3, beamGravity: 0.65, windSpeedMultiplier: 1.6 },
  { number: 5, name: 'Level 5: Grand Clepsydra', hasDesertWind: true, gateReq1: 85, gateReq2: 95, gateReq3: 90, gateReq4: 95, gateCount: 4, beamGravity: 0.75, windSpeedMultiplier: 2.0 }
];

let currentLevelIndex = 0;
let currentLevel = levels[currentLevelIndex];
let unlockedLevel = 1;
let levelComplete = false;
let gameComplete = false;

const destination = {
  x: 710,
  y: 460,
  width: 44,
  height: 64
};

const desertWinds = [
  { x: 100, y: 240, width: 140, height: 60, speedX: 2.2, force: 1.4 },
  { x: 450, y: 460, width: 160, height: 70, speedX: -2.6, force: -1.6 }
];

const player = {
  x: 120,
  y: 412,
  width: 32,
  height: 48,
  speed: 4,
  color: '#3b82f6'
};

const keys = {};

const valves = [
  { x: 220, y: 495, radius: 18, isOpen: false },
  { x: 420, y: 520, radius: 18, isOpen: false },
  { x: 620, y: 485, radius: 18, isOpen: false }
];

const vessels = [
  { x: 195, y: 330, width: 50, height: 90, capacity: 100, waterLevel: 25, fillRate: 0.35, drainRate: 0.08, valveIndex: 0 },
  { x: 395, y: 330, width: 50, height: 90, capacity: 100, waterLevel: 50, fillRate: 0.35, drainRate: 0.08, valveIndex: 1 },
  { x: 595, y: 330, width: 50, height: 90, capacity: 100, waterLevel: 15, fillRate: 0.35, drainRate: 0.08, valveIndex: 2 }
];

const waterDrops = [];
let dripTimer = 0;

const gates = [
  { x: 310, y: 440, width: 18, height: 160, isOpen: false, vesselIndex: 0, requiredWaterLevel: 60 },
  { x: 520, y: 440, width: 18, height: 160, isOpen: false, vesselIndex: 1, requiredWaterLevel: 75 },
  { x: 660, y: 440, width: 18, height: 160, isOpen: false, vesselIndex: 2, requiredWaterLevel: 85 },
  { x: 690, y: 440, width: 18, height: 160, isOpen: false, vesselIndex: 0, requiredWaterLevel: 95 }
];

const walls = [
  { x: 0, y: 440, width: 20, height: 160 },
  { x: 780, y: 440, width: 20, height: 160 }
];

const crystal = {
  x: 160,
  y: 470,
  size: 14,
  isCarried: false,
  isBroken: false
};

const beam = {
  x: 400,
  y: 270,
  width: 220,
  height: 10,
  angle: 0,
  maxAngle: 0.35,
  tiltSpeed: 0.02,
  crystalOffset: 0,
  crystalVelocity: 0
};

window.addEventListener('keydown', (e) => {
  const key = e.key.toLowerCase();
  keys[key] = true;

  if (levelComplete && (key === 'enter' || key === ' ') && currentLevelIndex + 1 < levels.length) {
    loadLevel(currentLevelIndex + 1);
  }
});

window.addEventListener('keyup', (e) => {
  keys[e.key.toLowerCase()] = false;
});

const restartButton = {
  x: 330,
  y: 340,
  width: 140,
  height: 44
};

canvas.addEventListener('click', (e) => {
  const rect = canvas.getBoundingClientRect();
  const mouseX = e.clientX - rect.left;
  const mouseY = e.clientY - rect.top;

  if (gameComplete || crystal.isBroken) {
    const clickedRestart =
      mouseX >= restartButton.x &&
      mouseX <= restartButton.x + restartButton.width &&
      mouseY >= restartButton.y &&
      mouseY <= restartButton.y + restartButton.height;

    if (clickedRestart) {
      restartGame();
    }
    return;
  }

  valves.forEach((valve) => {
    const dx = mouseX - valve.x;
    const dy = mouseY - valve.y;
    if (Math.hypot(dx, dy) <= valve.radius) {
      valve.isOpen = !valve.isOpen;
    }
  });
});

function drawBackground() {
  // Desert sky gradient
  const skyGrad = ctx.createLinearGradient(0, 0, 0, 440);
  skyGrad.addColorStop(0, '#1e1b2e');
  skyGrad.addColorStop(0.6, '#4a3548');
  skyGrad.addColorStop(1, '#c97b4b');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, canvas.width, 440);

  // Distant sandstone monuments (stepped temple & obelisk)
  ctx.fillStyle = '#8c5a3c';
  // Stepped monument on the left
  ctx.fillRect(90, 340, 180, 100);
  ctx.fillRect(115, 300, 130, 40);
  ctx.fillRect(140, 265, 80, 35);

  // Distant obelisk on the right
  ctx.beginPath();
  ctx.moveTo(640, 440);
  ctx.lineTo(652, 240);
  ctx.lineTo(665, 215);
  ctx.lineTo(678, 240);
  ctx.lineTo(690, 440);
  ctx.closePath();
  ctx.fill();

  // Ancient pillars
  const pillarPositions = [45, 295, 515, 725];
  pillarPositions.forEach((x, index) => {
    const height = index % 2 === 0 ? 190 : 155;
    const y = 440 - height;

    // Pillar shaft
    ctx.fillStyle = '#a87049';
    ctx.fillRect(x, y, 32, height);

    // Pillar highlight
    ctx.fillStyle = '#bf855a';
    ctx.fillRect(x + 4, y, 8, height);

    // Pillar base and capital
    ctx.fillStyle = '#8f5c38';
    ctx.fillRect(x - 6, y - 10, 44, 12);
    ctx.fillRect(x - 6, 430, 44, 12);
  });

  // Sandy ground
  const sandGrad = ctx.createLinearGradient(0, 440, 0, canvas.height);
  sandGrad.addColorStop(0, '#d9a066');
  sandGrad.addColorStop(1, '#a66b38');
  ctx.fillStyle = sandGrad;
  ctx.fillRect(0, 440, canvas.width, canvas.height - 440);

  // Subtle dune ridge
  ctx.fillStyle = '#c98d55';
  ctx.beginPath();
  ctx.moveTo(0, 480);
  ctx.quadraticCurveTo(220, 455, 430, 485);
  ctx.quadraticCurveTo(640, 510, 800, 470);
  ctx.lineTo(800, 600);
  ctx.lineTo(0, 600);
  ctx.closePath();
  ctx.fill();
}

function drawPlayer() {
  // Body
  ctx.fillStyle = player.color;
  ctx.fillRect(player.x, player.y, player.width, player.height);

  // Head
  ctx.fillStyle = '#f3d2b3';
  ctx.fillRect(player.x + 6, player.y - 14, player.width - 12, 14);
}

function drawValves() {
  valves.forEach((valve) => {
    // Valve outer ring
    ctx.beginPath();
    ctx.arc(valve.x, valve.y, valve.radius, 0, Math.PI * 2);
    ctx.fillStyle = valve.isOpen ? '#22d3ee' : '#64748b';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#d97706';
    ctx.stroke();

    // Valve cross handle
    ctx.beginPath();
    ctx.moveTo(valve.x - 8, valve.y);
    ctx.lineTo(valve.x + 8, valve.y);
    ctx.moveTo(valve.x, valve.y - 8);
    ctx.lineTo(valve.x, valve.y + 8);
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#1b1f2a';
    ctx.stroke();
  });
}

function drawVessels() {
  // Horizontal connecting pipe between the first two connected water vessels
  const v1 = vessels[0];
  const v2 = vessels[1];
  const pipeY = v1.y + v1.height - 16;
  ctx.fillStyle = '#0891b2';
  ctx.fillRect(v1.x + v1.width, pipeY, v2.x - (v1.x + v1.width), 8);
  ctx.strokeStyle = '#d97706';
  ctx.lineWidth = 2;
  ctx.strokeRect(v1.x + v1.width, pipeY, v2.x - (v1.x + v1.width), 8);

  vessels.forEach((vessel) => {
    const valve = valves[vessel.valveIndex];

    // Connecting pipe from vessel to valve
    ctx.strokeStyle = valve.isOpen ? '#22d3ee' : '#78716c';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(vessel.x + vessel.width / 2, vessel.y + vessel.height);
    ctx.lineTo(valve.x, valve.y);
    ctx.stroke();

    // Vessel outer frame (ancient sandstone/bronze basin)
    ctx.fillStyle = '#292524';
    ctx.fillRect(vessel.x, vessel.y, vessel.width, vessel.height);

    // Water inside vessel
    const fillRatio = vessel.waterLevel / vessel.capacity;
    const waterHeight = vessel.height * fillRatio;
    ctx.fillStyle = '#06b6d4';
    ctx.fillRect(
      vessel.x + 3,
      vessel.y + vessel.height - waterHeight,
      vessel.width - 6,
      waterHeight
    );

    // Vessel border & rim
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 3;
    ctx.strokeRect(vessel.x, vessel.y, vessel.width, vessel.height);

    // Water level meter (tick marks along the right side of the vessel)
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 1.5;
    for (let i = 1; i < 4; i++) {
      const tickY = vessel.y + (vessel.height / 4) * i;
      ctx.beginPath();
      ctx.moveTo(vessel.x + vessel.width - 8, tickY);
      ctx.lineTo(vessel.x + vessel.width, tickY);
      ctx.stroke();
    }

    // Current water level text inside vessel
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      `${Math.round(vessel.waterLevel)}%`,
      vessel.x + vessel.width / 2,
      vessel.y + vessel.height / 2
    );
  });
}

function drawDrops() {
  ctx.fillStyle = '#38bdf8';
  waterDrops.forEach((drop) => {
    ctx.beginPath();
    ctx.arc(drop.x, drop.y, 3, 0, Math.PI * 2);
    ctx.fill();
  });
}

function drawGates() {
  gates.slice(0, currentLevel.gateCount).forEach((gate) => {
    if (gate.isOpen) {
      // Open gate: retracted at top with dashed/subtle passage indicator
      ctx.strokeStyle = 'rgba(217, 119, 6, 0.4)';
      ctx.lineWidth = 2;
      ctx.strokeRect(gate.x, gate.y, gate.width, gate.height);

      ctx.fillStyle = '#d97706';
      ctx.fillRect(gate.x - 2, gate.y - 6, gate.width + 4, 14);
    } else {
      // Closed gate: solid stone & bronze barrier blocking the path
      ctx.fillStyle = '#57534e';
      ctx.fillRect(gate.x, gate.y, gate.width, gate.height);

      ctx.strokeStyle = '#d97706';
      ctx.lineWidth = 2;
      ctx.strokeRect(gate.x, gate.y, gate.width, gate.height);
    }
  });
}

function drawCrystal() {
  if (crystal.isBroken) return;

  ctx.save();
  ctx.translate(crystal.x, crystal.y);
  ctx.beginPath();
  ctx.moveTo(0, -crystal.size);
  ctx.lineTo(crystal.size * 0.7, 0);
  ctx.lineTo(0, crystal.size);
  ctx.lineTo(-crystal.size * 0.7, 0);
  ctx.closePath();

  ctx.fillStyle = '#a855f7';
  ctx.fill();
  ctx.strokeStyle = '#e9d5ff';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
}

function drawBeam() {
  // Fulcrum triangle
  ctx.fillStyle = '#8f5c38';
  ctx.beginPath();
  ctx.moveTo(beam.x, beam.y);
  ctx.lineTo(beam.x - 16, beam.y + 24);
  ctx.lineTo(beam.x + 16, beam.y + 24);
  ctx.closePath();
  ctx.fill();

  // Tilting beam
  ctx.save();
  ctx.translate(beam.x, beam.y);
  ctx.rotate(beam.angle);
  ctx.fillStyle = '#d97706';
  ctx.fillRect(-beam.width / 2, -beam.height / 2, beam.width, beam.height);
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 2;
  ctx.strokeRect(-beam.width / 2, -beam.height / 2, beam.width, beam.height);
  ctx.restore();
}

function drawWalls() {
  ctx.fillStyle = '#785032';
  walls.forEach((wall) => {
    ctx.fillRect(wall.x, wall.y, wall.width, wall.height);
    ctx.strokeStyle = '#5c3c24';
    ctx.lineWidth = 2;
    ctx.strokeRect(wall.x, wall.y, wall.width, wall.height);
  });
}

function drawDestination() {
  // Ancient glyph pedestal / portal at the end of the level
  ctx.fillStyle = '#334155';
  ctx.fillRect(destination.x, destination.y, destination.width, destination.height);

  ctx.strokeStyle = levelComplete ? '#4ade80' : '#fbbf24';
  ctx.lineWidth = 3;
  ctx.strokeRect(destination.x, destination.y, destination.width, destination.height);

  ctx.fillStyle = levelComplete ? 'rgba(74, 222, 128, 0.35)' : 'rgba(251, 191, 36, 0.25)';
  ctx.fillRect(destination.x + 6, destination.y + 6, destination.width - 12, destination.height - 12);
}

function drawWinds() {
  if (!currentLevel.hasDesertWind) return;

  desertWinds.forEach((wind) => {
    ctx.fillStyle = 'rgba(245, 198, 130, 0.18)';
    ctx.fillRect(wind.x, wind.y, wind.width, wind.height);

    ctx.strokeStyle = 'rgba(253, 224, 171, 0.45)';
    ctx.lineWidth = 2;
    for (let i = 1; i <= 3; i++) {
      const lineY = wind.y + (wind.height / 4) * i;
      ctx.beginPath();
      ctx.moveTo(wind.x + 10, lineY);
      ctx.lineTo(wind.x + wind.width - 10, lineY);
      ctx.stroke();
    }
  });
}

function draw() {
  drawBackground();
  drawWalls();
  drawVessels();
  drawDrops();
  drawValves();
  drawGates();
  drawDestination();
  drawBeam();
  drawPlayer();
  drawCrystal();
  drawWinds();

  ctx.fillStyle = '#e6e9ef';
  ctx.font = '16px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(currentLevel.name, 16, 16);

  ctx.font = '24px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  let statusText = 'game ready';
  if (gameComplete) {
    statusText = 'Game Complete! Final Obelisk Reached!';
  } else if (levelComplete) {
    statusText = `${currentLevel.name} Complete!`;
  }
  ctx.fillText(statusText, canvas.width / 2, canvas.height / 2);

  // Win and Game-Over screens with Restart button
  if (gameComplete || crystal.isBroken) {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.8)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = gameComplete ? '#4ade80' : '#f87171';
    ctx.font = 'bold 36px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(gameComplete ? 'You Win!' : 'Game Over', canvas.width / 2, 240);

    ctx.fillStyle = '#e2e8f0';
    ctx.font = '18px system-ui, sans-serif';
    ctx.fillText(
      gameComplete ? 'Final Obelisk Reached!' : 'The Crystal Shattered!',
      canvas.width / 2,
      290
    );

    // Restart button
    ctx.fillStyle = '#d97706';
    ctx.fillRect(restartButton.x, restartButton.y, restartButton.width, restartButton.height);
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 2;
    ctx.strokeRect(restartButton.x, restartButton.y, restartButton.width, restartButton.height);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 18px system-ui, sans-serif';
    ctx.fillText(
      'Restart',
      restartButton.x + restartButton.width / 2,
      restartButton.y + restartButton.height / 2
    );
  }
}

function update() {
  if (gameComplete || crystal.isBroken) return;

  const prevX = player.x;
  const prevY = player.y;

  if (keys['arrowleft'] || keys['a']) {
    player.x -= player.speed;
  }
  if (keys['arrowright'] || keys['d']) {
    player.x += player.speed;
  }
  if (keys['arrowup'] || keys['w']) {
    player.y -= player.speed;
  }
  if (keys['arrowdown'] || keys['s']) {
    player.y += player.speed;
  }

  // Keep player on the sandy ground and within canvas bounds
  const minY = 440 - player.height;
  const maxY = canvas.height - player.height;
  player.x = Math.max(0, Math.min(canvas.width - player.width, player.x));
  player.y = Math.max(minY, Math.min(maxY, player.y));

  // Block player movement if colliding with any wall or closed gate
  const activeGates = gates.slice(0, currentLevel.gateCount);
  const blockers = [...walls, ...activeGates.filter((gate) => !gate.isOpen)];
  blockers.forEach((blocker) => {
    const overlaps =
      player.x < blocker.x + blocker.width &&
      player.x + player.width > blocker.x &&
      player.y < blocker.y + blocker.height &&
      player.y + player.height > blocker.y;

    if (overlaps) {
      player.x = prevX;
      player.y = prevY;
    }
  });

  // Update water-clock vessels based on linked valve state
  vessels.forEach((vessel) => {
    const valve = valves[vessel.valveIndex];
    if (valve.isOpen) {
      vessel.waterLevel = Math.min(vessel.capacity, vessel.waterLevel + vessel.fillRate);
    } else {
      vessel.waterLevel = Math.max(0, vessel.waterLevel - vessel.drainRate);
    }
  });

  // Water-dripping system: spawn droplets above vessels and gradually increase water level
  dripTimer += 1;
  if (dripTimer >= 20) {
    dripTimer = 0;
    vessels.forEach((vessel, index) => {
      if (vessel.waterLevel < vessel.capacity) {
        waterDrops.push({
          x: vessel.x + vessel.width / 2,
          y: vessel.y - 24,
          speed: 2.5,
          vesselIndex: index
        });
      }
    });
  }

  for (let i = waterDrops.length - 1; i >= 0; i--) {
    const drop = waterDrops[i];
    const vessel = vessels[drop.vesselIndex];
    drop.y += drop.speed;

    const waterSurfaceY = vessel.y + vessel.height - (vessel.height * (vessel.waterLevel / vessel.capacity));
    if (drop.y >= waterSurfaceY) {
      vessel.waterLevel = Math.min(vessel.capacity, vessel.waterLevel + 0.4);
      waterDrops.splice(i, 1);
    }
  }

  // Open each gate when its linked vessel reaches the required water level
  gates.forEach((gate) => {
    const vessel = vessels[gate.vesselIndex];
    gate.isOpen = vessel.waterLevel >= gate.requiredWaterLevel;
  });

  // Fragile crystal pickup & carry
  if (!crystal.isBroken) {
    if (!crystal.isCarried) {
      const playerCenterX = player.x + player.width / 2;
      const playerCenterY = player.y + player.height / 2;
      if (Math.hypot(playerCenterX - crystal.x, playerCenterY - crystal.y) < 30) {
        crystal.isCarried = true;
      }
    } else {
      crystal.x = player.x + player.width / 2;
      crystal.y = player.y - 26;
    }
  }

  // Tilt beam when crystal moves off-center, and allow player to adjust with Q / E
  if (keys['q']) {
    beam.angle = Math.max(-beam.maxAngle, beam.angle - beam.tiltSpeed);
  }
  if (keys['e']) {
    beam.angle = Math.min(beam.maxAngle, beam.angle + beam.tiltSpeed);
  }

  const offsetRatio = (crystal.x - beam.x) / (canvas.width / 2);
  const targetAngle = Math.max(-beam.maxAngle, Math.min(beam.maxAngle, offsetRatio * beam.maxAngle));
  if (!keys['q'] && !keys['e']) {
    beam.angle += (targetAngle - beam.angle) * 0.05;
  }

  // Keep crystal balanced at the centre of the beam; fall if it slides off
  if (!crystal.isBroken && !crystal.isCarried) {
    beam.crystalVelocity += Math.sin(beam.angle) * currentLevel.beamGravity;
    beam.crystalVelocity *= 0.96;
    beam.crystalOffset += beam.crystalVelocity;

    if (Math.abs(beam.crystalOffset) > beam.width / 2) {
      crystal.isBroken = true;
    } else {
      crystal.x = beam.x + Math.cos(beam.angle) * beam.crystalOffset;
      crystal.y = beam.y - beam.height / 2 - crystal.size + Math.sin(beam.angle) * beam.crystalOffset;
    }
  }

  // Complete the level when the player reaches the destination with the crystal
  if (!levelComplete && crystal.isCarried && !crystal.isBroken) {
    const reachedDestination =
      player.x < destination.x + destination.width &&
      player.x + player.width > destination.x &&
      player.y < destination.y + destination.height &&
      player.y + player.height > destination.y;

    if (reachedDestination) {
      levelComplete = true;
      if (currentLevel.number === levels.length) {
        gameComplete = true;
      } else if (currentLevel.number + 1 > unlockedLevel) {
        unlockedLevel = currentLevel.number + 1;
      }
    }
  }

  // Moving desert winds: push player and disturb crystal balance
  if (currentLevel.hasDesertWind) {
    desertWinds.forEach((wind) => {
      wind.x += wind.speedX * currentLevel.windSpeedMultiplier;
      if (wind.speedX > 0 && wind.x > canvas.width) {
        wind.x = -wind.width;
      } else if (wind.speedX < 0 && wind.x + wind.width < 0) {
        wind.x = canvas.width;
      }

      // Push player if inside wind gust
      const hitsPlayer =
        player.x < wind.x + wind.width &&
        player.x + player.width > wind.x &&
        player.y < wind.y + wind.height &&
        player.y + player.height > wind.y;
      if (hitsPlayer) {
        player.x = Math.max(20, Math.min(canvas.width - 20 - player.width, player.x + wind.force));
      }

      // Disturb crystal balance on the beam if wind hits crystal
      if (!crystal.isBroken && !crystal.isCarried) {
        const hitsCrystal =
          crystal.x > wind.x &&
          crystal.x < wind.x + wind.width &&
          crystal.y > wind.y &&
          crystal.y < wind.y + wind.height;
        if (hitsCrystal) {
          beam.crystalVelocity += wind.force * 0.08;
        }
      }
    });
  }
}

function loadLevel(index) {
  currentLevelIndex = index;
  currentLevel = levels[currentLevelIndex];
  levelComplete = false;

  player.x = 120;
  player.y = 412;

  crystal.x = 160;
  crystal.y = 470;
  crystal.isCarried = false;
  crystal.isBroken = false;

  beam.angle = 0;
  beam.crystalOffset = 0;
  beam.crystalVelocity = 0;
  waterDrops.length = 0;
  dripTimer = 0;

  valves.forEach((valve) => {
    valve.isOpen = false;
  });

  vessels[0].waterLevel = 25;
  vessels[1].waterLevel = 50;
  vessels[2].waterLevel = 15;

  gates[0].requiredWaterLevel = currentLevel.gateReq1;
  gates[1].requiredWaterLevel = currentLevel.gateReq2;
  gates[2].requiredWaterLevel = currentLevel.gateReq3;
  gates[3].requiredWaterLevel = currentLevel.gateReq4;
  gates.forEach((gate) => {
    gate.isOpen = false;
  });
}

function restartGame() {
  gameComplete = false;
  unlockedLevel = 1;
  loadLevel(0);
}

function gameLoop() {
  update();
  draw();
  requestAnimationFrame(gameLoop);
}

function init() {
  gameLoop();
}

init();
