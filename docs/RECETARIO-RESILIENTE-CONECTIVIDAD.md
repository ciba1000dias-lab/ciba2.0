# Recetario CIBA: arquitectura de conectividad resiliente

## Objetivo

Mantener disponibles las funciones esenciales de «¿Qué cocino hoy?» cuando la conexión con el servicio de IA de Cloudflare falle, sea lenta o no esté permitida por la red. La IA es complementaria: no debe ser condición para consultar el catálogo local.

## Dependencias identificadas

| Componente | Origen | Necesario para la función esencial | Comportamiento ante fallo |
|---|---|---:|---|
| Página del recetario | GitHub Pages, mismo origen | Sí, para la primera descarga | Se conserva en caché después de una instalación correcta del Service Worker |
| Estilos del recetario | Archivo CSS local | Presentación, no lógica | Se conserva en caché |
| Biblioteca de alimentos | JSON local | Sí | Se conserva en caché |
| Catálogo de recetas | JSON local | Sí | Se conserva en caché |
| Motor de filtrado | JavaScript local | Sí | Se conserva en caché |
| Reconocimiento literal | JavaScript local | Sí, como alternativa | No requiere red ni IA |
| Reconocimiento semántico | Cloudflare Worker + Workers AI | No | Límite de 7 segundos y retorno al reconocimiento local |
| Enlaces documentales externos | Sitios de terceros | No | Pueden no abrirse; no bloquean el recetario |

## Flujo de búsqueda

1. La página carga la biblioteca de alimentos y el catálogo de recetas.
2. El reconocimiento local intenta identificar nombres y alias exactos, incluidos nombres cubanos, variantes entre paréntesis y plurales frecuentes.
3. Si todos los términos se reconocen localmente, no se llama a la IA.
4. Si quedan términos sin identificar y existen candidatos razonables, se intenta el reconocimiento semántico externo.
5. Si el servicio responde correctamente, se muestra su resultado.
6. Si hay error HTTP, CORS, cuota, desconexión o timeout, se muestra el resultado local y se solicita aclaración de los términos desconocidos.
7. El motor determinista conserva las reglas de edad, ingredientes obligatorios, alérgenos, restricciones y aprobación editorial. No genera recetas nuevas.

## Matriz de funcionamiento

| Escenario | Resultado esperado | Límite |
|---|---|---|
| Internet abierto | Reconocimiento local inmediato cuando sea suficiente; IA para términos ambiguos | Depende de que los catálogos se hayan cargado |
| GitHub Pages accesible, Worker bloqueado | Catálogo y reconocimiento local disponibles | Los términos no reconocidos requieren aclaración |
| Worker lento | Fallback local después de 7 segundos | La IA no debe congelar el formulario |
| Worker con error HTTP/CORS/cuota | Fallback local inmediato tras detectar el error | No se generan interpretaciones semánticas |
| Sin conexión después de una visita y caché instalada | Página, catálogos, motor y reconocimiento local disponibles | Enlaces externos e IA no disponibles |
| Primera visita completamente desconectada | No se garantiza apertura | Requiere distribución previa del paquete o una visita inicial con acceso |
| GitHub Pages bloqueado antes de instalar caché | No se garantiza acceso | Requiere vía de distribución alternativa, por ejemplo paquete instalable transferible |

## Alcance de la caché

El Service Worker se limita a los recursos esenciales del recetario. No intercepta ni modifica las solicitudes a workers.dev ni las demás áreas de CIBA. Su instalación precarga la página, los estilos, el código y los dos catálogos. La caché se obtiene después de una primera visita en la que esos recursos estén disponibles.

## Seguridad y rigor editorial

- El reconocimiento local no confirma ingredientes por semejanza parcial.
- Los términos desconocidos no se convierten automáticamente en alimentos.
- Las recetas solo aparecen si el motor local las considera elegibles.
- El modo normal conserva el filtro publicable=true y estado=aprobada.
- No se altera ni se sustituye el Worker de Cloudflare.
- La disponibilidad desde ETECSA debe comprobarse en esa red; no se puede inferir desde otra conexión.

## Criterios pendientes de aceptación

- [x] Reconocimiento local independiente de red.
- [x] Fallback automático ante fallo o timeout del Worker.
- [x] Pruebas unitarias de nombres, acentos, alias, plural, descriptores y términos desconocidos.
- [x] Caché limitada a recursos esenciales del recetario.
- [ ] CI de GitHub Actions ejecutado y aprobado.
- [ ] Prueba de primera carga y segunda carga sin conexión en Android.
- [ ] Prueba real desde ETECSA cuando esté disponible.
- [ ] Confirmar actualización de caché tras cambios de catálogo o código.
