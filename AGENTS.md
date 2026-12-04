# Reglas del Agente — Tito Pen Shop

Este archivo define el comportamiento obligatorio del agente de IA para este proyecto.

---

## 🚀 Despliegue a producción (WEBUP)

El comando `git push` hacia el repositorio remoto (`origin main`) y cualquier activación o deploy público **solo** debe ejecutarse si el usuario lo solicita explícitamente con alguna de estas palabras clave:
- `WEBUP`
- `web up`
- `sube a produccion`
- `haz el deploy`
- `publica los cambios`

Mientras no se indique una de esas frases, todo el trabajo debe permanecer estrictamente en **local**.

---

## 🏠 Servidor local

- Para pruebas locales, levantar el servidor con: `npm run dev` desde `/Users/gabrielleholmquist/.gemini/antigravity/scratch/web-kori-pen-store/`.
- Verificar compilación limpia con `npm run build`.

---

## 📁 Estructura del proyecto

```
/Users/gabrielleholmquist/.gemini/antigravity/scratch/web-kori-pen-store/
├── PROJECT_BRIEF.md
├── AGENTS.md
├── public/images/pens/
└── src/
    ├── data/pens.json
    ├── components/
    └── App.jsx
```
