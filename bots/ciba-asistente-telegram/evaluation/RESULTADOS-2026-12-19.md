# Resultados iniciales de evaluación · 19 de diciembre de 2026

## Ejecución
- Repositorio: `ciba1000dias-lab/ciba2.0`
- Rama: `feat/ciba-acompana-mvp`
- Banco: 65 consultas sintéticas.
- Consultas positivas: 60, con artículo de referencia.
- Consultas negativas: 5, deliberadamente fuera del alcance de CIBA.
- Corpus de prueba: 44 registros de metadatos de artículos publicados, procedentes de Crianza, Bienestar e Informática.
- Entorno: Node.js 20, GitHub Actions.
- Resultado de CI: pruebas de sintaxis y suite automatizada completadas satisfactoriamente.

## Métricas observadas
| Métrica | Resultado |
|---|---:|
| Top-1 | 0,75 (75 %) |
| Recall@5 | 1,00 (100 %) |
| MRR | 0,8528 |
| Falsos positivos en consultas fuera de alcance | 0/5 (0 %) |

## Interpretación
El artículo esperado apareció entre los cinco primeros resultados en las 60 consultas positivas. En el 75 % de las consultas ocupó el primer lugar. Las cinco consultas de temas ajenos al ecosistema no generaron resultados.

El resultado es prometedor para un buscador determinista basado en metadatos, pero no demuestra todavía rendimiento en conversaciones reales ni validez clínica. El banco es sintético, parcial y pequeño; los artículos de referencia y los resultados deben revisarse por profesionales y editores. La tasa 0/5 de falsos positivos no debe interpretarse como garantía de abstención general.

La lista de las 15 consultas cuyo artículo de referencia no quedó primero está en `REVISION-TOP1.md`; se conserva para revisión humana y no se ha ajustado el ranking solo para optimizar este banco.

## Decisiones
1. Mantener el motor sin IA generativa en esta fase.
2. Revisar manualmente los 15 casos en los que el artículo esperado no ocupó el primer lugar.
3. Ampliar el banco a consultas reales anonimizadas o recreadas por profesionales, regionalismos cubanos, errores frecuentes y preguntas ambiguas.
4. Añadir casos negativos clínicamente sensibles y preguntas que requieran derivación, no solo consultas ajenas al tema.
5. Someter el filtro de urgencias a revisión pediátrica antes de un piloto.
6. No desplegar el Worker hasta configurar los nuevos secretos y completar pruebas de extremo a extremo.

## Limitaciones
Este resultado mide recuperación de artículos, no la exactitud de las respuestas que el bot redacta a partir de los artículos. Tampoco mide comprensión contextual, seguridad clínica integral, equidad entre columnas ni comportamiento ante mensajes múltiples o ambiguos.
