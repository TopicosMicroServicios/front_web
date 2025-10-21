const ApiService = {
  async login(registroAcademico, contrasena) {
    const url = `${ApiConstants.authBaseUrl}${ApiConstants.loginEndpoint}`;
    try {
      const resp = await fetch(url, {
        method: 'POST',
        headers: ApiConstants.jsonHeaders,
        body: JSON.stringify({ registro_academico: registroAcademico, contrasena })
      });
      const text = await resp.text();
      if (resp.ok) {
        return JSON.parse(text);
      } else {
        // Return error details to the caller so the UI can show them
        return { error: text, status: resp.status };
      }
    } catch (e) {
      console.error('Error en login:', e);
      return { error: String(e) };
    }
  },

  async getEstudianteData(token) {
    try {
      const url = `${ApiConstants.authBaseUrl}${ApiConstants.userDataEndpoint}`;
      const resp = await fetch(url, { headers: { 'accept': 'application/json', 'Authorization': `Bearer ${token}` } });
      if (resp.ok) {
        const data = await resp.json();
        return data;
      } else {
        console.error('Error al obtener datos del estudiante:', resp.status);
        return null;
      }
    } catch (e) {
      console.error('Error al obtener datos del estudiante:', e);
      return null;
    }
  },

  async getGruposDisponibles(registroAcademico, codigoPeriodo) {
    try {
      // Endpoint de grupos disponibles en 8001
      const url = `${ApiConstants.gruposBaseUrl}${ApiConstants.gruposDisponiblesEndpoint}/${registroAcademico}/disponibles?codigo_periodo=${encodeURIComponent(codigoPeriodo)}`;
      const resp = await fetch(url, { headers: ApiConstants.jsonHeaders });
      if (resp.ok) {
        return await resp.json();
      } else {
        console.error('Error al obtener grupos disponibles:', resp.status);
        return null;
      }
    } catch (e) {
      console.error('Error al obtener grupos disponibles:', e);
      return null;
    }
  },

  async realizarInscripcionAsync(inscripcionRequest) {
    try {
      // Según el ejemplo, la API espera un array de objetos de inscripción
      const url = `${ApiConstants.inscripcionesBaseUrl}${ApiConstants.inscripcionesEndpoint}`;
      const resp = await fetch(url, {
        method: 'POST',
        headers: ApiConstants.jsonHeaders,
        body: JSON.stringify(inscripcionRequest)
      });
      if (resp.ok || resp.status === 201 || resp.status === 202) {
        return await resp.json();
      } else {
        console.error('Error al realizar inscripción asíncrona:', resp.status);
        return null;
      }
    } catch (e) {
      console.error('Error al realizar inscripción asíncrona:', e);
      return null;
    }
  },

  async verificarEstadoTareas(taskIds) {
    try {
      const url = `${ApiConstants.inscripcionesBaseUrl}${ApiConstants.taskStatusEndpoint}`;
      const resp = await fetch(url, {
        method: 'POST',
        headers: ApiConstants.jsonHeaders,
        body: JSON.stringify(taskIds)
      });
      if (resp.ok) {
        return await resp.json();
      } else {
        console.error('Error al verificar estado de tareas:', resp.status);
        return null;
      }
    } catch (e) {
      console.error('Error al verificar estado de tareas:', e);
      return null;
    }
  }
};
