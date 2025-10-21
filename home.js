function requireToken(){
  const token = StorageService.getToken();
  if(!token) {
    window.location.href = 'index.html';
    return null;
  }
  return token;
}

window.addEventListener('load', async ()=>{
  const token = requireToken();
  if(!token) return;
  try{
    const me = await ApiService.getEstudianteData(token);
    if(me){
  document.getElementById('h_registro').textContent = me.registro_academico || '';
  document.getElementById('h_nombre').textContent = me.nombre || '';
  document.getElementById('h_correo').textContent = me.correo || '';
  document.getElementById('h_estado').textContent = me.estado_academico || '';
  document.getElementById('h_carrera').textContent = me.codigo_carrera || '';
  // Si tienes más datos, puedes mostrarlos aquí
    } else {
      // mostrar error y permitir reintento
      const ph = document.getElementById('alertPlaceholder');
      if(ph) ph.innerHTML = `<div class="text-red-600">No se pudieron obtener los datos del estudiante. <button id=\"retryBtn\" class=\"ml-2 text-sm underline\">Reintentar</button> <button id=\"forceLogout\" class=\"ml-2 text-sm underline\">Cerrar sesión</button></div>`;
      const r = document.getElementById('retryBtn');
      if(r) r.addEventListener('click', ()=> window.location.reload());
      const f = document.getElementById('forceLogout');
      if(f) f.addEventListener('click', ()=>{ StorageService.clearAll(); window.location.href = 'index.html'; });
    }
  }catch(err){
    console.error(err);
    const ph = document.getElementById('alertPlaceholder');
    if(ph) ph.innerHTML = `<div class="text-red-600">Error obteniendo datos: ${String(err)} <button id=\"retryBtn2\" class=\"ml-2 text-sm underline\">Reintentar</button> <button id=\"forceLogout2\" class=\"ml-2 text-sm underline\">Cerrar sesión</button></div>`;
    const r2 = document.getElementById('retryBtn2');
    if(r2) r2.addEventListener('click', ()=> window.location.reload());
    const f2 = document.getElementById('forceLogout2');
    if(f2) f2.addEventListener('click', ()=>{ StorageService.clearAll(); window.location.href = 'index.html'; });
  }
});

document.addEventListener('DOMContentLoaded', ()=>{
  const btnLogout = document.getElementById('btnLogout');
  if(btnLogout){
    btnLogout.addEventListener('click', ()=>{
      StorageService.clearAll();
      window.location.href = 'index.html';
    });
  }
});

// no hay btnEnroll en esta versión, los links en la UI manejan la navegación
