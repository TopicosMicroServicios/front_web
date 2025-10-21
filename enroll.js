// Lógica de inscripción adaptada a la API real

function renderCurrentInscriptions(data){
  const container = document.getElementById('currentInscriptions');
  container.innerHTML = '';
  if(!data || !data.inscripciones || data.inscripciones.length === 0){
    container.innerHTML = '<div class="text-muted">No tiene inscripciones actualmente.</div>';
    return;
  }
  data.inscripciones.forEach(insc => {
    const col = document.createElement('div');
    col.className = 'col-md-6';
    const card = document.createElement('div');
    card.className = 'card h-100 border-primary';
    card.innerHTML = `
      <div class="card-header bg-primary text-white">
        <div class="d-flex justify-content-between align-items-center">
          <span><i class="fas fa-file-alt me-2"></i>Inscripción: <strong>${insc.codigo_inscripcion}</strong></span>
          <span class="badge bg-light text-primary">Periodo: ${insc.codigo_periodo}</span>
        </div>
      </div>
      <div class="card-body">
        ${(insc.detalles || []).map((det, idx) => {
          const g = det.grupo || {};
          const materia = g.materia || {};
          const docente = g.docente || {};
          const horario = g.horario || {};
          const detalleId = `del-btn-${insc.codigo_inscripcion}-${g.codigo_grupo}-${idx}`;
          return `
            <div class="mb-3 p-2 border rounded bg-light d-flex justify-content-between align-items-center">
              <div>
                <div class="fw-bold text-primary">${materia.sigla || g.sigla_materia || ''} - ${materia.nombre || ''}</div>
                <div class="small text-muted">Grupo: <span class="fw-semibold">${g.codigo_grupo || ''}</span></div>
                <div class="small text-muted">Docente: ${docente.nombre || ''} ${docente.apellido || ''}</div>
                <div class="small text-muted">Horario: ${horario.dias_semana?.join(', ') || ''} ${horario.hora_inicio || ''}-${horario.hora_fin || ''}</div>
                <div class="small text-muted">Cupos: ${g.cupos_disponibles ?? 'N/A'} / ${g.cupo ?? 'N/A'}</div>
              </div>
              <button type="button" class="btn btn-outline-danger btn-sm ms-3" id="${detalleId}"><i class="fas fa-trash"></i> Eliminar</button>
            </div>
          `;
        }).join('')}
      </div>
    `;
    col.appendChild(card);
    container.appendChild(col);

    // Agregar listeners a los botones de eliminar
    (insc.detalles || []).forEach((det, idx) => {
      const g = det.grupo || {};
      const detalleId = `del-btn-${insc.codigo_inscripcion}-${g.codigo_grupo}-${idx}`;
      const btn = card.querySelector(`#${detalleId}`);
      if(btn){
        btn.addEventListener('click', async ()=>{
          if(!confirm(`¿Eliminar la materia y grupo ${g.codigo_grupo}?`)) return;
          btn.disabled = true;
          try{
            await InscripcionesService.eliminarGrupoDeInscripcion(insc.codigo_inscripcion, g.codigo_grupo);
            btn.closest('.mb-3').remove();
          }catch(e){
            alert('Error al eliminar: ' + e.message);
            btn.disabled = false;
          }
        });
      }
    });
  });
}
// Botón cerrar sesión
document.addEventListener('DOMContentLoaded', ()=>{
  const btnLogout = document.getElementById('btnLogout');
  if(btnLogout){
    btnLogout.addEventListener('click', ()=>{
      StorageService.clearAll();
      window.location.href = 'index.html';
    });
  }
});
// ...existing code...

let periodoAcademico = null;

async function obtenerPeriodoAcademicoActivo(){
  try{
    const resp = await fetch('http://localhost:8003/api/v1/periodos/', { headers: { 'accept': 'application/json' } });
    if(!resp.ok) return null;
    const periodos = await resp.json();
    const hoy = new Date();
    // Buscar periodo ACTIVO y en rango de fecha
    const activo = periodos.find(p => {
      const ini = new Date(p.fecha_inicio);
      const fin = new Date(p.fecha_fin);
      return p.estado === 'ACTIVO' && hoy >= ini && hoy <= fin;
    });
    return activo ? activo.codigo_periodo : null;
  }catch(e){
    console.error('Error obteniendo periodo académico:', e);
    return null;
  }
}

async function loadCurrentInscriptions(){
  const registro = StorageService.getRegistroAcademico();
  if(!registro){
    document.getElementById('currentInscriptions').innerHTML = '<div class="text-sm text-danger">Registro académico no encontrado. Inicia sesión nuevamente.</div>';
    document.getElementById('availableGroups').innerHTML = '';
    return;
  }
  document.getElementById('currentInscriptions').innerHTML = '<div class="flex items-center gap-2 text-primary"><i class="fas fa-spinner fa-spin"></i> Cargando inscripciones...</div>';
  document.getElementById('availableGroups').innerHTML = '<div class="flex items-center gap-2 text-success"><i class="fas fa-spinner fa-spin"></i> Cargando grupos...</div>';
  // Si no tenemos periodo, obtenerlo
  if(!periodoAcademico){
    periodoAcademico = await obtenerPeriodoAcademicoActivo();
  }
  const periodo = periodoAcademico || '1-2025';
  let inscError = false;
  let gruposError = false;
  try{
    // Cargar inscripciones actuales
    const respActual = await fetch(`${ApiConstants.inscripcionesBaseUrl}${ApiConstants.inscripcionesEndpoint}estudiante/${registro}`, { headers: ApiConstants.jsonHeaders });
    const actualJson = respActual.ok ? await respActual.json() : null;
    renderCurrentInscriptions(actualJson);
    if(!actualJson) inscError = true;
  }catch(e){
    console.error('Error cargando inscripciones:', e);
    document.getElementById('currentInscriptions').innerHTML = '<div class="text-sm text-danger">Error cargando inscripciones.</div>';
    inscError = true;
  }
  // Cargar grupos disponibles solo si la sección de inscripción está visible
  if(!document.getElementById('sectionEnroll').classList.contains('d-none')){
    try{
      const respIns = await ApiService.getGruposDisponibles(registro, periodo);
      renderAvailableGroups(respIns);
      if(!respIns) gruposError = true;
    }catch(e){
      console.error('Error cargando grupos disponibles:', e);
      document.getElementById('availableGroups').innerHTML = '<div class="text-sm text-danger">Error cargando grupos disponibles.</div>';
      gruposError = true;
    }
  }else{
    document.getElementById('availableGroups').innerHTML = '';
  }
}

function renderAvailableGroups(data){
  window._gruposDisponiblesCache = data.grupos_disponibles;
  const container = document.getElementById('availableGroups');
  container.innerHTML = '';
  if(!data || !data.grupos_disponibles || data.grupos_disponibles.length === 0){
    container.innerHTML = '<div class="text-muted">No hay grupos disponibles para inscripción.</div>';
    return;
  }
  data.grupos_disponibles.forEach(grupo => {
    // Materia
    const materiaSigla = grupo.sigla_materia || '';
    const materiaNombre = grupo.nombre_materia || '';
    // Docente
    const docenteNombre = grupo.docente?.nombre || '';
    // Aula
    const aula = grupo.aula?.descripcion || grupo.aula?.ubicacion || grupo.aula?.codigo || 'N/A';
    // Horario y días
    const horario = grupo.horario || {};
    let dias = '';
    if(horario.dias) {
      if(Array.isArray(horario.dias)) dias = horario.dias.join(', ');
      else if(typeof horario.dias === 'string') dias = horario.dias;
    }
    const horaInicio = horario.hora_inicio || '';
    const horaFin = horario.hora_fin || '';
    // Cupos disponibles
    let cuposDisponibles = grupo.cupos_disponibles;
    if(typeof cuposDisponibles === 'number') {
      cuposDisponibles = cuposDisponibles;
    } else if(typeof cuposDisponibles === 'string') {
      if(cuposDisponibles.toLowerCase() === 'ilimitado') {
        cuposDisponibles = 0;
      } else if(!isNaN(parseInt(cuposDisponibles))) {
        cuposDisponibles = parseInt(cuposDisponibles);
      } else {
        cuposDisponibles = 0;
      }
    } else {
      cuposDisponibles = 0;
    }
    // Render
    const col = document.createElement('div');
    col.className = 'col-md-6';
    const card = document.createElement('div');
    card.className = 'card h-100 border-success';
    card.innerHTML = `
      <div class="card-header bg-success text-white">
        <div class="d-flex justify-content-between align-items-center">
          <span><i class="fas fa-users me-2"></i>Grupo: <strong>${grupo.codigo_grupo || ''}</strong></span>
          <span class="badge bg-light text-success">Periodo: ${data.periodo || ''}</span>
        </div>
      </div>
      <div class="card-body">
        <div class="fw-bold mb-1">${materiaSigla} - ${materiaNombre}</div>
        <div class="small"><span class="text-muted">Código grupo:</span> <span class="fw-semibold">${grupo.codigo_grupo || ''}</span></div>
        <div class="small"><span class="text-muted">Aula:</span> <span class="fw-semibold">${aula}</span></div>
        <div class="small"><span class="text-muted">Docente:</span> ${docenteNombre}</div>
        <div class="small"><span class="text-muted">Días:</span> ${dias}</div>
        <div class="small"><span class="text-muted">Horario:</span> ${horaInicio} - ${horaFin}</div>
        <div class="small"><span class="text-muted">Cupos disponibles:</span> <span class="fw-bold text-success">${cuposDisponibles}</span></div>
      </div>
      <div class="card-footer bg-light">
        <input type="checkbox" class="form-check-input avail-checkbox" data-codigo="${grupo.codigo_grupo || ''}" ${grupo.puede_inscribir ? '' : 'disabled'} /> Seleccionar
      </div>
    `;
    col.appendChild(card);
    container.appendChild(col);
  });
}

// Al cargar la página, mostrar inscripciones actuales
window.addEventListener('load', ()=>{
  // Tabs: decide sección por query param ?mode=view|enroll
  const urlParams = new URLSearchParams(window.location.search);
  const mode = urlParams.get('mode') || 'view';
  const tabView = document.getElementById('tabView');
  const tabEnroll = document.getElementById('tabEnroll');
  const sectionView = document.getElementById('sectionView');
  const sectionEnroll = document.getElementById('sectionEnroll');

  function showView(){
    sectionView.classList.remove('d-none');
    sectionEnroll.classList.add('d-none');
    tabView.classList.add('active');
    tabEnroll.classList.remove('active');
    loadCurrentInscriptions();
  }

  function showEnroll(){
    sectionView.classList.add('d-none');
    sectionEnroll.classList.remove('d-none');
    tabEnroll.classList.add('active');
    tabView.classList.remove('active');
    loadCurrentInscriptions(); // also loads available groups when enroll visible
  }

  tabView.addEventListener('click', showView);
  tabEnroll.addEventListener('click', showEnroll);

  if(mode === 'enroll') showEnroll(); else showView();
});

document.getElementById('btnInscribir').addEventListener('click', async ()=>{
  const registro = StorageService.getRegistroAcademico();
  if(!registro){
    alert('No se encontró registro académico. Vuelve al inicio y entra de nuevo.');
    window.location.href = 'index.html';
    return;
  }
  // obtener grupos seleccionados de la lista de disponibles
  const selected = Array.from(document.querySelectorAll('.avail-checkbox:checked')).map(i => i.getAttribute('data-codigo'));
  if(selected.length === 0){
    alert('Selecciona al menos un grupo.');
    return;
  }
  // Validar que no se inscriba la misma materia en diferentes grupos
  const gruposDisponibles = window._gruposDisponiblesCache || [];
  const gruposSeleccionados = gruposDisponibles.filter(g => selected.includes(g.codigo_grupo));
  const materias = {};
  let materiaDuplicada = null;
  gruposSeleccionados.forEach(g => {
    const sigla = g.sigla_materia;
    if(sigla){
      if(materias[sigla]) materiaDuplicada = sigla;
      materias[sigla] = true;
    }
  });
  if(materiaDuplicada){
    alert(`No puedes inscribir la misma materia (${materiaDuplicada}) en diferentes grupos.`);
    return;
  }
  // Validar choques de horarios
  function horarioToStr(h){
    if(!h) return '';
    const dias = Array.isArray(h.dias) ? h.dias.join(',') : (h.dias || '');
    return `${dias} ${h.hora_inicio || ''}-${h.hora_fin || ''}`;
  }
  let choque = false;
  for(let i=0; i<gruposSeleccionados.length; ++i){
    for(let j=i+1; j<gruposSeleccionados.length; ++j){
      const h1 = gruposSeleccionados[i].horario;
      const h2 = gruposSeleccionados[j].horario;
      if(h1 && h2 && horarioToStr(h1) === horarioToStr(h2)){
        choque = true;
      }
    }
  }
  if(choque){
    alert('No puedes inscribir grupos con el mismo horario. Verifica los días y horas seleccionados.');
    return;
  }
  // Usar periodo académico detectado
  const periodo = periodoAcademico || '1-2025';
  const payload = {
    registro_academico: registro,
    codigo_periodo: periodo,
    grupos: selected
  };
  document.getElementById('taskStatus').innerHTML = '<div class="text-sm text-gray-700">Enviando solicitud de inscripción...</div>';
  // Usar endpoint async-by-groups
  const resp = await fetch('http://localhost:8003/api/v1/queue/inscripciones/async-by-groups', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'accept': 'application/json' },
    body: JSON.stringify(payload)
  });
  const respJson = resp.ok ? await resp.json() : null;
  if(!respJson){
    document.getElementById('taskStatus').innerHTML = '<div class="text-danger">Error al iniciar la inscripción.</div>';
    return;
  }
  // Extraer task ids de group_tasks
  const groupTasks = respJson.group_tasks || [];
  const taskIds = groupTasks.map(gt => gt.task_id).filter(id => id);
  if(taskIds.length === 0){
    document.getElementById('taskStatus').innerHTML = '<div class="text-warning">Inscripción iniciada, pero no se devolvieron taskIds para seguimiento.</div>';
    return;
  }
  // Redirigir a la vista de estado de inscripción con los taskIds
  window.location.href = `task_status.html?tasks=${encodeURIComponent(taskIds.join(','))}`;
});
