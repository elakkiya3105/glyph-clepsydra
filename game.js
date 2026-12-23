const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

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

window.addEventListener('keydown', (e) => {
  keys[e.key.toLowerCase()] = true;
});

window.addEventListener('keyup', (e) => {
  keys[e.key.toLowerCase()] = false;
});

canvas.addEventListener('click', (e) => {
  const rect = canvas.getBoundingClientRect();
  const mouseX = e.clientX - rect.left;
  const mouseY = e.clientY - rect.top;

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

function draw() {
  drawBackground();
  drawValves();
  drawPlayer();

  ctx.fillStyle = '#e6e9ef';
  ctx.font = '24px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('game ready', canvas.width / 2, canvas.height / 2);
}

function update() {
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
