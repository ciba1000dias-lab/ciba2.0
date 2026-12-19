# CIBA Acompaña · MVP técnico (fase de desarrollo)

## Objetivo
Construir una versión reproducible, verificable y segura del motor que conecta consultas familiares con contenidos publicados en CIBA. Esta rama no modifica el sitio público ni despliega el Worker.

## Estado de partida
- Rama base: `main`.
- Worker de Telegram actual versionado sin alterar su comportamiento: `bots/ciba-asistente-telegram/worker.js`.
- El catálogo público continúa siendo la fuente de verdad.
- La búsqueda utiliza metadatos del catálogo y descarga únicamente los cuerpos de los resultados seleccionados. No descarga todos los artículos durante el ranking.
- El contrato actual de `meta.json` es estricto. Este MVP no introduce campos nuevos ni altera el esquema editorial.

## Motor de búsqueda
`bots/ciba-asistente-telegram/search.js` contiene funciones puras para normalizar consultas, reconocer columnas, ampliar sinónimos y puntuar páginas. Solo considera páginas con `estado=publicado` y `ruta_publica` válida como cadena. La búsqueda respeta la columna solicitada y, si no encuentra coincidencias allí, realiza una búsqueda general como mecanismo de recuperación.

### Límites deliberados
- No usa IA generativa, embeddings, servicios externos ni dependencias.
- Los sinónimos son un vocabulario inicial, no un tesauro clínico exhaustivo.
- La puntuación ordena candidatos; no certifica pertinencia científica ni sustituye la validación editorial.
- La respuesta final debe conservar el enlace y título del contenido fuente. No atribuir a un artículo información que no contiene.

## Evaluación del buscador

Se incorporó un banco inicial de 65 consultas sintéticas en `bots/ciba-asistente-telegram/evaluation/`. Cada consulta identifica una columna y un artículo de referencia. La prueba calcula Top-1, Recall@5 y MRR; CI exige Recall@5 >= 0,90, MRR >= 0,70 y tasa de falsos positivos fuera del alcance <= 0,20. El banco se construyó a partir de metadatos publicados de una muestra de artículos reales y excluye borradores y contenidos en revisión. En la primera ejecución CI obtuvo Top-1 75 %, Recall@5 100 %, MRR 0,8528 y 0/5 falsos positivos en consultas fuera de alcance. No equivale a una evaluación con familias: las consultas y los objetivos deben ser revisados por expertos, y se ampliarán con consultas sin respuesta, regionalismos y errores frecuentes. Informe: `bots/ciba-asistente-telegram/evaluation/RESULTADOS-2026-12-19.md`. Protocolo: `bots/ciba-asistente-telegram/evaluation/README.md`.

## Filtro preventivo de urgencias

El módulo `safety.js` identifica expresiones que describen señales graves en curso y deriva a atención urgente antes de ejecutar la búsqueda. Se limita deliberadamente a expresiones de situación actual para reducir falsos positivos en consultas educativas. Es una primera barrera, no un sistema de triaje: debe revisarse y ampliarse con validación pediátrica antes de un piloto público. No interpreta signos clínicos complejos ni asigna niveles de gravedad.

## Pruebas
Ejecutar con Node.js 20 o superior:

```bash
node --test bots/ciba-asistente-telegram/tests/search.test.js
```

Las pruebas cubren normalización, columnas, sinónimos, exclusión de borradores, recuperación entre columnas, consultas vacías, estabilidad del orden y algunas señales de urgencia con control básico de falsos positivos.

## Próximos hitos
1. Integrar el módulo en el adaptador Telegram y comprobar equivalencia funcional.
2. Preparar un conjunto de 50–100 consultas reales anonimizadas y esperadas por expertos.
3. Medir precisión en los primeros resultados y consultas sin respuesta.
4. Diseñar un filtro de seguridad antes de la búsqueda, con derivación clara ante señales de alarma.
5. Definir el contrato ampliado de metadatos en una versión nueva, solo si las pruebas justifican su necesidad.
6. Ejecutar piloto cerrado. La incorporación de LLM queda fuera de esta entrega.

## Seguridad del Worker

La revisión del adaptador Telegram identificó tres superficies que deben cerrarse antes de un piloto: el endpoint `/setup` aceptaba una solicitud GET sin autenticación y modificaba el webhook; `/webhook-status` exponía datos operativos; y el webhook no verificaba el encabezado secreto de Telegram. En esta rama se cambió `/setup` a POST con autenticación administrativa, se protegió `/webhook-status`, se redujo `/health` a una respuesta mínima y se exige validar `X-Telegram-Bot-Api-Secret-Token` en cada actualización entrante.

### Configuración necesaria antes de desplegar

Configurar en Cloudflare, como secretos del Worker y nunca en el repositorio:
- `TELEGRAM_BOT_TOKEN`: secreto existente.
- `TELEGRAM_WEBHOOK_SECRET`: secreto aleatorio de 1–256 caracteres con letras, números, guion o guion bajo.
- `CIBA_ADMIN_TOKEN`: token administrativo aleatorio de al menos 24 caracteres.

Después del despliegue, el administrador debe llamar a `/setup` mediante POST con `Authorization: Bearer <CIBA_ADMIN_TOKEN>`. `/webhook-status` requiere el mismo encabezado. No se han creado ni modificado secretos de Cloudflare ni se ha cambiado el webhook de producción. Si se despliega esta versión sin los dos nuevos secretos, el webhook no procesará actualizaciones, por diseño.

## Seguridad y privacidad
No almacenar conversaciones completas ni datos identificables de menores por defecto. No solicitar nombres, direcciones, teléfonos, números de historia clínica ni fotografías. El bot no diagnostica, no prescribe y no sustituye la atención presencial.

## Separación de producción
Esta rama no contiene cambios de despliegue, secretos, webhook ni configuración del Worker en Cloudflare. La rama `main` y el bot diario `@CIBA_Contenido_Diario_Bot` deben permanecer intactos.
