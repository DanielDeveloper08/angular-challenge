import { initFederation } from '@angular-architects/module-federation';

initFederation('mf.manifest.json')
  .catch((err) => console.error('No se pudo cargar el manifiesto de microfrontends', err))
  .then(() => import('./bootstrap'))
  .catch((err) => console.error(err));
