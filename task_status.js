// task_status.js
// Lee los parámetros de la URL para obtener los taskIds y muestra el estado de cada inscripción

async function getTaskStatuses(taskIds) {
  const resp = await fetch('http://localhost:8003/api/v1/queue/tasks/status/multiple', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'accept': 'application/json' },
    body: JSON.stringify(taskIds)
  });
  return resp.ok ? await resp.json() : null;
}

function getTaskIdsFromUrl() {
  const params = new URLSearchParams(window.location.search);
  const ids = params.get('tasks');
  if(!ids) return [];
  return ids.split(',');
}

async function renderTaskStatus() {
  const taskIds = getTaskIdsFromUrl();
  const resumenDiv = document.getElementById('resumenInscripcion');
  const detalleDiv = document.getElementById('detalleInscripciones');
  const progressBar = document.getElementById('progressBar');
  const progressText = document.getElementById('progressText');
  if(taskIds.length === 0) {
    resumenDiv.innerHTML = '<div class="text-danger">No se especificaron tareas para mostrar.</div>';
    return;
  }
  resumenDiv.innerHTML = '<div class="text-primary"><i class="fas fa-spinner fa-spin"></i> Consultando estado de inscripción...</div>';
  let polling = true;
  async function pollStatus(){
    const statuses = await getTaskStatuses(taskIds);
    if(!statuses || !Array.isArray(statuses)){
      resumenDiv.innerHTML = '<div class="text-warning">No fue posible obtener el estado de las tareas.</div>';
      return;
    }
    const pending = statuses.some(s => s.status === 'PENDING');
    // Resumen
    const total = statuses.length;
    const inscritas = statuses.filter(s => s.status === 'SUCCESS' && (s.result?.status !== 'ERROR')).length;
    const fallidas = statuses.filter(s => s.status === 'SUCCESS' && (s.result?.status === 'ERROR')).length;
    resumenDiv.innerHTML = `
      <div class="d-flex align-items-center mb-3">
        <span class="icon me-3"><i class="fas fa-check-circle"></i></span>
        <div>
          <div class="fw-bold fs-5">${pending ? 'Procesando...' : 'Proceso Completado'}</div>
          <div class="text-muted small">${pending ? 'Procesando inscripciones, espera unos segundos...' : 'Proceso completado con algunas observaciones'}</div>
        </div>
      </div>
      <div class="d-flex justify-content-between mb-2">
        <div class="res-item flex-fill mx-1">
          <div class="label"><i class="fas fa-check-circle text-success me-1"></i> Inscritas</div>
          <div class="value text-success">${inscritas}</div>
        </div>
        <div class="res-item flex-fill mx-1">
          <div class="label"><i class="fas fa-times-circle text-danger me-1"></i> Fallidas</div>
          <div class="value text-danger">${fallidas}</div>
        </div>
        <div class="res-item flex-fill mx-1">
          <div class="label"><i class="fas fa-list text-primary me-1"></i> Total</div>
          <div class="value text-primary">${total}</div>
        </div>
      </div>
    `;
    // Progreso
    const percent = Math.round((inscritas + fallidas) / total * 100);
    progressBar.style.width = percent + '%';
    progressBar.textContent = percent + '%';
    progressText.textContent = `${inscritas + fallidas} de ${total} inscripciones procesadas`;
    // Detalle
    detalleDiv.innerHTML = '';
    statuses.forEach(s => {
      const meta = s.meta || s.result || {};
      const statusError = s.result?.status === 'ERROR';
      const statusClass = statusError ? 'fallida' : 'inscrita';
      const icon = statusError ? '<i class="fas fa-times-circle text-danger"></i>' : '<i class="fas fa-check-circle text-success"></i>';
      const statusLabel = statusError ? 'Fallida' : 'Inscrita';
      const grupo = meta.grupo || s.task_id;
      let msg = meta.message || '';
      let errorMsg = meta.error || '';
      // Mensaje especial para cupos
      if(statusError && errorMsg.toLowerCase().includes('no tiene cupo disponible')){
        msg = `<span class='fw-bold text-danger'><i class='fas fa-exclamation-circle me-1'></i>Sin cupo disponible</span><br>${msg}`;
      }
      // Mensaje especial para choque de horarios
      if(statusError && errorMsg.toLowerCase().includes('conflicto de horarios')){
        msg = `<span class='fw-bold text-danger'><i class='fas fa-exclamation-triangle me-1'></i>Conflicto de horarios</span><br>${msg}`;
      }
      const detalle = document.createElement('div');
      detalle.className = `detalle-card p-3 mb-2 ${statusClass}`;
      detalle.innerHTML = `
        <div class="d-flex align-items-center mb-2">
          <span class="me-2" style="font-size:1.3rem">${icon}</span>
          <span class="detalle-header">${grupo}</span>
          <span class="badge ms-2 ${statusError ? 'bg-danger' : 'bg-success'} detalle-status">${statusLabel}</span>
        </div>
        <div class="small text-muted">${msg}</div>
        ${errorMsg && (!msg.includes(errorMsg)) ? `<div class='small text-danger mt-1'><i class='fas fa-info-circle me-1'></i>${errorMsg}</div>` : ''}
      `;
      detalleDiv.appendChild(detalle);
    });
    if(pending){
      setTimeout(pollStatus, 2000);
    }
  }
  pollStatus();
}

window.addEventListener('load', renderTaskStatus);
