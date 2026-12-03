# HANDOFF - LISTIA (Mi Libreta de Compra)

_Última actualización: 2026-12-03_

## Objetivo
PWA de libreta de compra familiar (Mercadona + sync por PIN entre pareja).

## Estado
- Hecho: fix de sync pareja desplegado en GitHub Pages (`ec395a6`, Actions run 47115894605 OK).
- Hecho: create/join PIN separados; hidratar nube antes de push; LWW `updatedAt`; sin fotos `data:` en Firestore; chip de error de sync.
- Pendiente: en ambos móviles, cerrar la PWA y reabrir (o reinstalar) y comprobar que el mismo PIN sincroniza altas/checks.
- Bloqueos / dudas: ninguno.

## Decisiones tomadas
- Sync sigue en documento único `households/{pin}` (no subcolecciones aún).
- Fotos de cámara quedan solo en local; URLs Mercadona sí viajan a la nube.
- Unirse al PIN nunca pisa la nube; solo push si remoto vacío.

## Archivos y carpetas clave
- `src/components/NotebookApp.tsx`: UI + protocolo de hidratación/push.
- `src/components/SyncPinModal.tsx`: `onCreatePin` / `onJoinPin`.
- `src/data/notebookSync.ts`: Firebase, sanitize, snapshot con `updatedAt`.
- `src/data/notebookSync.test.ts`: sanitize + LWW.
- `.github/workflows/deploy.yml`: build + Pages.

## Cómo verificar / retomar
1. Abrir https://kapi21.github.io/LISTIA/ en dos dispositivos con el mismo PIN.
2. Añadir ítem en uno → debe aparecer en el otro.
3. Unirse desde un móvil con lista local distinta → debe quedar la de la nube.
4. Local: `npm test` / `npm run build` / `abrir.bat`.

## Riesgos
- Service Worker cacheado: si no recargan bien, forzar reinstalación de la PWA.
- Edits concurrentes muy rápidos: LWW a nivel documento (último `updatedAt` gana).

## Historial
- 2026-12-03: diagnosticado y corregido sync pareja (pisado de listas); commit + deploy Pages OK.
