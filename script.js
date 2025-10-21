function showAlert(message, type = 'danger'){
  const placeholder = document.getElementById('alertPlaceholder');
  const color = type === 'success' ? 'green' : (type === 'secondary' ? 'gray' : 'red');
  placeholder.innerHTML = `
    <div class="flex items-start gap-3 rounded-md bg-${color}-50 border border-${color}-200 p-3">
      <div class="text-${color}-700 text-sm">${message}</div>
      <button id="_alert_close" class="ml-auto text-${color}-500 hover:text-${color}-700">✕</button>
    </div>
  `;
  const btn = document.getElementById('_alert_close');
  if(btn) btn.addEventListener('click', ()=> placeholder.innerHTML = '');
}


function showStudent(data){
  document.getElementById('s_registro').textContent = data.registro_academico || '';
  document.getElementById('s_nombre').textContent = data.nombre || '';
  document.getElementById('s_correo').textContent = data.correo || '';
  document.getElementById('s_estado').textContent = data.estado_academico || '';
  document.getElementById('s_carrera').textContent = data.codigo_carrera || '';
  document.getElementById('studentCard').classList.remove('hidden');
}

function hideStudent(){
  document.getElementById('studentCard').classList.add('hidden');
}

const loginFormEl = document.getElementById('loginForm');
if(loginFormEl){
  loginFormEl.addEventListener('submit', async (e) =>{
  e.preventDefault();
  const registro = document.getElementById('registro').value.trim();
  const contrasena = document.getElementById('contrasena').value;
  try{
    document.getElementById('btnLogin').disabled = true;
    console.log('[login] Enviando login para', registro);
    const loginResp = await ApiService.login(registro, contrasena);
    console.log('[login] respuesta', loginResp);
    if(!loginResp){
      throw new Error('Login fallido (sin respuesta del servidor)');
    }
    if(loginResp.error){
      // show server-provided error
      const parsed = (()=>{ try { return JSON.parse(loginResp.error); } catch(e){ return loginResp.error; } })();
      const msg = parsed.message || parsed.detail || String(parsed);
      // show full response in alert for debugging
  showAlert(`<i class='fas fa-exclamation-circle mr-2'></i>${msg} <br><span class='text-xs text-gray-500'>${JSON.stringify(loginResp)}</span>`, 'danger');
      console.error('[login] error server detail:', loginResp);
      return;
    }
    if(!loginResp.access_token) throw new Error('Login: access_token no recibido');
    const token = loginResp.access_token;
    StorageService.saveToken(token);
    StorageService.saveRegistroAcademico(registro);
    // redirigir al home donde se obtendrán y mostrarán los datos
    window.location.href = 'home.html';
  }catch(err){
    showAlert(err.message || 'Error');
    hideStudent();
  }finally{
    document.getElementById('btnLogin').disabled = false;
  }
  });
}

// Mostrar/ocultar contraseña
document.addEventListener('DOMContentLoaded', ()=>{
  const togglePassword = document.getElementById('togglePassword');
  const passwordInput = document.getElementById('contrasena');
  if(togglePassword && passwordInput){
    togglePassword.addEventListener('click', ()=>{
      const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
      passwordInput.setAttribute('type', type);
      togglePassword.innerHTML = `<i class="fas fa-eye${type === 'password' ? '' : '-slash'}"></i>`;
    });
  }
});

const btnLogoutEl = document.getElementById('btnLogout');
if(btnLogoutEl){
  btnLogoutEl.addEventListener('click', ()=>{
    StorageService.clearAll();
    hideStudent();
    showAlert('<i class="fas fa-sign-out-alt mr-2"></i>Sesión cerrada', 'secondary');
    window.location.href = 'index.html';
  });
}

// Auto-fill if token exists
window.addEventListener('load', async ()=>{
  const token = StorageService.getToken();
  if(token){
    try{
      const me = await ApiService.getEstudianteData(token);
      if(me) showStudent(me);
    }catch(err){
      console.warn('auto-me failed', err);
      StorageService.clearAll();
    }
  }
});