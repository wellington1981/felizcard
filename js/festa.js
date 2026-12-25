/* ============================================
   FelizCard — Música e enfeites passando na tela
   Melodias em domínio público, geradas pelo próprio navegador
   ============================================ */

(function () {
  const tipo = document.body.dataset.cardtype;

  // ---- ENFEITES ----

  const ENFEITES = {
    'Natal': ['🎄', '🎁', '⭐', '🔔', '🎅', '❄️','☃️','🪅','🧑🏻‍🎄', '🤶', '🦌', '🛷', '🍪', '🕯️', '🌟', '❤️'],
    'Ano Novo': ['🎆', '🥂', '✨', '🍾', '🎉','🪅', '⭐', '🎇', '🧨', '🥳', '🍀', '🌟', '💛', '🤍'],
    'Aniversário': ['🎈', '🎂', '🎁', '🎉', '🍰', '✨','🥳', '🧁', '🍭', '🍬', '🪅', '🎊', '💖', '🌟']
  };

  const itens = ENFEITES[tipo] || ['✨'];

  function criarEnfeite() {
    if (document.hidden) return;
    const el = document.createElement('span');
    el.className = 'enfeite';
    el.setAttribute('aria-hidden', 'true');
    el.textContent = itens[Math.floor(Math.random() * itens.length)];
    el.style.fontSize = (18 + Math.random() * 22) + 'px';

    // Metade cai de cima, metade atravessa pelas laterais
    const dura = 6000 + Math.random() * 5000;
    let de, para;
    if (Math.random() < .5) {
      const x = Math.random() * window.innerWidth;
      de = `translate(${x}px, -60px) rotate(0deg)`;
      para = `translate(${x + (Math.random() - .5) * 160}px, ${window.innerHeight + 60}px) rotate(360deg)`;
    } else {
      const y = Math.random() * window.innerHeight * .8;
      const ida = Math.random() < .5;
      de = `translate(${ida ? -60 : window.innerWidth + 60}px, ${y}px) rotate(-15deg)`;
      para = `translate(${ida ? window.innerWidth + 60 : -60}px, ${y + 80}px) rotate(15deg)`;
    }

    document.body.appendChild(el);
    el.animate([{ transform: de }, { transform: para }], { duration: dura, easing: 'linear' })
      .onfinish = () => el.remove();
  }

  setInterval(criarEnfeite, 400);

  // ---- MÚSICA ----

  const N = {
    C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.00, A4: 440.00, B4: 493.88,
    C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99
  };

  // [nota, tempos]
  const MUSICAS = {
    // Jingle Bells (1857)
    'Natal': [
      ['E4',1],['E4',1],['E4',2], ['E4',1],['E4',1],['E4',2],
      ['E4',1],['G4',1],['C4',1.5],['D4',.5],['E4',4],
      ['F4',1],['F4',1],['F4',1.5],['F4',.5], ['F4',1],['E4',1],['E4',1],['E4',.5],['E4',.5],
      ['E4',1],['D4',1],['D4',1],['E4',1],['D4',2],['G4',2]
    ],
    // Auld Lang Syne (tradicional)
    'Ano Novo': [
      ['C4',1],['F4',1.5],['E4',.5],['F4',1],['A4',1],['G4',1.5],['F4',.5],['G4',1],['A4',1],
      ['F4',1.5],['F4',.5],['A4',1],['C5',1],['D5',3],['D5',1],
      ['C5',1.5],['A4',.5],['A4',1],['F4',1],['G4',1.5],['F4',.5],['G4',1],['A4',1],
      ['F4',1.5],['D4',.5],['D4',1],['C4',1],['F4',4]
    ],
    // Melodia de parabéns (1893), somente instrumental
    'Aniversário': [
      ['G4',.75],['G4',.25],['A4',1],['G4',1],['C5',1],['B4',2],
      ['G4',.75],['G4',.25],['A4',1],['G4',1],['D5',1],['C5',2],
      ['G4',.75],['G4',.25],['G5',1],['E5',1],['C5',1],['B4',1],['A4',2],
      ['F5',.75],['F5',.25],['E5',1],['C5',1],['D5',1],['C5',3]
    ]
  };

  const musica = MUSICAS[tipo];
  const Contexto = window.AudioContext || window.webkitAudioContext;
  if (!musica || !Contexto) return;

  const botao = document.createElement('button');
  botao.type = 'button';
  botao.className = 'som-botao';
  document.body.appendChild(botao);

  let audio = null;
  let volume = null;
  let relogio = null;
  let tocando = false;

  function rotulo() {
    botao.textContent = tocando ? '🔊 Som' : '🔇 Tocar música';
    botao.setAttribute('aria-pressed', String(tocando));
  }

  function tocarVolta() {
    const BATIDA = .32;
    let quando = audio.currentTime + .05;
    musica.forEach(([nota, tempos]) => {
      const osc = audio.createOscillator();
      const env = audio.createGain();
      const dura = tempos * BATIDA;
      osc.type = 'triangle';
      osc.frequency.value = N[nota];
      env.gain.setValueAtTime(0.0001, quando);
      env.gain.exponentialRampToValueAtTime(.25, quando + .02);
      env.gain.exponentialRampToValueAtTime(0.0001, quando + dura * .95);
      osc.connect(env).connect(volume);
      osc.start(quando);
      osc.stop(quando + dura);
      quando += dura;
    });
    relogio = setTimeout(tocarVolta, (quando - audio.currentTime + .8) * 1000);
  }

  function ligar() {
    if (tocando) return;
    audio = new Contexto();
    volume = audio.createGain();
    volume.connect(audio.destination);
    audio.resume();
    tocando = true;
    tocarVolta();
    rotulo();
  }

  function desligar() {
    if (!tocando) return;
    clearTimeout(relogio);
    audio.close();
    tocando = false;
    rotulo();
  }

  botao.addEventListener('click', e => {
    e.stopPropagation();
    document.removeEventListener('click', primeiroToque);
    tocando ? desligar() : ligar();
  });

  // O navegador só libera o som depois de um toque na tela
  function primeiroToque(e) {
    // Não toca quando a pessoa está saindo da página ou enviando pelo WhatsApp
    if (e.target.closest('a[href="index.html"], #btn-whatsapp, .site-links, .ideias')) return;
    document.removeEventListener('click', primeiroToque);
    ligar();
  }
  document.addEventListener('click', primeiroToque);

  // Para a música quando a pessoa sai para o WhatsApp
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) desligar();
  });

  rotulo();
})();
