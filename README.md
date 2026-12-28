# ERP LUDAFA

Etapa 1 · Backend local en Windows con Python 3.14, FastAPI, SQLAlchemy 2.0 y Psycopg 3.

## Instalación desde PowerShell

Desde la raíz del repositorio, en una instalación nueva, ejecutar una vez

```powershell
Set-Location backend
py -3.14 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
if (!(Test-Path .env)) { Copy-Item .env.example .env }
```

Completar backend/.env localmente con DB_HOST, DB_PORT, DB_NAME, DB_USER y DB_PASSWORD de una base PostgreSQL de desarrollo existente. El puerto predeterminado es 5432. Las variables del proceso tienen prioridad. Mantener .env fuera de Git y reiniciar el servidor al cambiar valores.

## Ejecución desde backend

```powershell
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Abrir http://127.0.0.1:8000/docs o comprobar desde otra consola

```powershell
curl.exe -i http://127.0.0.1:8000/health
curl.exe -i http://127.0.0.1:8000/health/db
```

Ambos devuelven HTTP 200 y {"status":"ok"} cuando funcionan. El segundo ejecuta SELECT 1 y responde HTTP 503 con {"status":"unavailable"} si falta configuración o falla la conexión. Revisar variables, disponibilidad del servidor y permisos de acceso. Esta prueba no valida tablas. Detener con Ctrl+C.

## Estructura y evolución

- backend/app/main.py contiene la aplicación y las rutas de salud. database.py centraliza la conexión, las sesiones y la base declarativa.
- backend/alembic contiene el entorno y las futuras revisiones. Desde backend usar `.\.venv\Scripts\python.exe -m alembic heads` para listar revisiones locales. Aún no hay revisiones. El arranque no modifica el esquema.
- Para los módulos futuros se proponen backend/app/api, models, schemas y services. Registrar los modelos en los metadatos antes de comparar esquemas con Alembic.
- frontend contiene una demo React, Vite y Tailwind independiente de la API. Abrir frontend/dist/index.html en Edge después de compilar. Los perfiles son simulados y el almacenamiento local es editable. Usar solo datos ficticios.

Desde frontend con Node 24, ejecutar `npm.cmd ci`, `npm.cmd test` y `npm.cmd run build`. Para desarrollo usar `npm.cmd run dev`.

## GitHub Pages

Desde frontend ejecutar `npm.cmd run pages` para probar la lógica, compilar y actualizar docs/index.html. Incluir docs en el commit junto con los cambios del frontend.

En Settings → Pages seleccionar Deploy from a branch → main → /docs y guardar. Mantener únicamente la demostración y .nojekyll en docs. Si el plan no permite Pages en repositorios privados, conservar el ERP privado y publicar solo el contenido de docs en la raíz de un repositorio público separado con main → / (root).

Nunca subir datos reales ni archivos de configuración del backend. Las operaciones no se sincronizan entre navegadores.

Antes de generar migraciones, revisar el DDL de PostgreSQL y determinar si existe un esquema previo que deba conservarse.
