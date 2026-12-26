(() => {
  const root = document.documentElement;

  // Theme toggle (remembered)
  document.getElementById('themeBtn').addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    try { localStorage.setItem('theme', next); } catch (e) {}
  });

  // Mobile menu
  const menuBtn = document.getElementById('menuBtn');
  const links = document.getElementById('navLinks');
  menuBtn.addEventListener('click', () => {
    const open = links.classList.toggle('is-open');
    menuBtn.setAttribute('aria-expanded', String(open));
  });
  links.addEventListener('click', e => {
    if (e.target.tagName === 'A') { links.classList.remove('is-open'); menuBtn.setAttribute('aria-expanded', 'false'); }
  });

  // Active nav link while scrolling
  const navMap = new Map([...links.querySelectorAll('a')].map(a => [a.getAttribute('href').slice(1), a]));
  const spy = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (en.isIntersecting && navMap.has(en.target.id)) {
        navMap.forEach(a => a.classList.remove('is-active'));
        navMap.get(en.target.id).classList.add('is-active');
      }
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  document.querySelectorAll('main section[id]').forEach(s => spy.observe(s));

  // Reveal on scroll
  const items = document.querySelectorAll('.card, .tl, .project, .stats li, .faq details');
  const rev = new IntersectionObserver(entries => {
    entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('is-in'); rev.unobserve(en.target); } });
  }, { threshold: 0.12 });
  items.forEach(el => { el.classList.add('reveal'); rev.observe(el); });

  // Project filters
  const chips = document.querySelectorAll('.chip');
  const projects = document.querySelectorAll('.project');
  chips.forEach(chip => chip.addEventListener('click', () => {
    chips.forEach(c => c.classList.toggle('is-active', c === chip));
    const f = chip.dataset.filter;
    projects.forEach(p => { p.hidden = f !== 'all' && !p.dataset.tags.split(' ').includes(f); });
  }));

  // Project details
  const details = {
    teamdesk: { sub: 'Open source · Angular 20 + NestJS 11 + MongoDB', points: [
      'Four roles (Admin, Manager, Agent, User) with JWT auth and a global role guard on the API.',
      'Projects with members, a task board by status, and a dashboard built with MongoDB aggregations.',
      'Agents can only move their own tasks; managers manage only the projects they own.',
      'Unit and end-to-end API tests against MongoDB in GitHub Actions; Docker Compose for local setup.'] },
    stockbill: { sub: 'Open source · Angular 20 + Laravel 13 + MySQL', points: [
      'Automatic GST split: CGST + SGST inside the state, IGST for other states.',
      'Stock ledger with row locking, so two invoices can never sell the same stock twice.',
      'Invoice numbers per financial year (INV/2026-27/0001), cancel returns stock, printable invoice.',
      '15 PHPUnit tests running on SQLite and MySQL in CI; Sanctum token auth with admin and staff roles.'] },
    bookwell: { sub: 'Open source · Angular 20 + Express 5 + Node.js + MongoDB', points: [
      'Free slots calculated from staff working hours, service length and existing bookings.',
      'A partial unique index in MongoDB blocks double booking even under concurrent requests.',
      'Booking status workflow by role (customer, staff, admin) with a 2-hour cancellation cutoff.',
      'Validation with zod, unit tests for the slot logic and API tests in CI.'] },
    skinmedix: { sub: 'Client work · Angular, Node.js, MongoDB, WooCommerce, ShipStation', points: [
      'Built the Angular admin panel that tracks stock by SKU across the client’s whole inventory.',
      'Pulled product and order data from the WooCommerce and ShipStation APIs into one MongoDB database.',
      'Webhook listeners sync product create/update/delete events in real time, plus a scheduled cron job for a full sync.'] },
    solongevity: { sub: 'Client work · Angular, NestJS, MongoDB', points: [
      'Admin, sub-admin and system-user authentication with permission management.',
      'Designed the NestJS + MongoDB APIs and the CRUD screens for pharmacy networks, pharmacies and pharmacists.'] },
    connected: { sub: 'Client work · Angular, NestJS, MySQL, Angular Material', points: [
      'Owned the Angular frontend architecture for the platform.',
      'Clinician dashboards for heart rate, ECG and activity data built with Angular Material.',
      'Integrated REST APIs for live health data and symptom submission from Fitbit wearables.'] },
    cvt: { sub: 'Client work · Angular, REST APIs (ASP.NET backend)', points: [
      'Multi-role access for 4 user types (Manager, Agent, Company Admin, Customer), each with its own dashboard.',
      'Certificate validation workflow with status tracking that reduced manual review for compliance teams.',
      'Secure document handling and validation logic against the backend APIs.'] },
    apperone: { sub: 'Client work · Angular, REST APIs, Gemini AI', points: [
      'Live itinerary sharing with real-time push notifications for every participant.',
      'Trip management module: scheduling, participant management and safety controls.',
      'Gemini AI chat and itinerary generation: Angular chat UI, thread management and editable AI itineraries.'] },
    websites: { sub: 'Websites · HTML, CSS, JavaScript', points: [
      'Mobile-first, fast-loading pages built to rank on Google for local searches.',
      'Restaurant menu with cart and WhatsApp ordering, clinic appointment booking, boutique catalogue with coupons, coaching course pages with enquiry form.'] }
  };
  const modal = document.getElementById('projectModal');
  const body = document.getElementById('modalBody');
  const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function openProject(card) {
    const d = details[card.dataset.id]; if (!d) return;
    const links = card.querySelector('.project__links');
    body.innerHTML = `<h3>${esc(card.querySelector('h3').textContent)}</h3><p class="m-sub">${esc(d.sub)}</p>
      <p>${esc(card.querySelector('h3 + p').textContent)}</p>
      <ul class="m-list">${d.points.map(p => `<li>${esc(p)}</li>`).join('')}</ul>
      ${links ? `<div class="project__links">${links.innerHTML}</div>` : ''}`;
    modal.showModal();
  }
  projects.forEach(card => {
    card.addEventListener('click', e => { if (!e.target.closest('a')) openProject(card); });
    card.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openProject(card); } });
  });
  modal.querySelector('.modal__close').addEventListener('click', () => modal.close());
  modal.addEventListener('click', e => { if (e.target === modal) modal.close(); });

  // Contact form → opens the visitor's email app
  const form = document.getElementById('contactForm');
  form.addEventListener('submit', e => {
    e.preventDefault();
    let ok = true;
    form.querySelectorAll('[required]').forEach(f => { const bad = !f.value.trim() || (f.type === 'email' && !/^\S+@\S+\.\S+$/.test(f.value)); f.classList.toggle('is-invalid', bad); if (bad) ok = false; });
    if (!ok) return;
    const v = Object.fromEntries(new FormData(form));
    const subject = `Portfolio enquiry: ${v.topic} – ${v.name}`;
    const text = `${v.message}\n\n— ${v.name} (${v.email})`;
    location.href = `mailto:skpanchal393@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
  });

  const bar=document.getElementById('progress');
  const onScroll=()=>{const d=document.documentElement;bar.style.transform='scaleX('+(d.scrollTop/((d.scrollHeight-d.clientHeight)||1))+')'; if(d.scrollTop<300) document.querySelectorAll('.nav__links a.is-active').forEach(x=>x.classList.remove('is-active'));};
  addEventListener('scroll',onScroll,{passive:true});onScroll();

  document.getElementById('year').textContent = new Date().getFullYear();
})();
