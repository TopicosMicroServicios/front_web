const StorageService = {
  _tokenKey: 'access_token',
  _registroKey: 'registro_academico',

  saveToken(token) {
    try {
      localStorage.setItem(this._tokenKey, token);
      return true;
    } catch (e) {
      console.error('Error al guardar token', e);
      return false;
    }
  },

  getToken() {
    try {
      return localStorage.getItem(this._tokenKey);
    } catch (e) {
      console.error('Error al obtener token', e);
      return null;
    }
  },

  saveRegistroAcademico(registro) {
    try {
      localStorage.setItem(this._registroKey, registro);
      return true;
    } catch (e) {
      console.error('Error al guardar registro', e);
      return false;
    }
  },

  getRegistroAcademico() {
    try {
      return localStorage.getItem(this._registroKey);
    } catch (e) {
      console.error('Error al obtener registro', e);
      return null;
    }
  },

  clearAll() {
    try {
      localStorage.removeItem(this._tokenKey);
      localStorage.removeItem(this._registroKey);
      return true;
    } catch (e) {
      console.error('Error al limpiar storage', e);
      return false;
    }
  },

  hasValidSession() {
    const t = this.getToken();
    return t !== null && t !== undefined && t.length > 0;
  }
};
