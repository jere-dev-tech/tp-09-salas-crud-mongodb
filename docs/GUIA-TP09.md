# Guía práctica del TP09

Esta guía acompaña la [consigna oficial de cinco páginas](consigna/semana-09-trabajo-practico-09.pdf) y el [inventario de las 55 capturas](evidencias-tp09/README.md). El recorrido manual ya quedó registrado en la base de la unidad 9. Los ejemplos sirven para la evaluación o para una reproducción con documentos de ejercicio.

## 1. Preparar la copia

Usá Node.js 24.19.0 y npm 11.17.0 como entorno de referencia. Ejecutá `npm ci` desde la raíz. Si falta `.env`, copiá `.env.example` y configurá en privado la URI de Atlas. Conservá la base `reservas_salas_u9`, colección `reservas`, clúster Free, puerto 3000 y el ajuste DNS del proyecto.

```powershell
node --env-file=.env scripts/comprobar-conexion.js
npm start
```

El primer comando comprueba conexión y cierra sus recursos. `npm start` espera MongoDB antes de abrir HTTP. Las variables ya definidas en la terminal prevalecen sobre `.env`. El servidor conserva la conexión entre solicitudes y atiende un cierre ordenado con Ctrl+C o SIGTERM. Revisá el [README principal](../README.md) para versiones, capas y contratos completos.

## 2. Ejecutar el recorrido en Postman

Usá Postman de escritorio y el origen `http://localhost:3000`. GET/DELETE usan Body none. POST/PUT/PATCH usan Body raw JSON con `Content-Type: application/json`. El listado sin filtros permite comparar cantidades. La prueba guardada ya comienza en cero. Una colección que contiene datos válidos debe conservarse.

1. **Crear.** POST a `/api/reservas`. Esperá 201, estado pendiente, ID y cabecera Location. GET a Location debe devolver 200 con el mismo recurso. Guardá ese ID para actualizarlo. [Creación y consulta](evidencias-tp09/README.md#01-postman-33).

   ```json
   {
     "estudiante": "Ana Ejemplo",
     "email": "ana@example.com",
     "sala": "Sala Norte",
     "fecha": "2026-10-28",
     "turno": "Mañana",
     "personas": 2
   }
   ```

2. **Reemplazar.** PUT a `/api/reservas/ID_REAL`. Enviá los seis campos anteriores más `"estado": "confirmada"`. Esperá 200 con el mismo ID y los siete valores. Para el rechazo por omisión, el ensayo registrado envió solo personas. La suite comprueba la omisión de cada campo, incluido estado. [PUT](evidencias-tp09/01-postman/05-put-reemplazo-completo.png).
3. **Modificar parte.** PATCH al mismo ID con `{"personas":3}`, y luego con `{"estado":"pendiente"}`. Cada respuesta debe conservar los campos que no se enviaron. [PATCH personas](evidencias-tp09/01-postman/06-patch-personas.png), [PATCH estado](evidencias-tp09/01-postman/07-patch-estado.png).
4. **Eliminar una reserva de ejercicio.** En el recorrido documentado se creó a Lucas, se verificó su ID por GET, se eliminó con 204 vacío y se comprobó el descenso de 2 a 1. GET y DELETE posteriores devolvieron 404. Para una reproducción, utilizá un documento descartable distinto del que se conserva actualizado. [Borrado e integridad](evidencias-tp09/README.md#01-postman-33).

CRUD significa crear (POST), leer (GET), actualizar (PUT/PATCH) y eliminar (DELETE). PUT reemplaza los siete campos editables. PATCH limita los cambios a personas y estado. Cambiar el estado conserva el documento. DELETE lo quita físicamente. El GET de listado conserva un arreglo simple.

## 3. Validaciones y comparación de resultados

| Caso | Acreditación |
| --- | --- |
| PUT incompleto, PATCH vacío, campo adicional o prohibido, _id u operador | 400 manual y recurso intacto. |
| Personas 0, 7, 2.5, true, arreglo u objeto y estado inválido | 400 manual para cada variante. |
| ID mal formado, ID válido ausente y JSON mal formado | 400, 404 y 400 manuales. PUT y PATCH sobre Lucas ausente no crearon un documento. |
| Cuerpo ausente, texto numérico válido, enums y campos requeridos por separado | Cobertura en la suite aislada, además de los casos visibles en las capturas. |
| Fallo inesperado 500 y ruta API desconocida | Cobertura aislada con JSON seguro. El 500 se simula dentro de la suite. |
| Conteo y valores después de los rechazos | GET de integridad con las mismas dos reservas. |

Datos válidos: texto obligatorio recortado, email con `@`, Sala Norte/Sur/Multimedia, turnos Mañana/Tarde/Noche, personas entero 1 a 6 y estado pendiente/confirmada. HTTP convierte texto numérico válido en PUT/PATCH. POST conserva el número en JSON y la conversión del formulario. Las pruebas registran valores, ID y cantidades por los puntos de control disponibles. [Matriz e inventario](evidencias-tp09/README.md).

## 4. Comprobar persistencia y navegador

Las capturas de persistencia muestran el regreso al prompt tras el cierre informado con Ctrl+C, `netstat -ano | findstr :3000` sin coincidencias y `npm start` nuevamente disponible. Compará el GET final anterior con el listado posterior al reinicio. Ana conserva Sala Norte, 3 personas y estado pendiente. Sofia conserva Sala Sur, 4 personas y estado pendiente. Lucas sigue con 404. [Evidencia de persistencia](evidencias-tp09/README.md#04-persistencia-8).

La secuencia histórica fue **0 → 1 → 2 → 1 → 2** por listado vacío, alta de Ana, alta de Lucas, borrado de Lucas y alta de Sofia desde el formulario. El registro del navegador acredita inicio, estilos, layout, listado, detalle, formulario inválido 400 con los valores conservados, formulario válido 302, `/estado` con 2 reservas y página HTML 404. [Evidencia de navegador](evidencias-tp09/README.md#03-navegador-12).

## 5. Lista de entrega

- [x] CRUD y validaciones de la unidad 9 documentados con Postman, navegador y suite aislada.
- [x] Base y colección u9 identificadas, nivel Atlas Free acreditado.
- [x] Reinicio documentado con ambos recursos conservados y el borrado persistido.
- [x] Ejecutados format, check y tests en el cierre. Las 292 pruebas finalizaron correctamente.
- [x] Auditorías de dependencias general y de producción registradas, con propuesta de remediación.
- [x] README, guía e índice con enlaces a las evidencias. El histórico local queda fuera de Git.
- [ ] Publicar el repositorio y verificar que el docente pueda abrirlo y ejecutar la copia.

El peso de la evaluación es 40% actualización y validación, 25% eliminación y contratos, 25% persistencia y continuidad de HTML y 10% calidad y documentación. El PDF indica el vencimiento relativo como lunes siguiente a las 19:59. La colección Postman exportada es opcional. [Consigna oficial](consigna/semana-09-trabajo-practico-09.pdf).
