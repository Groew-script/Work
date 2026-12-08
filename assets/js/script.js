'use strict';

/**
 * Query a single DOM element.
 * @param {string} sel - CSS selector
 * @param {Element} [ctx=document] - optional context
 */
const $ = (sel, ctx = document) => ctx.querySelector(sel);

/**
 * Query all matching DOM elements as an Array.
 */
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

/**
 * Run a callback once the DOM is fully parsed.
 */
const prefersReducedMotion = () =>
  window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const onReady = (fn) => {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', fn);
  } else {
    fn();
  }
};

// ============================================
// 1. NAVBAR & MENU — Comportamento Customizado
// ============================================

function initNavbar() {
  const body            = document.body;
  const floatingMenuBtn = $('#floatingMenuBtn');
  const menuPanel       = $('#menuPanel');
  const navLinks        = $$('.nav-link-custom, .menu-link');
  const sections        = $$('section[id]');

  const LIMITE_SCROLL = 60;      // a partir daqui (px) a navbar desaparece

  // --- Painel do menu (abre por baixo do botão, recolhe para cima) ---
  function menuAberto() {
    return menuPanel.classList.contains('aberto');
  }

  function abrirMenu() {
    menuPanel.classList.add('aberto');
    floatingMenuBtn.classList.add('ativa');
    floatingMenuBtn.setAttribute('aria-expanded', 'true');
  }

  function fecharMenu() {
    menuPanel.classList.remove('aberto');
    floatingMenuBtn.classList.remove('ativa');
    floatingMenuBtn.setAttribute('aria-expanded', 'false');
  }

  function alternarMenu() {
    if (menuAberto()) fecharMenu(); else abrirMenu();
  }

  if (floatingMenuBtn) floatingMenuBtn.addEventListener('click', alternarMenu);

  // Fecha com a tecla Esc
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menuAberto()) fecharMenu();
  });

  // Fecha ao clicar fora do painel
  document.addEventListener('click', (e) => {
    if (!menuAberto()) return;
    if (menuPanel.contains(e.target) || floatingMenuBtn.contains(e.target)) return;
    fecharMenu();
  });

  // --- Navbar + logo: desaparecem ao descer e voltam ao chegar ao topo ---
  function esconderNav() {
    body.classList.add('nav-escondida');
  }

  function mostrarNav() {
    body.classList.remove('nav-escondida');
    fecharMenu();
  }

  // --- Scroll: esconder/mostrar a nav + marcar o link da secção atual ---
  function aoFazerScroll() {
    const y = window.scrollY;
    const escondida = body.classList.contains('nav-escondida');

    if (y <= 2) {
      // Chegou ao topo da página: a navbar (com a logo) volta a aparecer
      if (escondida) mostrarNav();
    } else if (y > LIMITE_SCROLL && !escondida) {
      // Desceu a página: a navbar e a logo desaparecem, fica só o botão Menu
      esconderNav();
    }

    let secaoAtual = '';
    sections.forEach((sec) => {
      if (y >= sec.offsetTop - 100) secaoAtual = sec.getAttribute('id');
    });

    navLinks.forEach((link) => {
      const href = link.getAttribute('href');
      if (href && href.startsWith('#')) {
        link.classList.toggle('active', href.replace('#', '') === secaoAtual);
      }
    });
  }

  window.addEventListener('scroll', aoFazerScroll, { passive: true });
  aoFazerScroll(); // ajusta já ao carregar (caso a página abra a meio)

  // --- Clique nos links: fecha o menu e faz scroll suave até à secção ---
  navLinks.forEach((link) => {
    link.addEventListener('click', (e) => {
      const targetId = link.getAttribute('href');
      if (menuAberto()) fecharMenu();

      if (targetId && targetId.startsWith('#')) {
        e.preventDefault();
        const target = $(targetId);
        if (target) {
          window.scrollTo({ top: target.offsetTop - 70, behavior: 'smooth' });
        }
      }
    });
  });
}

// ============================================
// 2. TYPING ANIMATION (Hero section)
// ============================================

function initTypingAnimation() {
  const typingEl = $('.typing-text');
  if (!typingEl) return;

  const phrases = [
    'Front-End Developer',
    'Técnico de Informática',
    'Desenvolvedor Web',
    'Focado em Interfaces Responsivas',
  ];

  let phraseIndex   = 0;
  let charIndex     = 0;
  let isDeleting    = false;
  let pauseCounter  = 0;

  const PAUSE_AFTER_WORD  = 60;  // frames to hold at full word
  const PAUSE_BEFORE_TYPE = 15;  // frames to hold at empty string

  function tick() {
    const phrase = phrases[phraseIndex];

    if (!isDeleting && charIndex <= phrase.length) {
      typingEl.textContent = phrase.slice(0, charIndex);
      charIndex++;

      if (charIndex > phrase.length) {
        // Word is complete — pause before deleting
        if (++pauseCounter < PAUSE_AFTER_WORD) {
          setTimeout(tick, 50);
          return;
        }
        pauseCounter = 0;
        isDeleting   = true;
      }
    } else if (isDeleting && charIndex >= 0) {
      typingEl.textContent = phrase.slice(0, charIndex);
      charIndex--;

      if (charIndex < 0) {
        // Finished deleting — pause before next word
        if (++pauseCounter < PAUSE_BEFORE_TYPE) {
          setTimeout(tick, 50);
          return;
        }
        pauseCounter = 0;
        isDeleting   = false;
        phraseIndex  = (phraseIndex + 1) % phrases.length;
        charIndex    = 0;
      }
    }

    const speed = isDeleting ? 40 : 80;
    setTimeout(tick, speed);
  }

  tick();
}

// ============================================
// 3. PARTICLES CANVAS (Hero background)
// ============================================

function initParticles() {
  const canvas = $('#particles-canvas');
  if (!canvas) return;
  if (prefersReducedMotion()) return;

  const ctx = canvas.getContext('2d');
  let W, H;
  const particles = [];
  const COUNT     = 55;
  const MOUSE     = { x: -9999, y: -9999 };

  function resize() {
    W = canvas.width  = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
  }

  window.addEventListener('resize', resize, { passive: true });
  resize();

  // Track mouse for subtle interaction
  canvas.closest('section').addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    MOUSE.x = e.clientX - rect.left;
    MOUSE.y = e.clientY - rect.top;
  }, { passive: true });

  // Particle factory
  function createParticle() {
    return {
      x:    Math.random() * W,
      y:    Math.random() * H,
      r:    Math.random() * 1.5 + 0.5,
      vx:   (Math.random() - 0.5) * 0.3,
      vy:   (Math.random() - 0.5) * 0.3,
      alpha: Math.random() * 0.4 + 0.1,
    };
  }

  for (let i = 0; i < COUNT; i++) particles.push(createParticle());

  function draw() {
    ctx.clearRect(0, 0, W, H);

    // Draw connection lines between close particles
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx   = particles[i].x - particles[j].x;
        const dy   = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 110) {
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(6,214,160,${0.06 * (1 - dist / 110)})`;
          ctx.lineWidth   = 1;
          ctx.stroke();
        }
      }
    }

    // Draw & update particles
    particles.forEach((p) => {
      // Subtle mouse repulsion
      const mdx  = p.x - MOUSE.x;
      const mdy  = p.y - MOUSE.y;
      const mdist = Math.sqrt(mdx * mdx + mdy * mdy);
      if (mdist < 100) {
        p.vx += (mdx / mdist) * 0.04;
        p.vy += (mdy / mdist) * 0.04;
      }

      // Dampen velocity
      p.vx *= 0.99;
      p.vy *= 0.99;

      p.x += p.vx;
      p.y += p.vy;

      // Wrap around edges
      if (p.x < 0)  p.x = W;
      if (p.x > W)  p.x = 0;
      if (p.y < 0)  p.y = H;
      if (p.y > H)  p.y = 0;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(6,214,160,${p.alpha})`;
      ctx.fill();
    });

    requestAnimationFrame(draw);
  }

  draw();
}

// ============================================
// 4. SCROLL REVEAL (Intersection Observer)
// ============================================

function initScrollReveal() {
  const revealEls = $$('.reveal, .reveal-left, .reveal-right');

  if (!revealEls.length) return;

  if (prefersReducedMotion()) {
    revealEls.forEach((el) => el.classList.add('revealed'));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        // Once revealed, stop observing
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold:  0.12,
    rootMargin: '0px 0px -40px 0px',
  });

  revealEls.forEach((el) => observer.observe(el));
}

// ============================================
// 5. CONTACT FORM
// ============================================

function initContactForm() {
  const form = $('#contactForm');
  if (!form) return;
  const FORM_ENDPOINT = ''; // Cola aqui o link do Formspree ou Web3Forms se usares alojamento estático

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const nameInput    = $('#contactName');
    const emailInput   = $('#contactEmail');
    const subjectInput = $('#contactSubject');
    const msgInput     = $('#contactMessage');

    const name    = nameInput ? nameInput.value.trim() : '';
    const email   = emailInput ? emailInput.value.trim() : '';
    const subject = subjectInput ? subjectInput.value.trim() : '';
    const message = msgInput ? msgInput.value.trim() : '';

    if (!name) {
      showToast('Por favor, preenche o teu nome.', 'error');
      if (nameInput) nameInput.focus();
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !emailRegex.test(email)) {
      showToast('Por favor, insere um e-mail válido.', 'error');
      if (emailInput) emailInput.focus();
      return;
    }

    if (!message) {
      showToast('Por favor, escreve a tua mensagem.', 'error');
      if (msgInput) msgInput.focus();
      return;
    }

    const btn      = form.querySelector('.btn-send');
    const origHTML = btn.innerHTML;

    btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> A enviar...';
    btn.disabled  = true;

    const resetButton = () => {
      setTimeout(() => {
        btn.innerHTML = origHTML;
        btn.disabled  = false;
      }, 3000);
    };

    const fallbackMailto = () => {
      const mailSubject = encodeURIComponent(subject || `Contacto via Portfólio — ${name}`);
      const mailBody    = encodeURIComponent(
        `Nome: ${name}\nEmail: ${email}\n\nMensagem:\n${message}`
      );
      window.location.href = `mailto:williammateta.dev@gmail.com?subject=${mailSubject}&body=${mailBody}`;
      btn.innerHTML = '<i class="fa-solid fa-check"></i> Cliente de E-mail Aberto!';
      showToast('A abrir o teu cliente de e-mail para concluir o envio.');
      form.reset();
      resetButton();
    };

    if (FORM_ENDPOINT) {
      fetch(FORM_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({ name, email, subject, message }),
      })
        .then(async (res) => {
          if (res.ok) {
            btn.innerHTML = '<i class="fa-solid fa-check"></i> Mensagem Enviada!';
            showToast('Mensagem enviada com sucesso!');
            form.reset();
            resetButton();
          } else {
            fallbackMailto();
          }
        })
        .catch(() => fallbackMailto());
      return;
    }

    if (!window.location.protocol.startsWith('http')) {
      fallbackMailto();
      return;
    }

    fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, subject, message }),
    })
      .then(async (res) => {
        const contentType = res.headers.get('content-type');
        if (res.status === 404 || res.status === 405 || !contentType || !contentType.includes('application/json')) {
          fallbackMailto();
          return;
        }
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.ok) {
          throw new Error(data.error || 'Erro ao enviar mensagem.');
        }
        btn.innerHTML = '<i class="fa-solid fa-check"></i> Mensagem Enviada!';
        showToast(data.message || 'Mensagem enviada com sucesso!');
        form.reset();
        resetButton();
      })
      .catch((err) => {
        if (err instanceof TypeError || err.message === 'Failed to fetch') {
          fallbackMailto();
          return;
        }
        showToast(err.message || 'Não foi possível enviar a mensagem.', 'error');
        btn.innerHTML = origHTML;
        btn.disabled  = false;
      });
  });
}

// ============================================
// 7. TOAST NOTIFICATION
// ============================================

function showToast(message, type = 'success') {
  // Remove existing toast
  const existing = $('.toast-notification');
  if (existing) existing.remove();

  const iconClass = type === 'error' ? 'fa-circle-exclamation' : 'fa-circle-check';
  const toast = document.createElement('div');
  toast.className = `toast-notification${type === 'error' ? ' toast-error' : ''}`;
  toast.setAttribute('role', 'alert');
  toast.setAttribute('aria-live', 'assertive');

  const icon = document.createElement('i');
  icon.className = `fa-solid ${iconClass}`;
  icon.setAttribute('aria-hidden', 'true');

  toast.appendChild(icon);
  toast.appendChild(document.createTextNode(` ${message}`));
  document.body.appendChild(toast);

  // Trigger show
  requestAnimationFrame(() => {
    requestAnimationFrame(() => toast.classList.add('show'));
  });

  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 400);
  }, 4000);
}

// ============================================
// 8. COUNTER ANIMATION (About stats)
// ============================================

function initCounters() {
  const counters = $$('.stat-number[data-target]');
  if (!counters.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el     = entry.target;
      const target = parseInt(el.dataset.target, 10);
      const suffix = el.dataset.suffix || '';
      let current  = 0;
      const step   = Math.ceil(target / 50);
      const id     = setInterval(() => {
        current += step;
        if (current >= target) {
          current = target;
          clearInterval(id);
        }
        el.textContent = current + suffix;
      }, 30);
      observer.unobserve(el);
    });
  }, { threshold: 0.5 });

  counters.forEach((el) => observer.observe(el));
}

// ============================================
// 9. ACTIVE NAV ON HASH LOAD
// ============================================

function initHashNav() {
  const hash = window.location.hash;
  if (hash) {
    const target = $(hash);
    if (target) {
      setTimeout(() => {
        window.scrollTo({ top: target.offsetTop - 70, behavior: 'smooth' });
      }, 100);
    }
  }
}

// ============================================
// 10. PROJECT CARD TILT (subtle 3-D on hover)
// ============================================

function initCardTilt() {
  if (prefersReducedMotion()) return;
  if (window.matchMedia && !window.matchMedia('(hover: hover)').matches) return;

  $$('.project-card').forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const rect   = card.getBoundingClientRect();
      const cx     = rect.left + rect.width  / 2;
      const cy     = rect.top  + rect.height / 2;
      const dx     = (e.clientX - cx) / (rect.width  / 2);
      const dy     = (e.clientY - cy) / (rect.height / 2);
      card.style.transform = `translateY(-6px) rotateY(${dx * 4}deg) rotateX(${-dy * 4}deg)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
      card.style.transition = 'transform 0.4s ease';
      setTimeout(() => { card.style.transition = ''; }, 400);
    });
  });
}

// ============================================
// BOOT — initialise everything
// ============================================

onReady(() => {
  initNavbar();
  initTypingAnimation();
  initParticles();
  initScrollReveal();
  initContactForm();
  initCounters();
  initHashNav();
  initCardTilt();

  // Trigger initial reveal check (elements already in viewport on load)
  window.dispatchEvent(new Event('scroll'));
});