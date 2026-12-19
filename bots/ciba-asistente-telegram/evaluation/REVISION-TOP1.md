# Revisión humana de los resultados que no quedaron en Top-1

La primera ejecución recuperó el artículo de referencia en Top-5 para las 60 consultas positivas. En 15 consultas (25 %) el artículo esperado no ocupó la primera posición. No son fallos de recuperación, pero sí casos que deben revisarse antes de considerar estable el ranking.

| Consulta | Artículo de referencia | Primer resultado | Observación inicial |
|---|---|---|---|
| Q13 · Cómo cortar los alimentos para evitar atragantamiento | C1-12 · Texturas, cortes y prevención del atragantamiento | C1-09 · Alimentos seguros durante el embarazo | Coincidencia amplia por alimentos/seguridad; reforzar cortes y atragantamiento. |
| Q14 · Mi niño rechaza la comida y no quiere comer | C1-13 · Alimentación perceptiva y dificultades frecuentes | C1-04 · Alimentación durante el primer año | Reforzar rechazo alimentario, selectividad y dificultades para comer. |
| Q15 · Cómo conservar los alimentos del bebé de forma segura | C1-14 · Seguridad alimentaria infantil | C1-09 · Alimentos seguros durante el embarazo | Distinguir seguridad alimentaria infantil de seguridad durante la gestación. |
| Q18 · El bebé no se prende bien al pecho | C1-17 · Cómo lograr un buen agarre desde el primer día | C1-20 · Lactancia a demanda | Diferenciar dificultad de agarre de frecuencia de las tomas. |
| Q23 · Me duele el pecho cuando doy de mamar | C1-22 · Dolor al amamantar | C1-24 · Mastitis | Dolor es síntoma compartido; evitar asumir mastitis sin más contexto. |
| Q24 · Tengo los pezones agrietados por la lactancia | C1-23 · Grietas en el pezón | C1-20 · Lactancia a demanda | Añadir equivalencias entre agrietados, grietas y fisuras. |
| Q28 · Mi recién nacido está amarillo, puede ser ictericia | B1-01-03 · Ictericia neonatal | B1-01-01 · Adaptación del recién nacido | Reforzar amarillo/amarillenta como sinónimo de ictericia. |
| Q32 · Mi bebé llora mucho y no se calma | B1-03-02 · Llanto persistente | B1-02-01 · Estado general del bebé | Separar llanto persistente de vigilancia general del lactante. |
| Q36 · Respira rápido y se le hunden las costillas, neumonía | B7-01-03 · Neumonía infantil | B7-01-04 · Influenza y otras infecciones virales | Consulta clínicamente sensible; el resultado debe priorizar señales respiratorias y no inferir diagnóstico. |
| Q41 · Qué debo comprobar antes de compartir un consejo de salud | I1-02 · Cinco preguntas antes de creer, guardar o compartir | I1-04 · Podcast antes de compartir, comprueba | Posible ambigüedad: el podcast también responde a la intención. Validar si el objetivo esperado debe ser I1-02 o I1-04. |
| Q42 · Cómo buscar información médica útil en internet | I1-03 · Cómo hacer una búsqueda sanitaria más útil | I1-01 · Información fiable en internet | Reforzar buscar/búsqueda y distinguir alfabetización de estrategia de búsqueda. |
| Q46 · Lista para verificar si un consejo de salud es confiable | I1-07 · Tu lista de comprobación familiar | I1-05 · La salud también necesita privacidad | Revisar si la consulta apunta a una lista de verificación o a privacidad digital. |
| Q47 · Mi bebé se prende al pecho pero no sé si come bastante | C1-19 · Cómo saber si el bebé toma suficiente leche | C1-20 · Lactancia a demanda | Reforzar bastante/suficiente/cantidad de leche; posible objetivo dual con C1-17. |
| Q48 · Puedo dar pecho cada vez que mi hijo lo pida | C1-20 · Lactancia a demanda | C1-17 · Buen agarre | Reforzar pide/pida, libre demanda y sin horarios. |
| Q50 · Cómo evitar que el bebé se atragante con trozos de comida | C1-12 · Texturas, cortes y prevención del atragantamiento | C1-09 · Alimentos seguros durante el embarazo | Mismo patrón que Q13; distinguir seguridad alimentaria de prevención del atragantamiento. |

## Recomendación

No modificar el ranking para forzar Top-1 en todos estos casos sin revisión. Primero, validar si cada artículo esperado es realmente la mejor respuesta o si hay más de un resultado aceptable. Después, añadir sinónimos y ponderaciones solo cuando mejoren la pertinencia sin aumentar falsos positivos.

Las consultas Q36 (respiración/neumonía) y Q23 (dolor/mastitis) requieren especial cuidado: el buscador debe ofrecer fuentes pertinentes sin convertir coincidencias léxicas en inferencias diagnósticas.
