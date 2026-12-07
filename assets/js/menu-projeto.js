'use strict';

/* ============================================
   MENU DAS PÁGINAS DE PROJETO
   ============================================ */

(function () {
  const body            = document.body;
  const floatingMenuBtn = document.getElementById('floatingMenuBtn');
  const menuPanel       = document.getElementById('menuPanel');

  if (!floatingMenuBtn || !menuPanel) return;

  const LIMITE_SCROLL = 60;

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

  floatingMenuBtn.addEventListener('click', () => {
    if (menuAberto()) fecharMenu(); else abrirMenu();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menuAberto()) fecharMenu();
  });

  document.addEventListener('click', (e) => {
    if (!menuAberto()) return;
    if (menuPanel.contains(e.target) || floatingMenuBtn.contains(e.target)) return;
    fecharMenu();
  });

  menuPanel.querySelectorAll('.menu-link').forEach((link) => {
    link.addEventListener('click', fecharMenu);
  });

  window.addEventListener('pageshow', fecharMenu);

  function aoFazerScroll() {
    const y = window.scrollY;
    const escondida = body.classList.contains('nav-escondida');

    if (y <= 2) {
      if (escondida) {
        body.classList.remove('nav-escondida');
        fecharMenu();
      }
    } else if (y > LIMITE_SCROLL && !escondida) {
      body.classList.add('nav-escondida');
    }
  }

  window.addEventListener('scroll', aoFazerScroll, { passive: true });
  aoFazerScroll();
})();
