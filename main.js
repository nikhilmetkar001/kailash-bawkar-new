/* ═══════════════════════════════════════════════
   K15 Design Studio – Main JavaScript
   ═══════════════════════════════════════════════ */

/* ── State ── */
let isEditMode = false;
let currentImgTarget = null;
let savedData = {};

/* ═══════════════════════════════════════════════
   NAVBAR SCROLL EFFECT
   ═══════════════════════════════════════════════ */
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  if (window.scrollY > 60) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }
});

/* ── Active Nav Link ── */
const navLinks = document.querySelectorAll('.nav-links a');
const sections = document.querySelectorAll('section[id]');

function updateActiveNavLink() {
  let current = '';
  sections.forEach(section => {
    const sectionTop = section.offsetTop - 100;
    if (window.scrollY >= sectionTop) {
      current = section.getAttribute('id');
    }
  });
  navLinks.forEach(link => {
    link.style.color = '';
    if (link.getAttribute('href') === `#${current}`) {
      link.style.color = 'var(--gold)';
    }
  });
}
window.addEventListener('scroll', updateActiveNavLink);

/* ═══════════════════════════════════════════════
   MOBILE MENU
   ═══════════════════════════════════════════════ */
function toggleMenu() {
  const navLinksEl = document.getElementById('navLinks');
  navLinksEl.classList.toggle('open');
}
// Close menu on link click
document.querySelectorAll('.nav-links a').forEach(link => {
  link.addEventListener('click', () => {
    document.getElementById('navLinks').classList.remove('open');
  });
});

/* ═══════════════════════════════════════════════
   SCROLL ANIMATIONS
   ═══════════════════════════════════════════════ */
function initScrollAnimations() {
  // Add fade-in classes to elements
  const animTargets = [
    { selector: '.service-card',      cls: 'fade-in' },
    { selector: '.project-card',      cls: 'fade-in' },
    { selector: '.testimonial-card',  cls: 'fade-in' },
    { selector: '.about-content-col', cls: 'fade-in-right' },
    { selector: '.about-image-col',   cls: 'fade-in-left' },
    { selector: '.skills-col',        cls: 'fade-in-left' },
    { selector: '.timeline-col',      cls: 'fade-in-right' },
    { selector: '.contact-info-col',  cls: 'fade-in-left' },
    { selector: '.contact-form-col',  cls: 'fade-in-right' },
    { selector: '.section-header',    cls: 'fade-in' },
  ];

  animTargets.forEach(({ selector, cls }) => {
    document.querySelectorAll(selector).forEach(el => {
      el.classList.add(cls);
    });
  });

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  document.querySelectorAll('.fade-in, .fade-in-left, .fade-in-right').forEach(el => {
    observer.observe(el);
  });
}

/* ═══════════════════════════════════════════════
   SKILL BARS ANIMATION
   ═══════════════════════════════════════════════ */
function initSkillBars() {
  const skillObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const fills = entry.target.querySelectorAll('.skill-fill');
        fills.forEach(fill => {
          const width = fill.getAttribute('data-width');
          setTimeout(() => { fill.style.width = width + '%'; }, 200);
        });
        skillObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.3 });

  const skillsSection = document.querySelector('.skills-list');
  if (skillsSection) skillObserver.observe(skillsSection);
}

/* ═══════════════════════════════════════════════
   PROJECT FILTER
   ═══════════════════════════════════════════════ */
function filterProjects(category) {
  // Update buttons
  document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
  event.target.classList.add('active');

  // Filter cards
  document.querySelectorAll('.project-card').forEach(card => {
    if (category === 'all' || card.dataset.category === category) {
      card.style.display = '';
      card.style.animation = 'fadeInUp 0.4s ease both';
    } else {
      card.style.display = 'none';
    }
  });
}

/* ═══════════════════════════════════════════════
   LIGHTBOX
   ═══════════════════════════════════════════════ */
function createLightbox() {
  const lb = document.createElement('div');
  lb.className = 'lightbox';
  lb.id = 'lightbox';
  lb.innerHTML = `
    <span class="lightbox-close" onclick="closeLightbox()"><i class="fas fa-times"></i></span>
    <img src="" alt="Project" id="lightboxImg" />
  `;
  lb.addEventListener('click', (e) => {
    if (e.target === lb) closeLightbox();
  });
  document.body.appendChild(lb);
}

function openLightbox(imgSrc) {
  if (isEditMode) return;
  const lb = document.getElementById('lightbox');
  document.getElementById('lightboxImg').src = imgSrc;
  lb.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeLightbox() {
  document.getElementById('lightbox').classList.remove('open');
  document.body.style.overflow = '';
}

// Add click to project images
function initLightbox() {
  document.querySelectorAll('.project-img-wrap').forEach(wrap => {
    wrap.style.cursor = 'zoom-in';
    wrap.addEventListener('click', function(e) {
      if (e.target.closest('.change-img-btn')) return;
      const img = wrap.querySelector('.project-img');
      if (img) openLightbox(img.src);
    });
  });
}

/* ═══════════════════════════════════════════════
   EDIT MODE
   ═══════════════════════════════════════════════ */
function toggleEditMode() {
  isEditMode = !isEditMode;
  document.body.classList.toggle('edit-mode', isEditMode);
  document.getElementById('editBanner').classList.toggle('hidden', !isEditMode);

  if (isEditMode) {
    enableEditing();
    showToast('✏️ Edit mode ON – Click any text or 📷 to edit');
  } else {
    disableEditing();
    saveAllContent();
    showToast('✅ Changes saved!');
  }

  // Adjust navbar offset when banner is visible
  navbar.style.top = isEditMode ? '44px' : '0';
}

function enableEditing() {
  document.querySelectorAll('.editable-inline').forEach(el => {
    el.contentEditable = 'true';
  });
  document.querySelectorAll('.editable-block').forEach(el => {
    el.contentEditable = 'true';
  });
}

function disableEditing() {
  document.querySelectorAll('.editable-inline, .editable-block').forEach(el => {
    el.contentEditable = 'false';
  });
}

function saveAllContent() {
  const data = {};
  document.querySelectorAll('[data-key]').forEach(el => {
    data[el.dataset.key] = el.innerHTML;
  });
  // Save images too
  const imgIds = ['heroBgImg','aboutImg','projImg1','projImg2','projImg3','projImg4','projImg5','projImg6','projImg7','projImg8','projImg9'];
  imgIds.forEach(id => {
    const el = document.getElementById(id);
    if (el) data['img_' + id] = el.src;
  });
  try {
    localStorage.setItem('k15_portfolio_data', JSON.stringify(data));
    savedData = data;
  } catch(e) {}
}

function loadSavedContent() {
  try {
    const raw = localStorage.getItem('k15_portfolio_data');
    if (!raw) return;
    const data = JSON.parse(raw);
    Object.entries(data).forEach(([key, val]) => {
      if (key.startsWith('img_')) {
        const id = key.replace('img_', '');
        const el = document.getElementById(id);
        if (el) el.src = val;
      } else {
        const el = document.querySelector(`[data-key="${key}"]`);
        if (el) el.innerHTML = val;
      }
    });
  } catch(e) {}
}

/* ═══════════════════════════════════════════════
   IMAGE CHANGE SYSTEM
   ═══════════════════════════════════════════════ */
function changeHeroImage() {
  currentImgTarget = 'heroBgImg';
  openImgModal();
}

function changeAboutImage() {
  currentImgTarget = 'aboutImg';
  openImgModal();
}

function changeProjectImage(imgId) {
  currentImgTarget = imgId;
  openImgModal();
}

function openImgModal() {
  document.getElementById('imgModal').classList.remove('hidden');
  document.getElementById('imgUrlInput').value = '';
  document.getElementById('imgUrlInput').focus();
}

function closeModal() {
  document.getElementById('imgModal').classList.add('hidden');
  currentImgTarget = null;
}

function applyImageChange() {
  const url = document.getElementById('imgUrlInput').value.trim();
  if (!url) { showToast('⚠️ Please enter an image URL'); return; }
  if (!currentImgTarget) return;

  const el = document.getElementById(currentImgTarget);
  if (el) {
    el.src = url;
    showToast('✅ Image updated!');
    closeModal();
  }
}

// Close modal on Enter key (init inside DOMContentLoaded - see bottom)

/* ═══════════════════════════════════════════════
   CONTACT FORM
   ═══════════════════════════════════════════════ */
function handleFormSubmit(e) {
  e.preventDefault();
  const btn = e.target.querySelector('button[type="submit"]');
  btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
  btn.disabled = true;

  setTimeout(() => {
    btn.innerHTML = '<i class="fas fa-check"></i> Message Sent!';
    btn.style.background = '#28a745';
    showToast('✅ Thank you! We\'ll get back to you soon.');
    e.target.reset();
    setTimeout(() => {
      btn.innerHTML = 'Send Message <i class="fas fa-paper-plane"></i>';
      btn.style.background = '';
      btn.disabled = false;
    }, 3000);
  }, 1200);
}

/* ═══════════════════════════════════════════════
   TOAST NOTIFICATION
   ═══════════════════════════════════════════════ */
let toastTimeout;
function showToast(msg) {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.classList.remove('hidden');
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => toast.classList.add('hidden'), 3000);
}

/* ═══════════════════════════════════════════════
   SMOOTH SCROLL FOR ALL ANCHOR LINKS
   ═══════════════════════════════════════════════ */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function(e) {
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      e.preventDefault();
      const offset = isEditMode ? 100 : 80;
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  });
});

/* ═══════════════════════════════════════════════
   STAGGER ANIMATION FOR CARDS
   ═══════════════════════════════════════════════ */
function addStaggerToCards() {
  document.querySelectorAll('.services-grid .service-card').forEach((card, i) => {
    card.style.transitionDelay = `${i * 0.1}s`;
  });
  document.querySelectorAll('.projects-grid .project-card').forEach((card, i) => {
    card.style.transitionDelay = `${i * 0.07}s`;
  });
  document.querySelectorAll('.testimonials-grid .testimonial-card').forEach((card, i) => {
    card.style.transitionDelay = `${i * 0.1}s`;
  });
}

/* ═══════════════════════════════════════════════
   HERO PARALLAX
   ═══════════════════════════════════════════════ */
function initParallax() {
  const heroBg = document.querySelector('.hero-bg-img');
  if (!heroBg) return;
  window.addEventListener('scroll', () => {
    const scrolled = window.scrollY;
    if (scrolled < window.innerHeight) {
      heroBg.style.transform = `translateY(${scrolled * 0.3}px)`;
    }
  });
}

/* ═══════════════════════════════════════════════
   NUMBER COUNTER ANIMATION
   ═══════════════════════════════════════════════ */
function animateCounter(el, target) {
  let current = 0;
  const suffix = target.replace(/[0-9]/g, '');
  const num = parseInt(target);
  const increment = num / 60;
  const timer = setInterval(() => {
    current += increment;
    if (current >= num) {
      current = num;
      clearInterval(timer);
    }
    el.textContent = Math.floor(current) + suffix;
  }, 20);
}

function initCounters() {
  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const stats = entry.target.querySelectorAll('.stat-num');
        stats.forEach(stat => {
          const orig = stat.textContent;
          animateCounter(stat, orig);
        });
        counterObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  const heroStats = document.querySelector('.hero-stats');
  if (heroStats) counterObserver.observe(heroStats);
}

/* ═══════════════════════════════════════════════
   KEYBOARD SHORTCUT: Ctrl+E for Edit Mode
   ═══════════════════════════════════════════════ */
document.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key === 'e') {
    e.preventDefault();
    toggleEditMode();
  }
  if (e.key === 'Escape') {
    closeModal();
    closeLightbox();
    if (document.getElementById('navLinks').classList.contains('open')) {
      document.getElementById('navLinks').classList.remove('open');
    }
  }
});

/* ═══════════════════════════════════════════════
   CURSOR GLOW EFFECT (DESKTOP)
   ═══════════════════════════════════════════════ */
function initCursorGlow() {
  if (window.innerWidth < 768) return;
  const glow = document.createElement('div');
  glow.style.cssText = `
    position: fixed; pointer-events: none; z-index: 9998;
    width: 300px; height: 300px; border-radius: 50%;
    background: radial-gradient(circle, rgba(201,168,76,0.06) 0%, transparent 70%);
    transform: translate(-50%, -50%); transition: opacity 0.3s ease;
  `;
  document.body.appendChild(glow);
  document.addEventListener('mousemove', (e) => {
    glow.style.left = e.clientX + 'px';
    glow.style.top = e.clientY + 'px';
  });
}

/* ═══════════════════════════════════════════════
   INIT ALL
   ═══════════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', () => {
  loadSavedContent();
  initScrollAnimations();
  initSkillBars();
  initLightbox();
  createLightbox();
  addStaggerToCards();
  initParallax();
  initCounters();
  initCursorGlow();

  // Image modal keyboard handler
  const imgInput = document.getElementById('imgUrlInput');
  if (imgInput) {
    imgInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') applyImageChange();
      if (e.key === 'Escape') closeModal();
    });
  }

  // Show keyboard shortcut hint once
  if (!localStorage.getItem('k15_hint_shown')) {
    setTimeout(() => {
      showToast('💡 Press Ctrl+E to enter Edit Mode');
      localStorage.setItem('k15_hint_shown', '1');
    }, 2000);
  }
});
