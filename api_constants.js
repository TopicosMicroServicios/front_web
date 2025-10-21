// Constantes de API para la UI web
const ApiConstants = {
  // Auth (mantener en el puerto donde está tu servicio de auth)
  authBaseUrl: 'http://localhost:8000',
  loginEndpoint: '/auth/login-estudiante',
  userDataEndpoint: '/auth/me',

  // Inscripciones (API que compartiste)
  inscripcionesBaseUrl: 'http://localhost:8003/api/v1',
  inscripcionesEndpoint: '/inscripciones/',
  // endpoint para inscripciones asíncronas (ajustable si tu API difiere)
  inscripcionesAsyncEndpoint: '/inscripciones/async',

  // Endpoint para verificar estado de múltiples tareas (según ejemplo)
  taskStatusEndpoint: '/queue/tasks/status/multiple',

  // Grupos disponibles API (puerto 8001)
  gruposBaseUrl: 'http://localhost:8001',
  gruposDisponiblesEndpoint: '/grupos/estudiante',

  jsonHeaders: { 'Content-Type': 'application/json', 'accept': 'application/json' },
  requestTimeoutMs: 15000,
};
