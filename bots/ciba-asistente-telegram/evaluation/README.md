# Banco de evaluación CIBA Acompaña (español)

## Qué contiene
- `queries.es.json`: 65 consultas sintéticas representativas, cada una con columna y artículo esperado.
- `fixtures.es.json`: conjunto congelado de metadatos editoriales publicados utilizados para esta primera medición.

Los metadatos proceden de artículos de las columnas Crianza, Bienestar e Informática en la rama principal del repositorio, consultada para preparar esta evaluación. Se excluyeron borradores, contenidos en revisión y elementos archivados. El banco no contiene mensajes reales, nombres ni datos personales de familias.

## Ejecución
```bash
node --test bots/ciba-asistente-telegram/tests/*.test.js
```

## Métricas
- **Top-1:** proporción de consultas cuyo primer resultado coincide con el artículo de referencia.
- **Recall@5:** proporción de consultas cuyo artículo de referencia aparece entre los cinco primeros.
- **MRR:** media del inverso de la posición del artículo esperado.
- **Tasa de falsos positivos fuera de alcance:** proporción de consultas negativas para las que el buscador devuelve algún resultado; el objetivo inicial es <= 0,20.

La integración continua exige inicialmente Recall@5 >= 0,90, MRR >= 0,70 y tasa de falsos positivos fuera de alcance <= 0,20. Top-1 y MRR se reportan para observar la calidad, pero no se fijan aún umbrales de aprobación: deben calibrarse tras una revisión humana de los casos y de la pertinencia clínica/editorial.

## Limitaciones
1. Son consultas sintéticas, no una muestra de conversaciones reales.
2. Los artículos esperados son una referencia inicial derivada de sus metadatos; todavía requieren validación independiente por editores y profesionales.
3. El conjunto de prueba es una muestra parcial de la biblioteca, no un censo de todos los contenidos.
4. Un resultado pertinente no implica que el texto sea clínicamente suficiente para responder a la situación descrita.
5. El buscador no diagnostica ni prioriza gravedad. El filtro de urgencias es una barrera conservadora y no un sistema de triaje.

## Protocolo de mejora
- Revisar manualmente todas las consultas fallidas y los casos donde el primer resultado no sea el esperado.
- Añadir consultas de lenguaje cotidiano, regionalismos cubanos, errores ortográficos frecuentes y consultas ambiguas.
- Incluir consultas sin respuesta correcta para medir cuándo el sistema debe abstenerse.
- Mantener versiones fechadas del conjunto de prueba; no cambiar el resultado esperado solo para hacer pasar el test.
- Solicitar revisión pediátrica y editorial antes de usar el filtro en un piloto familiar.
