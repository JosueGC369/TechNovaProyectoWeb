const HTML = `
  <div class="sidebar__marca">
    <a class="marca marca--clara" href="/app.html" data-inicio aria-label="ReportaMX, inicio">
      <span class="marca__icono" aria-hidden="true"><img src="/img/logo.svg" alt=""></span>
      <span class="marca__texto">
        <span class="marca__nombre">ReportaMX</span>
        <span class="marca__sub">TechNova</span>
      </span>
    </a>
  </div>

  <nav class="sidebar__grupo" aria-label="Principal">
    <span class="sidebar__titulo">Principal</span>

    <a class="sidebar__enlace" href="/app.html" hidden data-roles="ciudadano" data-pagina="resumen">
      <svg class="sidebar__icono" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <rect x="3.5" y="3.5" width="7" height="7" rx="1.6" stroke="currentColor" stroke-width="1.8"/>
        <rect x="13.5" y="3.5" width="7" height="7" rx="1.6" stroke="currentColor" stroke-width="1.8"/>
        <rect x="3.5" y="13.5" width="7" height="7" rx="1.6" stroke="currentColor" stroke-width="1.8"/>
        <rect x="13.5" y="13.5" width="7" height="7" rx="1.6" stroke="currentColor" stroke-width="1.8"/>
      </svg>
      Resumen
    </a>

    <a class="sidebar__enlace" href="/admin.html" hidden data-roles="supervisor admin" data-pagina="admin">
      <svg class="sidebar__icono" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M3.5 12.5h4l2 3h5l2-3h4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M5.5 5.5h13l2 7v5a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 17.5v-5l2-7Z" stroke="currentColor" stroke-width="1.8"/>
      </svg>
      Bandeja operativa
    </a>

    <a class="sidebar__enlace" href="/mapa.html" data-pagina="mapa">
      <svg class="sidebar__icono" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M12 21s6.5-4.8 6.5-10.2a6.5 6.5 0 1 0-13 0C5.5 16.2 12 21 12 21Z" stroke="currentColor" stroke-width="1.8"/>
        <circle cx="12" cy="10.6" r="2.2" stroke="currentColor" stroke-width="1.8"/>
      </svg>
      Mapa de colonia
    </a>

    <a class="sidebar__enlace" href="/mis-reportes.html" hidden data-roles="ciudadano" data-pagina="mis-reportes">
      <svg class="sidebar__icono" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M7 3.5h7l4 4V20a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 6 20V5a1.5 1.5 0 0 1 1-1.5Z" stroke="currentColor" stroke-width="1.8"/>
        <path d="M14 3.5V8h4M9 12h6M9 16h4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
      </svg>
      Mis reportes
    </a>

    <a class="sidebar__enlace" href="/reporte-nuevo.html" hidden data-roles="ciudadano" data-pagina="reporte-nuevo">
      <svg class="sidebar__icono" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="8.5" stroke="currentColor" stroke-width="1.8"/>
        <path d="M12 8v8M8 12h8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
      </svg>
      Crear reporte
    </a>
  </nav>

  <nav class="sidebar__grupo" hidden data-roles="supervisor admin" aria-label="Gestión">
    <span class="sidebar__titulo">Gestión</span>

    <a class="sidebar__enlace" href="/admin-metricas.html" hidden data-roles="supervisor admin" data-pagina="admin-metricas">
      <svg class="sidebar__icono" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
      </svg>
      Métricas
    </a>
  </nav>

  <nav class="sidebar__grupo" hidden data-roles="admin" aria-label="Administración">
    <span class="sidebar__titulo">Administración</span>
    <a class="sidebar__enlace" href="/admin-supervisores.html" data-pagina="admin-supervisores">
      <span class="sidebar__icono" aria-hidden="true">＋</span>
      Crear supervisor
    </a>
  </nav>
  <nav class="sidebar__grupo" aria-label="Cuenta">
    <span class="sidebar__titulo">Cuenta</span>

    <a class="sidebar__enlace" href="/notificaciones.html" data-pagina="notificaciones">
      <svg class="sidebar__icono" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M18 8.5a6 6 0 1 0-12 0c0 7-2.5 7-2.5 7h17S18 15.5 18 8.5Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>
        <path d="M10 19.5a2.2 2.2 0 0 0 4 0" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
      </svg>
      Notificaciones
      <span class="badge badge--ambar" data-contador-notificaciones hidden></span>
    </a>

  </nav>
`;

const sidebar = document.getElementById('sidebar');

if (sidebar && !sidebar.dataset.renderizado) {
  sidebar.dataset.renderizado = '1';
  sidebar.innerHTML = HTML;
}
