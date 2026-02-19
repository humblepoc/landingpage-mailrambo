/* ============================================
   MailRambo Landing Page — Main JS
   Standalone static site (no Jinja2)
   ============================================ */

// --- Supabase Config ---
// Replace these with your actual Supabase project values before deploying
const SUPABASE_URL = 'https://znwossdqyrzeprfvydks.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inpud29zc2RxeXJ6ZXByZnZ5ZGtzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzE1Mjc0NTUsImV4cCI6MjA4NzEwMzQ1NX0.nmGkwxIW5UGtD6ywopHWnxJTo6nBry_dDGJkMju5VuQ';

// --- Demo mode detection ---
const isDemoMode = SUPABASE_URL === 'YOUR_SUPABASE_URL' || !SUPABASE_URL;

// --- Initialize Supabase ---
let supabaseClient = null;
if (!isDemoMode && window.supabase) {
  supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
}

// --- Waitlist Form Handler ---
function initWaitlistForm() {
  const form = document.getElementById('waitlist-form');
  if (!form) return;

  const input = form.querySelector('.waitlist-input');
  const btn = form.querySelector('.waitlist-btn');
  const message = document.getElementById('waitlist-message');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = input.value.trim();

    if (!email || !email.includes('@')) {
      showMessage(message, 'Please enter a valid email address.', 'error');
      return;
    }

    // Set loading state
    btn.disabled = true;
    btn.textContent = 'Joining...';

    if (isDemoMode) {
      // Demo mode — simulate success
      await new Promise(resolve => setTimeout(resolve, 800));
      showMessage(message, '🎉 You\'re on the list! We\'ll be in touch soon.', 'success');
      input.value = '';
      btn.disabled = false;
      btn.textContent = 'Join Waitlist';
      return;
    }

    try {
      const { error } = await supabaseClient
        .from('waitlist')
        .insert([{ email }]);

      if (error) {
        // Duplicate email (unique constraint violation)
        if (error.code === '23505') {
          showMessage(message, 'You\'re already on the waitlist! We\'ll be in touch.', 'success');
        } else {
          showMessage(message, 'Something went wrong. Please try again.', 'error');
          console.error('Waitlist error:', error);
        }
      } else {
        showMessage(message, '🎉 You\'re on the list! We\'ll be in touch soon.', 'success');
        input.value = '';
      }
    } catch (err) {
      showMessage(message, 'Connection error. Please try again.', 'error');
      console.error('Waitlist exception:', err);
    }

    btn.disabled = false;
    btn.textContent = 'Join Waitlist';
  });
}

function showMessage(el, text, type) {
  if (!el) return;
  el.textContent = text;
  el.className = 'waitlist-message ' + type;
}

// --- Scroll Animations (IntersectionObserver) ---
function initScrollAnimations() {
  const elements = document.querySelectorAll('.fade-up');
  if (!elements.length) return;

  // Enable animations via progressive enhancement
  document.body.classList.add('js-loaded');

  // Small delay so browser paints the initial invisible state
  requestAnimationFrame(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.05, rootMargin: '0px 0px -20px 0px' }
    );

    elements.forEach((el) => observer.observe(el));
  });
}

// --- Nav Scroll Effect ---
function initNavScroll() {
  const nav = document.querySelector('.nav');
  if (!nav) return;

  const onScroll = () => {
    nav.classList.toggle('scrolled', window.scrollY > 50);
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll(); // initial check
}

// --- Smooth Scroll for Anchor Links ---
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const target = document.querySelector(anchor.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });

        // Close mobile nav if open
        const navLinks = document.querySelector('.nav-links');
        if (navLinks) navLinks.classList.remove('open');
      }
    });
  });
}

// --- Mobile Nav Toggle ---
function initMobileNav() {
  const toggle = document.querySelector('.mobile-toggle');
  const navLinks = document.querySelector('.nav-links');
  if (!toggle || !navLinks) return;

  toggle.addEventListener('click', () => {
    navLinks.classList.toggle('open');
  });
}

// --- Init All ---
document.addEventListener('DOMContentLoaded', () => {
  initWaitlistForm();
  initScrollAnimations();
  initNavScroll();
  initSmoothScroll();
  initMobileNav();

  if (isDemoMode) {
    console.log(
      '%c[MailRambo] Running in demo mode. Configure SUPABASE_URL and SUPABASE_ANON_KEY in main.js for live waitlist.',
      'color: #818cf8; font-weight: bold;'
    );
  }
});
