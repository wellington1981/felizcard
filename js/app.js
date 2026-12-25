/* ============================================
   FelizCard — JavaScript Principal (Premium)
   ============================================ */

// ---- UTILIDADES ----

function getParam(key) {
  return new URLSearchParams(window.location.search).get(key);
}

function capitalize(str) {
  return str.replace(/(^|\s)(\S)/g, (m, espaco, letra) => espaco + letra.toUpperCase());
}

// ---- INICIALIZAÇÃO DO CARTÃO ----

function initCard() {
  const raw = getParam('n');
  const nameEl = document.getElementById('card-name');
  if (!nameEl) return;

  if (raw) {
    const name = capitalize(raw.trim());
    nameEl.textContent = name;
    // Título da aba — "Wellington te deseja um Feliz Natal!"
    document.title = document.title.replace('{{NOME}}', name);
    // A seção de criar cartão continua visível no link compartilhado,
    // para quem recebeu poder criar e enviar o próprio cartão
  } else {
    nameEl.textContent = 'Alguém especial';
    document.title = document.title.replace('{{NOME}} te deseja um ', '');
  }
}

// ---- GERADOR DE LINK ----

function generateLink() {
  const input = document.getElementById('name-input');
  const name = input.value.trim();

  if (!name) {
    input.focus();
    input.classList.add('shake');
    setTimeout(() => input.classList.remove('shake'), 600);
    return;
  }

  const base = window.location.origin + window.location.pathname;
  const link = base + '?n=' + encodeURIComponent(name);

  // Mostra share box
  const shareBox = document.getElementById('share-box');
  const shareLink = document.getElementById('share-link');
  const whatsappBtn = document.getElementById('btn-whatsapp');

  shareLink.value = link;
  shareBox.classList.add('visible');

  // WhatsApp — emojis via Unicode escape (evita problema de charset do iframe)
  const tipo = document.body.dataset.cardtype || 'especial';
  const E = {
    tree: '\u{1F384}',       // 🎄
    star: '\u2B50',          // ⭐
    gift: '\u{1F381}',       // 🎁
    point: '\u{1F447}',      // 👇
    fire: '\u{1F525}',       // 🔥
    spark: '\u2728',         // ✨
    heart: '\u2764\uFE0F',   // ❤️
    party: '\u{1F389}',      // 🎉
    cake: '\u{1F382}',       // 🎂
    balloon: '\u{1F388}',    // 🎈
    rocket: '\u{1F680}',     // 🚀
    champ: '\u{1F37E}'       // 🍾
  };

  const textos = {
    'Natal': `${E.tree}${E.gift} *${name}* te enviou um presente de Natal!\n\n${E.point} Abra seu cartão personalizado:\n${link}\n\n${E.heart} _Crie o seu também e envie para quem você ama!_`,
    'Ano Novo': `${E.rocket}${E.champ} *${name}* te enviou uma mensagem de Ano Novo!\n\n${E.point} Abra seu cartão personalizado:\n${link}\n\n${E.heart} _Crie o seu também e envie para quem você ama!_`,
    'Aniversário': `${E.cake}${E.balloon} *${name}* te enviou um cartão de aniversário!\n\n${E.point} Abra seu cartão personalizado:\n${link}\n\n${E.heart} _Crie o seu também e envie para quem você ama!_`
  };

  const msg = textos[tipo] || `${E.party}${E.spark} *${name}* te enviou algo especial!\n\n${E.point} Abra seu cartão personalizado:\n${link}\n\n${E.heart} _Crie o seu também e envie para quem você ama!_`;
  const whatsUrl = 'https://api.whatsapp.com/send?text=' + encodeURIComponent(msg);
  whatsappBtn.href = whatsUrl;

  // Tenta abrir WhatsApp — se iframe bloquear, copia mensagem pro clipboard
  whatsappBtn.onclick = function(e) {
    e.preventDefault();
    // Tenta window.open primeiro
    const win = window.open(whatsUrl, '_blank');
    if (!win || win.closed) {
      // Fallback: tenta via top-level
      try { window.top.location.href = whatsUrl; } catch(err) {
        // Último recurso: copia a mensagem
        navigator.clipboard.writeText(msg).then(() => {
          whatsappBtn.textContent = 'Mensagem copiada! Cole no WhatsApp';
          whatsappBtn.style.background = '#128C7E';
          setTimeout(() => {
            whatsappBtn.innerHTML = 'Enviar pelo WhatsApp \u{1F4AC}';
            whatsappBtn.style.background = '';
          }, 4000);
        });
      }
    }
  };

  // Confetti!
  launchConfetti();

  // Scroll
  setTimeout(() => {
    shareBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, 300);
}

function copyLink() {
  const el = document.getElementById('share-link');
  el.select();
  navigator.clipboard.writeText(el.value).then(() => {
    const btn = document.getElementById('btn-copy');
    btn.textContent = 'Copiado! ✓';
    setTimeout(() => btn.textContent = 'Copiar link 📋', 2500);
  });
}

// ---- CONFETTI ----

function launchConfetti() {
  const canvas = document.createElement('canvas');
  canvas.id = 'confetti-canvas';
  document.body.appendChild(canvas);
  const ctx = canvas.getContext('2d');
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  const colors = ['#E94560', '#FFD700', '#25D366', '#4ECDC4', '#FF6B9D', '#A78BFA', '#F472B6', '#FCD34D'];
  const pieces = [];

  for (let i = 0; i < 120; i++) {
    pieces.push({
      x: canvas.width / 2 + (Math.random() - .5) * 200,
      y: canvas.height / 2,
      vx: (Math.random() - .5) * 16,
      vy: -Math.random() * 18 - 4,
      w: Math.random() * 10 + 4,
      h: Math.random() * 6 + 3,
      color: colors[Math.floor(Math.random() * colors.length)],
      rotation: Math.random() * 360,
      rotSpeed: (Math.random() - .5) * 12,
      gravity: .25 + Math.random() * .15,
      opacity: 1
    });
  }

  let frame = 0;
  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    let alive = false;

    pieces.forEach(p => {
      p.x += p.vx;
      p.vy += p.gravity;
      p.y += p.vy;
      p.rotation += p.rotSpeed;
      p.vx *= .99;

      if (frame > 60) p.opacity -= .015;
      if (p.opacity <= 0) return;
      alive = true;

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation * Math.PI / 180);
      ctx.globalAlpha = Math.max(0, p.opacity);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    });

    frame++;
    if (alive && frame < 180) {
      requestAnimationFrame(draw);
    } else {
      canvas.remove();
    }
  }
  requestAnimationFrame(draw);
}

// ---- NEVE (Canvas) ----

function initSnow() {
  const canvas = document.getElementById('bg-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  const flakes = [];
  const count = Math.min(80, Math.floor(window.innerWidth / 12));

  for (let i = 0; i < count; i++) {
    flakes.push({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 3 + 1,
      speed: Math.random() * 1.5 + .4,
      wind: Math.random() * .6 - .3,
      opacity: Math.random() * .6 + .2
    });
  }

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    flakes.forEach(f => {
      f.y += f.speed;
      f.x += f.wind + Math.sin(f.y * .01) * .3;
      if (f.y > canvas.height + 10) { f.y = -10; f.x = Math.random() * canvas.width; }
      if (f.x > canvas.width) f.x = 0;
      if (f.x < 0) f.x = canvas.width;

      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 255, 255, ${f.opacity})`;
      ctx.fill();
    });
    requestAnimationFrame(draw);
  }
  draw();
}

// ---- FOGOS DE ARTIFÍCIO (Canvas) ----

function initFireworks() {
  const canvas = document.getElementById('bg-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  const particles = [];
  const colors = ['#FFD700', '#FF6B6B', '#4ECDC4', '#A78BFA', '#F472B6', '#FCD34D', '#34D399', '#60A5FA'];

  function burst(x, y) {
    const color = colors[Math.floor(Math.random() * colors.length)];
    const count = 30 + Math.floor(Math.random() * 20);
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * .2;
      const speed = Math.random() * 3 + 1.5;
      particles.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1,
        decay: .008 + Math.random() * .01,
        color,
        r: Math.random() * 2.5 + 1
      });
    }
  }

  // Disparar fogos aleatoriamente
  function autoBurst() {
    burst(
      Math.random() * canvas.width * .8 + canvas.width * .1,
      Math.random() * canvas.height * .5 + canvas.height * .1
    );
    setTimeout(autoBurst, 800 + Math.random() * 2000);
  }
  autoBurst();

  function draw() {
    ctx.fillStyle = 'rgba(13, 2, 33, .08)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx;
      p.vy += .03;
      p.y += p.vy;
      p.vx *= .99;
      p.life -= p.decay;

      if (p.life <= 0) { particles.splice(i, 1); continue; }

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * p.life, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.globalAlpha = p.life;
      ctx.fill();
      ctx.globalAlpha = 1;
    }
    requestAnimationFrame(draw);
  }
  // Limpa o canvas inicial
  ctx.fillStyle = 'rgba(13, 2, 33, 1)';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  draw();
}

// ---- CONFETTI DE ANIVERSÁRIO (Canvas de fundo) ----

function initBirthdayBg() {
  const canvas = document.getElementById('bg-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  const colors = ['#FF6B9D', '#A78BFA', '#FCD34D', '#4ECDC4', '#F472B6', '#60A5FA'];
  const dots = [];

  for (let i = 0; i < 40; i++) {
    dots.push({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 4 + 2,
      color: colors[Math.floor(Math.random() * colors.length)],
      speed: Math.random() * .4 + .1,
      angle: Math.random() * Math.PI * 2,
      drift: Math.random() * .002 + .001
    });
  }

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    dots.forEach(d => {
      d.y -= d.speed;
      d.angle += d.drift;
      d.x += Math.sin(d.angle) * .5;
      if (d.y < -10) { d.y = canvas.height + 10; d.x = Math.random() * canvas.width; }

      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.fillStyle = d.color;
      ctx.globalAlpha = .3;
      ctx.fill();
      ctx.globalAlpha = 1;
    });
    requestAnimationFrame(draw);
  }
  draw();
}

// ---- COUNTDOWN ANO NOVO ----

function initCountdown() {
  const wrap = document.getElementById('countdown');
  if (!wrap) return;

  // Ano automático: em janeiro comemora o ano atual; de fevereiro em diante, conta para o próximo
  const hoje = new Date();
  const ano = hoje.getMonth() === 0 ? hoje.getFullYear() : hoje.getFullYear() + 1;
  const anoEl = document.getElementById('ano-novo');
  if (anoEl) anoEl.textContent = ano;

  const target = new Date(ano + '-01-01T00:00:00-03:00').getTime();

  function update() {
    const now = Date.now();
    const diff = target - now;

    if (diff <= 0) {
      wrap.innerHTML = '<p style="font-size:1.5rem;color:#FFD700;font-weight:700">🎉 FELIZ ANO NOVO! 🎉</p>';
      return;
    }

    const d = Math.floor(diff / 86400000);
    const h = Math.floor((diff % 86400000) / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    const s = Math.floor((diff % 60000) / 1000);

    document.getElementById('cd-d').textContent = String(d).padStart(2, '0');
    document.getElementById('cd-h').textContent = String(h).padStart(2, '0');
    document.getElementById('cd-m').textContent = String(m).padStart(2, '0');
    document.getElementById('cd-s').textContent = String(s).padStart(2, '0');
  }

  update();
  setInterval(update, 1000);
}

// ---- INIT ----

document.addEventListener('DOMContentLoaded', () => {
  initCard();

  const input = document.getElementById('name-input');
  if (input) {
    input.addEventListener('keydown', e => {
      if (e.key === 'Enter') generateLink();
    });
  }
});
