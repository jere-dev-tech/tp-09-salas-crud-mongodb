# TP09 · CRUD de reservas de salas

Trabajo individual de la Unidad 9, desarrollado sobre una copia independiente del TP08. El objetivo es conservar la creación y lectura de reservas y completar el reemplazo, la actualización parcial y la eliminación física con persistencia en MongoDB Atlas. [Consigna oficial](docs/consigna/semana-09-trabajo-practico-09.pdf) · [Guía práctica](docs/GUIA-TP09.md) · [Índice de evidencias](docs/evidencias-tp09/README.md).

## Tecnologías y arquitectura

Node.js **24.19.0** y npm **11.17.0** en el entorno verificado. Versiones bloqueadas: Express **5.2.1**, EJS **7.0.1**, express-ejs-layouts **2.5.1**, Morgan **1.12.1**, Mongoose **9.12.1** y su driver MongoDB **7.8.0**. ESLint **10.14.0**, @eslint/js **10.0.1**, Prettier **3.9.10** y `node:test` cubren calidad y pruebas.

| Capa | Responsabilidad |
| --- | --- |
| `src/index.js`, `src/app.js` | Arranque y cierre, configuración Express, vistas, estáticos y servicio compartido. |
| `src/config/` | Variables de entorno, conexión Atlas, DNS y diagnóstico seguro. |
| `src/modelos/`, `src/servicios/` | Esquema Mongoose y operaciones asíncronas de creación, consulta, actualización, borrado y conteo. |
| `src/rutas/`, `src/controladores/`, `src/middleware/` | Contratos HTTP, validación, respuestas JSON y HTML y manejo de errores. |
| `views/`, `public/`, `scripts/`, `tests/` | Vistas EJS, CSS, utilidades de terminal y pruebas aisladas. |

La aplicación usa CommonJS. La API y las vistas comparten el mismo servicio y la misma conexión. Las consultas y el arranque no crean reservas automáticamente.

## Preparación y ejecución

1. Desde la raíz, ejecutar `npm ci`.
2. En una instalación nueva, copiar `.env.example` a `.env` solo si falta. Configurar en privado `MONGODB_URI` con el usuario de base de datos, contraseña codificada para URI y host del clúster. Conservar `PORT=3000` y `NODE_ENV=development` para la ejecución local habitual.
3. Usar **MongoDB Atlas Free**, base **`reservas_salas_u9`**, colección **`reservas`**. Mongoose fija `dbName` a u9. La conexión conserva DNS `8.8.8.8` y `1.1.1.1` y tiempos de 10 segundos. [Cluster0 Free](docs/evidencias-tp09/02-mongodb/02-atlas-free.png).

```powershell
node --env-file=.env scripts/comprobar-conexion.js
npm start
```

El primer comando comprueba la conexión y libera recursos. El servidor espera a MongoDB antes de escuchar en `http://localhost:3000`. Las variables ya presentes en la terminal tienen precedencia sobre `.env`. SIGINT y SIGTERM cierran HTTP antes de desconectar. Los programas de terminal cierran su conexión en `finally`.

## Contratos HTTP

| Método y ruta | Entrada y respuesta |
| --- | --- |
| POST `/api/reservas` | Seis campos originales. 201, recurso, ID generado y cabecera Location. Estado inicial pendiente. |
| GET `/api/reservas` | 200, arreglo simple. Conserva el filtro exacto heredado por sala. |
| GET `/api/reservas/:id` | 200 con el recurso o 404. |
| PUT `/api/reservas/:id` | Reemplaza los siete campos editables. 200 con los valores posteriores y el mismo ID. |
| PATCH `/api/reservas/:id` | Exige al menos `personas` o `estado`. Conserva lo omitido. 200 con el recurso posterior. |
| DELETE `/api/reservas/:id` | Elimina físicamente un documento. 204 sin cuerpo y 404 en las consultas posteriores al ID o un segundo DELETE. |

Los siete campos son `estudiante`, `email`, `sala`, `fecha`, `turno`, `personas` y `estado`. Los textos obligatorios se recortan y el email debe contener `@`. Salas válidas: Sala Norte, Sala Sur y Sala Multimedia. Turnos: Mañana, Tarde y Noche. Estados: pendiente y confirmada. POST conserva el contrato original y descarta el estado y el ID enviados por el cliente.

PUT y PATCH aceptan `personas` como número o texto numérico no vacío. HTTP normaliza el valor y Mongoose valida que sea entero entre 1 y 6. Los cuerpos inválidos, las claves ajenas a la operación, `_id` y los operadores enviados por el cliente se rechazan con 400. También se devuelve 400 ante un ObjectId mal formado. Un ID válido ausente devuelve 404 sin crear documentos. Los errores inesperados devuelven 500 con un mensaje genérico. El servicio construye los cambios con listas de campos y usa `runValidators: true`, `upsert: false` y `returnDocument: "after"`.

Cambiar el estado conserva el documento y el conteo. Eliminar reduce el conteo y deja el ID inaccesible. Confirmar expresa una decisión sobre el estado. La unidad conserva las reglas de la reserva sin incorporar controles de calendario, disponibilidad, solapamiento, unicidad o cupos compartidos.

## Matriz observada

Las solicitudes manuales se hicieron desde Postman de escritorio. Los GET y DELETE usaron Body none. POST, PUT y PATCH usaron Body raw JSON con `Content-Type: application/json`. La [guía](docs/GUIA-TP09.md) incluye el cuerpo de ejemplo y el recorrido por ID.

| Caso de la consigna | Resultado observado | Evidencia |
| --- | --- | --- |
| Listado e individual, POST válido | 200 con arreglo o recurso. Alta 201 con Location y estado pendiente. | [Listado](docs/evidencias-tp09/01-postman/01-get-listado-inicial.png), [POST](docs/evidencias-tp09/01-postman/02-post-crear-reserva.png), [Location](docs/evidencias-tp09/01-postman/03-post-header-location.png), [GET](docs/evidencias-tp09/01-postman/04-get-reserva-por-id.png) |
| PUT completo e incompleto | 200 con siete campos y mismo ID. El incompleto devolvió 400. | [PUT válido](docs/evidencias-tp09/01-postman/05-put-reemplazo-completo.png), [PUT incompleto](docs/evidencias-tp09/01-postman/15-put-incompleto-400.png) |
| PATCH personas y estado | 200 en ambos casos. Los valores omitidos se conservaron. | [Personas](docs/evidencias-tp09/01-postman/06-patch-personas.png), [Estado](docs/evidencias-tp09/01-postman/07-patch-estado.png) |
| Rechazos e integridad | 400 para PATCH vacío, extras, operadores, estado inválido, ID mal formado, JSON incorrecto y personas 0, 7, 2.5, true, arreglo u objeto. PUT y PATCH con el ID ausente de Lucas devolvieron 404. Se conservaron los documentos existentes. | [Postman 15 a 33](docs/evidencias-tp09/README.md#01-postman-33), [GET de integridad](docs/evidencias-tp09/01-postman/33-get-integridad-final-reservas.png) |
| Borrado físico | Lucas existente: 204 vacío y total 2 → 1. GET posterior y DELETE repetido: 404. | [DELETE](docs/evidencias-tp09/01-postman/11-delete-reserva-exitoso.png), [Repetición](docs/evidencias-tp09/01-postman/12-delete-repetido-404.png), [GET posterior](docs/evidencias-tp09/01-postman/13-get-despues-delete-404.png) |
| Persistencia | Regreso al prompt, puerto 3000 libre, nuevo `npm start`. El GET posterior conserva a Ana y Sofia y Lucas devuelve 404. | [Secuencia](docs/evidencias-tp09/README.md#04-persistencia-8), [Listado posterior](docs/evidencias-tp09/04-persistencia/07-get-listado-despues-reinicio.png) |
| Navegador y `/estado` | Inicio, CSS, layout, listado y detalle operativos. Formulario 400 con valores conservados y 302 al crear Sofia. `/estado` devuelve 2. | [Navegador](docs/evidencias-tp09/README.md#03-navegador-12), [Conteo](docs/evidencias-tp09/03-navegador/10-json-estado-servidor.png) |
| 500 seguro y variantes de validación | Suite aislada. Fallos simulados, protección de asignación en POST, texto numérico y cuerpo ausente. | [Salida actual de tests](docs/evidencias-tp09/05-pruebas-automatizadas/cierre-test.txt) |

**Cronología 0 → 1 → 2 → 1 → 2.** El listado inicial estaba vacío. POST creó a Ana y luego a Lucas. DELETE eliminó a Lucas. El formulario válido creó a Sofia. Los rechazos finales conservaron las dos reservas. Ana quedó en Sala Norte con 3 personas y Sofia en Sala Sur con 4. Ambas quedaron pendientes. La captura de Atlas con un documento corresponde a la etapa anterior al alta de Sofia. [Cronología detallada](docs/evidencias-tp09/README.md#cronología-y-estado-final).

## Calidad y seguridad

El 14 de diciembre de 2026 `npm run format`, `npm run check` y `npm test` finalizaron con salida 0. Se registraron **292 pruebas aprobadas**, 0 fallidas, 0 omitidas y 0 canceladas. Las 110 heredadas están incluidas en las 292. Las pruebas usan HTTP local, operaciones de MongoDB simuladas y validación real del esquema, con conexiones reales bloqueadas. Las 55 capturas acreditan la experiencia manual y la persistencia real. [Registros de cierre](docs/evidencias-tp09/README.md#pruebas-automatizadas-y-controles-del-14-de-diciembre-de-2026).

La auditoría de cierre registró 6 paquetes afectados, con 2 de producción. El diagnóstico identifica alcance, versiones y una propuesta de actualización separada. La configuración privada, las dependencias instaladas, los temporales y el histórico local del TP08 se excluyen de Git. Las capturas usan reservas ficticias. Algunas muestran metadatos locales y del clúster, identificados en el índice para la decisión de visibilidad del repositorio. [Auditoría y revisión de publicación](docs/evidencias-tp09/README.md#seguridad-de-dependencias).

La consigna se entrega por URL de GitHub accesible al docente. Los resultados académicos y los archivos están preparados localmente. La publicación y la verificación del acceso del docente son pasos de entrega.
