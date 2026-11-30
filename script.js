(() => {
  const toggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('#primary-nav');
  if (toggle && nav) {
    const closeMenu = () => {
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Abrir menú');
      nav.classList.remove('is-open');
      document.body.classList.remove('menu-open');
    };

    toggle.addEventListener('click', () => {
      const willOpen = toggle.getAttribute('aria-expanded') !== 'true';
      toggle.setAttribute('aria-expanded', String(willOpen));
      toggle.setAttribute('aria-label', willOpen ? 'Cerrar menú' : 'Abrir menú');
      nav.classList.toggle('is-open', willOpen);
      document.body.classList.toggle('menu-open', willOpen);
    });
    nav.addEventListener('click', event => { if (event.target.closest('a')) closeMenu(); });
    document.addEventListener('keydown', event => { if (event.key === 'Escape') closeMenu(); });
    window.addEventListener('resize', () => { if (window.innerWidth > 800) closeMenu(); });
  }

  const app = document.querySelector('[data-demo-app]');
  if (!app) return;

  const roleSelect = app.querySelector('[data-role-select]');
  const navItems = [...app.querySelectorAll('[data-screen]')];
  const panels = [...app.querySelectorAll('[data-panel]')];
  const currentLabel = app.querySelector('[data-current-label]');
  const titles = {
    inicio: 'Inicio', reportes: 'Reportes', auditorias: 'Auditorías',
    regalias: 'Regalías', alertas: 'Alertas', contratos: 'Contratos',
    usuarios: 'Usuarios y acceso', arquitectura: 'Mapa de navegación'
  };
  const roleLabels = {
    matriz: { title: 'Buenos días, equipo de matriz', copy: 'Este resumen organiza pendientes de ventas, auditorías y contratos en un solo espacio.', initials: 'AM' },
    auditor: { title: 'Buenos días, equipo auditor', copy: 'Consulta las auditorías asignadas, sus evidencias y los eventos que requieren seguimiento.', initials: 'AU' },
    franquiciado: { title: 'Buenos días, equipo franquiciado', copy: 'Consulta reportes, obligaciones y contratos de la unidad dentro de la red.', initials: 'FR' }
  };

  const allowed = (element, role) => (element.dataset.roles || '').split(',').includes(role);
  const showScreen = screen => {
    const navItem = navItems.find(item => item.dataset.screen === screen);
    if (!navItem || !allowed(navItem, roleSelect.value)) screen = 'inicio';
    panels.forEach(panel => {
      const active = panel.dataset.panel === screen;
      panel.hidden = !active;
      panel.classList.toggle('is-visible', active);
    });
    navItems.forEach(item => {
      const active = item.dataset.screen === screen;
      item.classList.toggle('is-active', active);
      if (active) item.setAttribute('aria-current', 'page');
      else item.removeAttribute('aria-current');
    });
    currentLabel.textContent = titles[screen];
  };

  const setRole = role => {
    app.querySelectorAll('[data-roles]').forEach(item => { item.hidden = !allowed(item, role); });
    const copy = roleLabels[role];
    app.querySelector('[data-welcome-title]').textContent = copy.title;
    app.querySelector('[data-welcome-copy]').textContent = copy.copy;
    app.querySelector('.app-user-avatar').textContent = copy.initials;
    app.querySelector('[data-review-hint]').textContent = role === 'matriz'
      ? 'Vista de Administrador de Matriz.'
      : role === 'auditor'
        ? 'Vista de Auditor: consulta de seguimiento; las decisiones de reportes pertenecen a un Administrador de Matriz autorizado.'
        : 'Vista de Franquiciado: revisa tus reportes; la aprobación corresponde a un Administrador de Matriz autorizado.';
    const current = app.querySelector('.app-screen.is-visible')?.dataset.panel || 'inicio';
    showScreen(current);
  };

  app.addEventListener('click', event => {
    const button = event.target.closest('[data-screen], [data-go-screen]');
    if (!button || button.disabled) return;
    const target = button.dataset.screen || button.dataset.goScreen;
    const targetNav = navItems.find(item => item.dataset.screen === target);
    if (targetNav && allowed(targetNav, roleSelect.value)) showScreen(target);
  });
  roleSelect.addEventListener('change', () => setRole(roleSelect.value));

  const auditRows = [...app.querySelectorAll('.checklist-row')];
  const updateScore = () => {
    if (!auditRows.length) return;
    let applicable = 0;
    let met = 0;
    auditRows.forEach(row => {
      const answer = row.querySelector('input:checked')?.value;
      if (answer && answer !== 'na') {
        applicable += 1;
        if (answer === 'cumple') met += 1;
      }
    });
    const score = applicable ? Math.round((met / applicable) * 100) : 0;
    const ring = app.querySelector('[data-score-ring]');
    ring.style.setProperty('--score-progress', `${score * 3.6}deg`);
    app.querySelector('[data-score-value]').textContent = score;
    app.querySelector('[data-score-count]').textContent = `${met} de ${applicable} respuestas aplicables`;
    const alert = app.querySelector('.score-alert');
    const alertTitle = alert.querySelector('strong');
    const alertCopy = alert.querySelector('small');
    const passed = score >= 80;
    alert.classList.toggle('score-alert-ok', passed);
    alertTitle.textContent = passed ? 'Umbral de muestra alcanzado' : 'Seguimiento de muestra';
    alertCopy.textContent = passed ? 'El puntaje alcanza el umbral ilustrativo.' : 'El puntaje está bajo el umbral ilustrativo.';
  };
  app.addEventListener('change', event => {
    if (event.target.matches('.checklist-row input[type="radio"]')) updateScore();
    if (event.target.matches('[data-evidence-input]')) {
      const file = event.target.files?.[0];
      app.querySelector('[data-file-name]').textContent = file ? `${file.name} · solo en esta vista` : 'No se ha seleccionado un archivo';
    }
  });
  updateScore();
  setRole(roleSelect.value);
})();
