# Login Estudiante (UI)

Página estática simple (Tailwind) que muestra un formulario de login para estudiantes y obtiene los datos usando los endpoints:

- POST http://localhost:8000/auth/login-estudiante
  - Body JSON: { "registro_academico": "RA0001", "contrasena": "1234567" }
  - Respuesta esperada: { "access_token": "...", "token_type": "bearer" }

- GET http://localhost:8000/auth/me
  - Header Authorization: Bearer <token>
  - Respuesta esperada: información del estudiante

Cómo probar:

1. Servir la carpeta con un servidor estático (por ejemplo, Python):

```powershell
# desde c:\Users\xmrpa\Desktop\microservicios\web
python -m http.server 8001
```

2. Abrir http://localhost:8001 en el navegador.

Después de iniciar sesión en la página principal (`index.html`) serás redirigido a `home.html`, donde se mostrarán tus datos y tendrás un botón "Inscribir materias" que lleva a `enroll.html` (placeholder).

Inscripción de materias (UI):
- En `enroll.html` ingresa el código de periodo (por ejemplo `2025-1`) y haz clic en "Buscar grupos".
- Selecciona los grupos que quieras y haz clic en "Inscribir seleccionados".
- La UI enviará la solicitud asíncrona y, si el backend devuelve taskId(s), hará un polling para mostrar el estado de las tareas.

Notas:
- Si el backend está corriendo en http://localhost:8000, asegúrate que permita CORS desde el origen donde sirves la UI (por ejemplo http://localhost:8001). Si ves errores de CORS, habilita CORS en el backend o sirve los archivos desde el mismo origen.
- Esta UI almacena el token en localStorage; para producción considera usar cookies HttpOnly y medidas de seguridad adicionales.
