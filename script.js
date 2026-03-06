/* ============================================================
   ISABELLA & GABRIEL — Wedding Website
   script.js — Interactions, Animations & Dynamic Features
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {

  // ── Initialize Lucide icons ──────────────────────────────
  lucide.createIcons();


  // ── Falling Petals (Hero) ────────────────────────────────
  const petalsContainer = document.getElementById('heroPetals');
  const petalSymbols = ['🌸', '✿', '❀', '·', '•', '◦'];

  function spawnPetal() {
    const petal       = document.createElement('span');
    petal.classList.add('petal');
    petal.textContent = petalSymbols[Math.floor(Math.random() * petalSymbols.length)];
    petal.style.left     = `${Math.random() * 100}%`;
    petal.style.fontSize = `${0.6 + Math.random() * 1.2}rem`;
    const dur          = 7 + Math.random() * 8;
    petal.style.animationDuration = `${dur}s`;
    petal.style.animationDelay   = `${Math.random() * 5}s`;
    petalsContainer.appendChild(petal);
    setTimeout(() => petal.remove(), (dur + 5) * 1000);
  }
  // Spawn petals periodically
  for (let i = 0; i < 8; i++) spawnPetal();
  setInterval(spawnPetal, 1200);


  // ── Navbar — scroll state ────────────────────────────────
  const navbar = document.getElementById('navbar');
  function updateNavbar() {
    navbar.classList.toggle('scrolled', window.scrollY > 60);
  }
  window.addEventListener('scroll', updateNavbar, { passive: true });
  updateNavbar();


  // ── Mobile nav toggle ────────────────────────────────────
  const navToggle = document.getElementById('navToggle');
  const navLinks  = document.getElementById('navLinks');
  navToggle.addEventListener('click', () => {
    navLinks.classList.toggle('open');
    const spans = navToggle.querySelectorAll('span');
    const isOpen = navLinks.classList.contains('open');
    spans[0].style.transform = isOpen ? 'rotate(45deg) translate(5px,5px)' : '';
    spans[1].style.opacity   = isOpen ? '0' : '1';
    spans[2].style.transform = isOpen ? 'rotate(-45deg) translate(5px,-5px)' : '';
  });
  // Close nav on link click
  navLinks.querySelectorAll('a').forEach(a =>
    a.addEventListener('click', () => {
      navLinks.classList.remove('open');
      navToggle.querySelectorAll('span').forEach(s => {
        s.style.transform = '';
        s.style.opacity   = '1';
      });
    })
  );


  // ── Scroll Reveal (Intersection Observer) ───────────────
  const revealEls = document.querySelectorAll('.reveal');
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        // Stagger siblings in the same parent slightly
        const siblings = [...entry.target.parentElement.querySelectorAll('.reveal:not(.visible)')];
        const idx = siblings.indexOf(entry.target);
        entry.target.style.transitionDelay = `${idx * 0.07}s`;
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  revealEls.forEach(el => revealObserver.observe(el));


  // ── Countdown Timer ──────────────────────────────────────
  const weddingDate = new Date('2025-06-14T17:00:00');

  const cdDays    = document.getElementById('cd-days');
  const cdHours   = document.getElementById('cd-hours');
  const cdMinutes = document.getElementById('cd-minutes');
  const cdSeconds = document.getElementById('cd-seconds');

  function pad(n) { return String(n).padStart(2, '0'); }

  function animateFlip(el, newVal) {
    if (el.textContent !== newVal) {
      el.classList.remove('cd-flip');
      void el.offsetWidth; // reflow
      el.classList.add('cd-flip');
      el.textContent = newVal;
    }
  }

  function updateCountdown() {
    const now  = new Date();
    const diff = weddingDate - now;

    if (diff <= 0) {
      [cdDays, cdHours, cdMinutes, cdSeconds].forEach(el => el.textContent = '00');
      return;
    }

    const days    = Math.floor(diff / 86_400_000);
    const hours   = Math.floor((diff % 86_400_000) / 3_600_000);
    const minutes = Math.floor((diff % 3_600_000)  / 60_000);
    const seconds = Math.floor((diff % 60_000)      / 1_000);

    animateFlip(cdDays,    pad(days));
    animateFlip(cdHours,   pad(hours));
    animateFlip(cdMinutes, pad(minutes));
    animateFlip(cdSeconds, pad(seconds));
  }
  updateCountdown();
  setInterval(updateCountdown, 1000);


  // ── Gallery Lightbox ─────────────────────────────────────
  const galleryItems   = document.querySelectorAll('.gallery-item');
  const lightbox       = document.getElementById('lightbox');
  const lightboxClose  = document.getElementById('lightboxClose');
  const lightboxContent = document.getElementById('lightboxContent');

  galleryItems.forEach(item => {
    item.addEventListener('click', () => {
      // Clone the placeholder div for the lightbox
      const placeholder = item.querySelector('.gallery-placeholder');
      lightboxContent.innerHTML = '';
      if (placeholder) {
        const clone = placeholder.cloneNode(true);
        clone.style.borderRadius = '12px';
        lightboxContent.appendChild(clone);
      }
      lightbox.classList.add('open');
      document.body.style.overflow = 'hidden';
    });
  });

  lightboxClose.addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', e => {
    if (e.target === lightbox) closeLightbox();
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeLightbox();
  });

  function closeLightbox() {
    lightbox.classList.remove('open');
    document.body.style.overflow = '';
  }


  // ── RSVP Form ────────────────────────────────────────────
  const rsvpSubmit  = document.getElementById('rsvpSubmit');
  const rsvpForm    = document.getElementById('rsvpForm');
  const rsvpSuccess = document.getElementById('rsvpSuccess');

  rsvpSubmit.addEventListener('click', () => {
    const name      = document.getElementById('rsvp-name').value.trim();
    const email     = document.getElementById('rsvp-email').value.trim();
    const attending = document.querySelector('input[name="attending"]:checked')?.value;

    // Basic validation
    if (!name || !email) {
      shakeFocus(!name
        ? document.getElementById('rsvp-name')
        : document.getElementById('rsvp-email'));
      return;
    }
    if (!isValidEmail(email)) {
      shakeFocus(document.getElementById('rsvp-email'));
      return;
    }

    // Simulate successful submission
    // In production, replace with a fetch() to your backend / Formspree
    rsvpForm.style.opacity = '0';
    rsvpForm.style.transform = 'translateY(20px)';
    setTimeout(() => {
      rsvpForm.classList.add('hidden');
      rsvpSuccess.classList.remove('hidden');
      rsvpSuccess.style.opacity = '0';
      rsvpSuccess.style.transform = 'translateY(20px)';
      setTimeout(() => {
        rsvpSuccess.style.transition = 'opacity 0.5s, transform 0.5s';
        rsvpSuccess.style.opacity    = '1';
        rsvpSuccess.style.transform  = 'translateY(0)';
        // Re-init icons inside success state
        lucide.createIcons();
      }, 50);
    }, 400);

    // Add the message to the guests wall (if they wrote one)
    const msg = document.getElementById('rsvp-message').value.trim();
    if (msg && attending === 'yes') {
      appendMessage(name, msg);
    }
  });

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  function shakeFocus(el) {
    el.focus();
    el.style.animation = 'none';
    el.style.borderColor = '#c9877a';
    el.style.boxShadow  = '0 0 0 3px rgba(201,135,122,0.2)';
    // CSS shake keyframe injected via JS
    el.animate([
      { transform: 'translateX(0)'   },
      { transform: 'translateX(-6px)' },
      { transform: 'translateX(6px)'  },
      { transform: 'translateX(-4px)' },
      { transform: 'translateX(4px)'  },
      { transform: 'translateX(0)'   },
    ], { duration: 380, easing: 'ease-in-out' });
    setTimeout(() => {
      el.style.borderColor = '';
      el.style.boxShadow   = '';
    }, 2000);
  }


  // ── Messages Wall ────────────────────────────────────────
  const msgSubmit   = document.getElementById('msgSubmit');
  const msgName     = document.getElementById('msg-name');
  const msgText     = document.getElementById('msg-text');
  const messagesList = document.getElementById('messagesList');

  msgSubmit.addEventListener('click', () => {
    const name = msgName.value.trim();
    const text = msgText.value.trim();
    if (!name || !text) {
      if (!name) shakeFocus(msgName);
      else shakeFocus(msgText);
      return;
    }
    appendMessage(name, text);
    msgName.value = '';
    msgText.value = '';
    // Scroll to the new message
    messagesList.firstElementChild?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });

  function appendMessage(name, text) {
    const initial = name.charAt(0).toUpperCase();
    const timeAgo = 'agora mesmo';

    const card = document.createElement('div');
    card.className = 'message-card reveal';
    card.innerHTML = `
      <div class="message-avatar" style="background: ${randomColor()}">${initial}</div>
      <div class="message-body">
        <div class="message-meta">
          <strong>${escapeHtml(name)}</strong>
          <span>${timeAgo}</span>
        </div>
        <p>${escapeHtml(text)}</p>
      </div>
    `;
    // Insert at the top
    messagesList.insertBefore(card, messagesList.firstChild);

    // Trigger reveal
    requestAnimationFrame(() => {
      card.classList.add('visible');
    });

    lucide.createIcons();
  }

  function randomColor() {
    const colors = ['#e8c9bc', '#b5c4b1', '#c9b99a', '#d4a5a5', '#b5b8d4', '#c9c4b5'];
    return colors[Math.floor(Math.random() * colors.length)];
  }

  function escapeHtml(str) {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }


  // ── Parallax Scroll (light) ───────────────────────────────
  const parallaxSection = document.querySelector('.parallax-section');
  function onScroll() {
    if (!parallaxSection) return;
    const rect  = parallaxSection.getBoundingClientRect();
    const speed = 0.25;
    const offset = (window.innerHeight / 2 - rect.top - rect.height / 2) * speed;
    parallaxSection.style.backgroundPositionY = `calc(50% + ${offset}px)`;
  }
  window.addEventListener('scroll', onScroll, { passive: true });


  // ── Active nav link on scroll ─────────────────────────────
  const sections  = document.querySelectorAll('section[id]');
  const navAnchors = document.querySelectorAll('.nav-links a');

  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.id;
        navAnchors.forEach(a => {
          a.classList.toggle('active', a.getAttribute('href') === `#${id}`);
        });
      }
    });
  }, { threshold: 0.4 });

  sections.forEach(s => sectionObserver.observe(s));


  // ── Palette swatches tooltip ──────────────────────────────
  document.querySelectorAll('.palette-swatches span').forEach(swatch => {
    swatch.addEventListener('mouseenter', () => {
      const name = swatch.getAttribute('title') || '';
      swatch.setAttribute('data-tip', name);
    });
  });

  // ── Done! Re-init icons (in case any were missed) ────────
  lucide.createIcons();
  console.log('💍 Isabella & Gabriel wedding site loaded!');

});
