const InscripcionesService = {
  async eliminarGrupoDeInscripcion(codigoInscripcion, codigoGrupo) {
    try {
      const url = `${ApiConstants.inscripcionesBaseUrl}${ApiConstants.inscripcionesEndpoint}${codigoInscripcion}/grupos/${codigoGrupo}`;
      console.log('[InscripcionesService] DELETE', url);
      const resp = await fetch(url, { method: 'DELETE', headers: ApiConstants.jsonHeaders });
      const text = await resp.text();
      console.log('[InscripcionesService] Response:', resp.status, text);
      if (resp.ok) {
        const data = JSON.parse(text);
        if (data.status === 'SUCCESS') return true;
        throw new Error(data.error || 'Error desconocido al eliminar grupo');
      } else {
        throw new Error(`Error HTTP ${resp.status}: ${text}`);
      }
    } catch (e) {
      console.error('[InscripcionesService] Exception:', e);
      throw e;
    }
  }
};
