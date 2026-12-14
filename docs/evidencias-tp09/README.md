# Evidencias del TP09

Se verificaron **55 capturas manuales**. Los números son independientes por carpeta. Las capturas muestran el recorrido contra MongoDB Atlas y los registros de Node documentan ejecuciones aisladas. El material del TP08 se conserva en el archivo histórico local, excluido de Git.

## Cronología y estado final

| Momento | Cantidad | Evidencia |
| --- | ---: | --- |
| Listado inicial vacío | 0 | [Postman 01](01-postman/01-get-listado-inicial.png) |
| POST de Ana | 1 | [Postman 02](01-postman/02-post-crear-reserva.png) |
| POST de Lucas para el ensayo de DELETE | 2 | [Postman 08](01-postman/08-post-reserva-para-delete.png), [09](01-postman/09-get-listado-antes-delete.png) |
| DELETE físico de Lucas | 1 | [Postman 11](01-postman/11-delete-reserva-exitoso.png), [14](01-postman/14-get-listado-despues-delete.png) |
| Alta de Sofia desde el formulario | 2 | [Navegador 08](03-navegador/08-terminal-formulario-valido-302.png), [09](03-navegador/09-html-formulario-valido-listado.png), [10](03-navegador/10-json-estado-servidor.png) |
| Rechazos finales y reinicio | 2 → 2 | [Postman 33](01-postman/33-get-integridad-final-reservas.png), [Persistencia 07](04-persistencia/07-get-listado-despues-reinicio.png), [08](04-persistencia/08-get-lucas-despues-reinicio-404.png) |

Ana Ejemplo quedó en Sala Norte con 3 personas y Sofia Prueba en Sala Sur con 4 personas. Ambas quedaron en estado pendiente. Lucas sigue ausente. El Data Explorer `02-mongodb/01` refleja una etapa anterior con una reserva. El conteo final se acredita con el listado, `/estado` y la comparación antes y después del reinicio. El conteo de los rechazos está documentado por bloque.

## Inventario manual

### 01-postman (33)

| Captura | Resultado observado |
| --- | --- |
| [01-get-listado-inicial.png](01-postman/01-get-listado-inicial.png) | GET inicial 200 con arreglo vacío. |
| [02-post-crear-reserva.png](01-postman/02-post-crear-reserva.png) | POST de Ana 201, ID generado y estado pendiente. |
| [03-post-header-location.png](01-postman/03-post-header-location.png) | Cabecera Location de la respuesta 201. |
| [04-get-reserva-por-id.png](01-postman/04-get-reserva-por-id.png) | GET 200 por el ID de Ana. |
| [05-put-reemplazo-completo.png](01-postman/05-put-reemplazo-completo.png) | PUT de los siete campos 200, mismo ID y estado confirmada. |
| [06-patch-personas.png](01-postman/06-patch-personas.png) | PATCH de personas 200, de 2 a 3 y estado conservado. |
| [07-patch-estado.png](01-postman/07-patch-estado.png) | PATCH de estado 200, cambia a pendiente y conserva 3 personas. |
| [08-post-reserva-para-delete.png](01-postman/08-post-reserva-para-delete.png) | POST 201 de Lucas, documento ficticio destinado al borrado. |
| [09-get-listado-antes-delete.png](01-postman/09-get-listado-antes-delete.png) | Listado 200 con Ana y Lucas, total 2. |
| [10-get-lucas-antes-delete.png](01-postman/10-get-lucas-antes-delete.png) | GET individual 200 de Lucas antes del DELETE. |
| [11-delete-reserva-exitoso.png](01-postman/11-delete-reserva-exitoso.png) | DELETE de Lucas 204 con cuerpo vacío. |
| [12-delete-repetido-404.png](01-postman/12-delete-repetido-404.png) | Segundo DELETE sobre el mismo ID, 404 JSON. |
| [13-get-despues-delete-404.png](01-postman/13-get-despues-delete-404.png) | GET de Lucas tras el borrado, 404 JSON. |
| [14-get-listado-despues-delete.png](01-postman/14-get-listado-despues-delete.png) | Listado 200 con Ana, total 1. |
| [15-put-incompleto-400.png](01-postman/15-put-incompleto-400.png) | PUT incompleto con solo personas, 400. |
| [16-patch-vacio-400.png](01-postman/16-patch-vacio-400.png) | PATCH con objeto vacío, 400. |
| [17-patch-campo-no-permitido-400.png](01-postman/17-patch-campo-no-permitido-400.png) | PATCH de estudiante, 400. |
| [18-patch-operador-no-permitido-400.png](01-postman/18-patch-operador-no-permitido-400.png) | PATCH con operador enviado por el cliente, 400. |
| [19-patch-identificador-protegido-400.png](01-postman/19-patch-identificador-protegido-400.png) | PATCH con _id en el cuerpo, 400. |
| [20-patch-campo-desconocido-400.png](01-postman/20-patch-campo-desconocido-400.png) | PATCH con campo desconocido, 400. |
| [21-patch-personas-invalidas-400.png](01-postman/21-patch-personas-invalidas-400.png) | PATCH con personas 7, 400. |
| [22-patch-estado-invalido-400.png](01-postman/22-patch-estado-invalido-400.png) | PATCH con estado fuera del enum, 400. |
| [23-patch-id-mal-formado-400.png](01-postman/23-patch-id-mal-formado-400.png) | PATCH con ID mal formado, 400. |
| [24-patch-id-inexistente-404.png](01-postman/24-patch-id-inexistente-404.png) | PATCH con ID válido de Lucas ausente, 404. |
| [25-patch-json-mal-formado-400.png](01-postman/25-patch-json-mal-formado-400.png) | PATCH con JSON mal formado, 400. |
| [26-get-integridad-despues-validaciones.png](01-postman/26-get-integridad-despues-validaciones.png) | GET 200 de Ana con 3 personas y estado pendiente tras los primeros rechazos. |
| [27-put-id-inexistente-404.png](01-postman/27-put-id-inexistente-404.png) | PUT completo al ID eliminado de Lucas, 404. |
| [28-patch-personas-cero-400.png](01-postman/28-patch-personas-cero-400.png) | PATCH con personas 0, 400. |
| [29-patch-personas-decimal-400.png](01-postman/29-patch-personas-decimal-400.png) | PATCH con personas 2.5, 400. |
| [30-patch-personas-booleano-400.png](01-postman/30-patch-personas-booleano-400.png) | PATCH con personas true, 400. |
| [31-patch-personas-arreglo-400.png](01-postman/31-patch-personas-arreglo-400.png) | PATCH con personas como arreglo, 400. |
| [32-patch-personas-objeto-400.png](01-postman/32-patch-personas-objeto-400.png) | PATCH con personas como objeto, 400. |
| [33-get-integridad-final-reservas.png](01-postman/33-get-integridad-final-reservas.png) | GET final sin filtros, 200 con Ana y Sofia, total 2. |

### 02-mongodb (2)

| Captura | Resultado observado |
| --- | --- |
| [01-mongodb-atlas-estado-final.png](02-mongodb/01-mongodb-atlas-estado-final.png) | Data Explorer de Cluster0, base u9 y colección reservas. Muestra el documento de Ana en una etapa con una reserva. |
| [02-atlas-free.png](02-mongodb/02-atlas-free.png) | Vista general de Cluster0 con nivel Free explícito. |

### 03-navegador (12)

| Captura | Resultado observado |
| --- | --- |
| [01-html-inicio.png](03-navegador/01-html-inicio.png) | Inicio con layout y el conteo de la etapa de una reserva. |
| [02-html-listado-reservas.png](03-navegador/02-html-listado-reservas.png) | Listado con el estado y las 3 personas de Ana. |
| [03-html-detalle-reserva.png](03-navegador/03-html-detalle-reserva.png) | Detalle HTML con el mismo ID y valores de Ana. |
| [04-html-formulario-nueva-reserva.png](03-navegador/04-html-formulario-nueva-reserva.png) | Formulario de nueva reserva. |
| [05-html-validacion-frontend.png](03-navegador/05-html-validacion-frontend.png) | Validación del navegador para 7 personas. |
| [06-html-validacion-backend.png](03-navegador/06-html-validacion-backend.png) | Error de validación en el formulario con valores conservados. |
| [07-terminal-formulario-invalido-400.png](03-navegador/07-terminal-formulario-invalido-400.png) | Registro de POST /reservas con 400 y CSS servido. |
| [08-terminal-formulario-valido-302.png](03-navegador/08-terminal-formulario-valido-302.png) | Registro de POST /reservas con 302 y GET siguiente con 200. |
| [09-html-formulario-valido-listado.png](03-navegador/09-html-formulario-valido-listado.png) | Listado con Ana y Sofia después del alta válida. |
| [10-json-estado-servidor.png](03-navegador/10-json-estado-servidor.png) | GET /estado con servicio activo y 2 reservas. |
| [11-html-pagina-no-encontrada-404.png](03-navegador/11-html-pagina-no-encontrada-404.png) | Pantalla de página inexistente con mensaje 404. |
| [12-terminal-pagina-404.png](03-navegador/12-terminal-pagina-404.png) | Registro de 404 HTML y de /estado con 200. |

### 04-persistencia (8)

| Captura | Resultado observado |
| --- | --- |
| [01-get-listado-despues-reinicio.png](04-persistencia/01-get-listado-despues-reinicio.png) | Serie inicial. Listado 200 con Ana como única reserva. |
| [02-get-ana-despues-reinicio.png](04-persistencia/02-get-ana-despues-reinicio.png) | Serie inicial. GET de Ana con el mismo ID, 3 personas y estado pendiente. |
| [03-get-lucas-despues-reinicio-404.png](04-persistencia/03-get-lucas-despues-reinicio-404.png) | Serie inicial. GET de Lucas eliminado, 404. |
| [04-terminal-detencion-servidor.png](04-persistencia/04-terminal-detencion-servidor.png) | Cierre documentado por el regreso al prompt después del último GET. Ctrl+C informado por el autor. |
| [05-terminal-puerto-libre.png](04-persistencia/05-terminal-puerto-libre.png) | netstat sobre :3000 sin coincidencias después del cierre. |
| [06-terminal-reinicio-servidor.png](04-persistencia/06-terminal-reinicio-servidor.png) | npm start y mensaje de disponibilidad en localhost:3000. |
| [07-get-listado-despues-reinicio.png](04-persistencia/07-get-listado-despues-reinicio.png) | GET posterior al reinicio, 200. Ana y Sofia conservan los mismos IDs y valores. |
| [08-get-lucas-despues-reinicio-404.png](04-persistencia/08-get-lucas-despues-reinicio-404.png) | GET posterior al reinicio del mismo ID de Lucas, 404 JSON. |

## Pruebas automatizadas y controles del 14 de diciembre de 2026

| Comando | Resultado y registro |
| --- | --- |
| `npm run format` | Salida 0. Todos los archivos revisados quedaron iguales. [Salida](06-calidad-y-seguridad/cierre-format.txt) |
| `npm run check` | Salida 0. Prettier y ESLint aprobados. [Salida](06-calidad-y-seguridad/cierre-check.txt) |
| `npm test` | Salida 0. 292 aprobadas, 0 fallidas, 0 omitidas y 0 canceladas. [Salida](05-pruebas-automatizadas/cierre-test.txt) |
| `npm audit --json` | Salida 1 por los hallazgos. 6 paquetes afectados. [JSON](06-calidad-y-seguridad/cierre-audit.json) |
| `npm audit --omit=dev --json` | Salida 1 por los hallazgos. 2 paquetes de producción afectados. [JSON](06-calidad-y-seguridad/cierre-audit-produccion.json) |

Las 292 comprobaciones incluyen 110 heredadas y 182 del TP09. Ejecutan HTTP en loopback con puertos efímeros, usan dobles de operaciones de MongoDB y validación local del esquema. Las conexiones se bloquean y se verifica el estado desconectado. El fallo 500 seguro, el cuerpo ausente y la normalización de texto numérico están cubiertos por esta suite. El arranque y cierre ordenado se prueban con dependencias simuladas. El reinicio real se acredita en `04-persistencia/`.

Registros de etapas anteriores para comparación: [tests de etapa 1](05-pruebas-automatizadas/etapa-1-test.txt), [tests de etapa 2](05-pruebas-automatizadas/etapa-2-test.txt), [check de etapa 1](06-calidad-y-seguridad/etapa-1-check.txt), [format](06-calidad-y-seguridad/etapa-2-format.txt), [check](06-calidad-y-seguridad/etapa-2-check.txt), [audit](06-calidad-y-seguridad/etapa-2-audit.json) y [explain de etapa 2](06-calidad-y-seguridad/etapa-2-explain.txt).

## Seguridad de dependencias

La auditoría de cierre informa **1 crítico, 1 alto y 4 moderados**. Versiones instaladas confirmadas con `npm ls`. Los candidatos son para una futura actualización autorizada.

| Paquete instalado | Severidad y origen | Aplicabilidad y candidato |
| --- | --- | --- |
| Mongoose 9.12.1 | Alta, directa de producción | Avisos de filtros y proyecciones. La API arma sus filtros y no expone proyecciones del cliente. Los avisos propios de la rama 9 se corrigen a partir de 9.12.2. Evaluar Mongoose 9.13.5, cuyo rango de driver es `~7.9`. [Aviso](https://github.com/advisories/GHSA-xfcm-rmv3-crmq) |
| MongoDB 7.8.0 | Moderada, transitiva de Mongoose | Aviso de autenticación OIDC. El proyecto no configura explícitamente ese mecanismo y la configuración privada queda fuera de la inspección. Driver corregido en 7.9.0. [Aviso](https://github.com/advisories/GHSA-c5cf-gf4q-92vj) |
| cross-spawn 7.0.6 | Crítica, transitiva de ESLint | Afecta procesos de herramientas en Windows. No hay flujo de datos HTTP hacia ESLint. La rama 7 tiene corrección en 7.1.1. [Aviso](https://github.com/advisories/GHSA-w3gc-668g-rf8f) |
| minimatch 10.2.6 | Moderada, transitiva de ESLint y config-array | Se usa con patrones de lint del proyecto. Evaluar 11.0.8, que cubre los dos avisos consultados. [Amplificación](https://github.com/advisories/GHSA-g3hv-75wg-m249), [escape](https://github.com/advisories/GHSA-c859-jr93-m5j4) |
| @eslint/config-array 0.23.5 | Moderada, transitiva de ESLint | Hallazgo heredado de minimatch. La versión 0.23.7 admite la rama 11 de minimatch. |
| ESLint 10.14.0 | Moderada, directa de desarrollo | Hallazgo heredado de minimatch. ESLint 10.17.0 admite minimatch 11. Revisar el lockfile resultante para confirmar las transitivas corregidas. |

Propuesta para una actualización posterior: priorizar Mongoose con el driver 7.9 o superior compatible. Actualizar después el árbol de ESLint dentro de la rama 10. Un override directo de minimatch 11 bajo dependencias que esperan 10 puede introducir incompatibilidades. Validar Node, reglas de lint y las 292 pruebas en una rama separada, repetir ambas auditorías y verificar el CRUD y la conexión en un entorno de ejercicio. En este cierre se evaluaron candidatos sin instalar paquetes ni cambiar el lockfile.

## Alcance de publicación

Las capturas contienen datos de reservas ficticias. En algunas se ven etiquetas de proyecto, nombres de espacio de trabajo, nodos de Atlas, la barra del navegador o rutas del equipo. Son metadatos visibles que conviene revisar antes de abrir el acceso público. La copia local conserva las capturas originales. La entrega académica requiere acceso del docente y admite compartir un repositorio con acceso restringido si el docente puede abrirlo.
