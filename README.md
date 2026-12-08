# Angular Challenge

Práctica personal para armar una arquitectura de **microfrontends con Angular 18 y Module Federation**,
usando ag-Grid para tablas avanzadas, D3.js para gráficos, Bootstrap para la maqueta y Gulp para
automatizar tareas. También quise trabajar accesibilidad apuntando a **WCAG 2.2 nivel AAA** y cubrir
todo con pruebas en Jasmine.

Por ahora los datos son quemados (sintéticos, nada real). Más adelante la idea es conectarlo a una API.

**Demo:** https://danieldeveloper08.github.io/angular-challenge/

## Cómo está organizado

```
projects/
├── shell/          App contenedora (puerto 4200)
├── mfe-tablas/     Microfrontend de tablas con ag-Grid (4201)
├── mfe-graficos/   Microfrontend de gráficos con D3 (4202)
└── shared/         Librería compartida: modelos, datos, utilidades y estilos
```

- El shell no conoce a los remotos en tiempo de compilación: los carga desde `mf.manifest.json`,
  así cada microfrontend se puede desplegar por separado.
- Si un remoto está caído, el shell muestra una página de "módulo no disponible" y sigue funcionando.
- Las dependencias (Angular, ag-Grid, D3 y la librería `shared`) se comparten como singleton.
- Cada remoto también se puede levantar solo, por ejemplo `npm run start:tablas`.

## Qué incluye

**Tablas (ag-Grid Community)**
- Movimientos: filtros por columna (texto, número, fecha), búsqueda, paginación, selección y exportar a CSV.
- Presupuesto: edición en celda con validación, totales fijos abajo y deshacer/rehacer.
- Cartera: 10 000 filas con scroll virtual, grupos de columnas, filtro por región, mostrar/ocultar
  columnas y un panel de detalle al seleccionar una fila.

**Gráficos (D3.js)**
- Barras, anillo y líneas. Cada gráfico tiene un resumen en texto y un botón para ver los datos en tabla.

## Comandos

Necesitas Node 18.19+ o 20.11+ (yo lo probé con 20.18).

```bash
npm install
npm start              # levanta shell + remotos → http://localhost:4200
npm test               # corre todas las pruebas en Chrome headless
npm run build          # build de producción con Gulp
npm run a11y:contraste # revisa que los colores cumplan 7:1
```

## Despliegue

El sitio se publica en GitHub Pages con un workflow de GitHub Actions (`.github/workflows/pages.yml`)
cada vez que hago push a `main`. Como Pages solo sirve archivos estáticos, los tres proyectos se
publican en el mismo sitio:

| App | URL |
|---|---|
| Shell | https://danieldeveloper08.github.io/angular-challenge/ |
| mfe-tablas | https://danieldeveloper08.github.io/angular-challenge/mfe-tablas/ |
| mfe-graficos | https://danieldeveloper08.github.io/angular-challenge/mfe-graficos/ |

La tarea `npx gulp pages` compila todo con el `base-href` correcto, genera el `mf.manifest.json`
apuntando a los remotos publicados, junta todo en `dist/pages` y crea un `404.html` para que
funcionen las rutas del SPA al recargar.

## Pruebas

Hay pruebas unitarias (utilidades, servicios, componentes) y de integración (navegación del shell con
remotos simulados, grillas reales de ag-Grid, gráficos con datos reales y con una fuente de datos
sustituida). Además cada vista pasa por axe-core con las reglas WCAG A/AA/AAA.

## Accesibilidad

Lo que apliqué: contraste mínimo de 7:1, modo de alto contraste, foco bien visible, botones de al
menos 44 px, enlace para saltar al contenido, migas de pan, títulos por página, manejo del foco al
navegar, anuncios con `aria-live`, textos alternativos y tablas para los gráficos, y respeto a
`prefers-reduced-motion`.

Ojo: axe solo detecta una parte de los problemas, así que para afirmar AAA haría falta una revisión
manual con lectores de pantalla (NVDA, JAWS, VoiceOver). Algo pendiente: los checkbox internos de
ag-Grid son más pequeños que 44 px.

## Para conectar la API más adelante

Los microfrontends solo dependen de `BancaDataSource`. Cuando tenga la API, la idea es crear un
`HttpBancaDataSource` y registrarlo en `projects/shell/src/app/app.config.ts`:

```ts
provideHttpClient(),
{ provide: BancaDataSource, useClass: HttpBancaDataSource },
```
