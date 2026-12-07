# Finales de Tópicos Especiales en Física (BFI04)

Banco inicial: 69 preguntas revisadas, procedentes de 13 ciclos académicos,
2018-3 a 2026-1. Se inspeccionaron las 63 páginas de los 30 archivos del
catálogo. El ZIP local coincide con el catálogo por nombre y tamaño; el JSON
conserva SHA256 de cada original local y cada recorte, además de notas de revisión.

Se excluyeron las soluciones, copias repetidas y un fragmento sin el comienzo
del enunciado. Las preguntas que continúan en otra página o archivo se unieron
con sus gráficos/tablas. Las anotaciones del original se indican en el PDF.
El contador `examCount` representa ciclos, no cantidad de archivos o variantes.

## Reproducción

Estado del 07/12/2026: migración 071 aplicada en producción
(`ylverxylmvtbqrqtcjds`) mediante SQL Editor. Se verificaron el constraint del
banco, la inclusión del curso en el trigger y la admisión del banco en la función
de historial. Se mantiene bloqueado EXECUTE para authenticated y autorizado
para service_role. Las 69 imágenes privadas se subieron y verificaron por SHA256.
Falta publicar el código mediante commit/push y despliegue de Vercel.

1. Preparar originales y páginas normalizadas en `tmp/topics-final` (manifiesto
   con páginas e inventario `sources.json`). Los rectángulos del script se
   expresan respecto a previsualizaciones de 700 px de ancho.
2. Ejecutar `python scripts/question-bank/prepare-topics-final.py` con Pillow.
3. Revisar las hojas de contacto y el PDF, especialmente preguntas continuadas.
4. Ejecutar `node scripts/question-bank/upload-topics-final.mjs` con `.env.local`.
   Exige el bucket privado, comprueba SHA256 local/remoto y reutiliza objetos
   idénticos. No hace públicos los originales ni los recortes.
5. Aplicar **071_topics_physics_final_bank.sql** y desplegar el código.

La ruta usa `?bank=bfi04-final`. Permite 1–6 preguntas y conserva el historial
por usuario, banco y cantidad, incluso al incorporar preguntas nuevas.
El acceso depende de los permisos habituales del curso. Las nuevas subidas
de BFI04/final entran en la extracción y revisión existente; solo las preguntas
aprobadas por el propietario se incorporan al generador. No se vuelve a encolar
el catálogo inicial, ya representado por el JSON.

No se deben regenerar los identificadores de preguntas publicadas. Para cambiar
un banco inicial publicado, conservar también su pool histórico según LIVE-BANKS.md.
