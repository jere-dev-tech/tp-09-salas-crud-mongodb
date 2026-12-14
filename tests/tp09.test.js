const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const { once } = require("node:events");
const mongoose = require("mongoose");
const Reserva = require("../src/modelos/reserva");
const { crearApp } = require("../src/app");
const { crearServicioReservas } = require("../src/servicios/reservas");

const original = {
  estudiante: "Ana Ejemplo", email: "ana@example.invalid", sala: "Sala Norte",
  fecha: "2026-10-28", turno: "Mañana", personas: 2, estado: "pendiente",
};
const reemplazo = {
  estudiante: "Luis Ejemplo", email: "luis@example.invalid", sala: "Sala Sur",
  fecha: "texto sin validación de calendario", turno: "Noche", personas: 6, estado: "confirmada",
};
let conectarOriginal;
let crearConexionOriginal;
let intentos = 0;
before(() => {
  conectarOriginal = mongoose.connect;
  crearConexionOriginal = mongoose.createConnection;
  mongoose.connect = mongoose.createConnection = () => {
    intentos++;
    throw new Error("Conexiones reales prohibidas en tests TP09.");
  };
});
after(() => {
  mongoose.connect = conectarOriginal;
  mongoose.createConnection = crearConexionOriginal;
  assert.equal(intentos, 0);
  assert.equal(mongoose.connection.readyState, 0);
});

// Operaciones simuladas y validación real del esquema; nunca se guarda en MongoDB.
function modeloAislado() {
  const documentos = [new Reserva(original), new Reserva({ ...original, estudiante: "Otra reserva" })];
  const llamadas = [];
  const opcionesEsperadas = { runValidators: true, upsert: false, returnDocument: "after" };
  return {
    documentos, llamadas, fallo: null,
    async find() { return documentos; },
    async findById(id) { return documentos.find(d => d.id === id.toLowerCase()) ?? null; },
    async countDocuments() { return documentos.length; },
    async findOneAndReplace(criterio, datos, opciones) {
      llamadas.push(["PUT", criterio, datos, opciones]);
      assert.deepEqual(opciones, opcionesEsperadas);
      assert.deepEqual(Object.keys(datos).sort(), Object.keys(original).sort());
      if (this.fallo) throw this.fallo;
      const previo = await this.findById(criterio._id);
      if (!previo) return null;
      const nuevo = new Reserva({ ...datos, _id: previo._id });
      await nuevo.validate();
      documentos[documentos.indexOf(previo)] = nuevo;
      return nuevo;
    },
    async findByIdAndUpdate(id, cambios, opciones) {
      llamadas.push(["PATCH", id, cambios, opciones]);
      assert.deepEqual(opciones, opcionesEsperadas);
      assert.deepEqual(Object.keys(cambios), ["$set"]);
      assert.ok(Object.keys(cambios.$set).every(c => ["personas", "estado"].includes(c)));
      if (this.fallo) throw this.fallo;
      const previo = await this.findById(id);
      if (!previo) return null;
      const nuevo = new Reserva({ ...previo.toObject(), ...cambios.$set });
      await nuevo.validate();
      documentos[documentos.indexOf(previo)] = nuevo;
      return nuevo;
    },
    async findByIdAndDelete(id) {
      llamadas.push(["DELETE", id]);
      if (this.fallo) throw this.fallo;
      const previo = await this.findById(id);
      if (previo) documentos.splice(documentos.indexOf(previo), 1);
      return previo;
    },
  };
}

async function entorno(t) {
  t.mock.method(console, "log", () => {});
  t.mock.method(console, "error", () => {});
  const modelo = modeloAislado();
  const servicio = crearServicioReservas(modelo);
  const app = crearApp(servicio, { formatoMorgan: () => undefined });
  const servidor = app.listen(0, "127.0.0.1");
  await once(servidor, "listening");
  t.after(async () => {
    servidor.closeAllConnections();
    await new Promise(resolve => servidor.close(resolve));
  });
  const id = modelo.documentos[0].id;
  async function pedir(metodo, ruta, cuerpo, tipo = "application/json") {
    const opciones = { method: metodo };
    if (cuerpo !== undefined) {
      opciones.headers = { "Content-Type": tipo };
      opciones.body = typeof cuerpo === "string" ? cuerpo : JSON.stringify(cuerpo);
    }
    const r = await fetch(`http://127.0.0.1:${servidor.address().port}${ruta}`, opciones);
    const texto = await r.text();
    return { estado: r.status, texto, tipo: r.headers.get("content-type"), cuerpo: r.headers.get("content-type")?.includes("application/json") ? JSON.parse(texto) : null };
  }
  return { modelo, servicio, pedir, id, ruta: `/api/reservas/${id}` };
}

test("TP09: PUT reemplaza siete campos; PATCH conserva omitidos; HTML y estado reflejan cambios", async t => {
  const { pedir, ruta, id } = await entorno(t);
  let r = await pedir("PUT", ruta, reemplazo);
  assert.equal(r.estado, 200);
  assert.deepEqual(r.cuerpo, { id, ...reemplazo });
  assert.deepEqual((await pedir("GET", ruta)).cuerpo, r.cuerpo);
  for (const cambios of [{ personas: " 3 " }, { estado: "pendiente" }, { personas: 4, estado: "confirmada" }]) {
    const antes = (await pedir("GET", ruta)).cuerpo;
    r = await pedir("PATCH", ruta, cambios);
    assert.equal(r.estado, 200);
    assert.deepEqual(r.cuerpo, { ...antes, ...cambios, personas: cambios.personas === undefined ? antes.personas : Number(cambios.personas) });
  }
  for (const rutaHtml of ["/reservas", `/reservas/${id}`]) {
    const html = await pedir("GET", rutaHtml);
    assert.equal(html.estado, 200);
    assert.match(html.texto, /<dt>Estado<\/dt>\s*<dd>confirmada<\/dd>/);
    assert.ok(html.texto.includes(reemplazo.estudiante));
  }
  assert.equal((await pedir("GET", "/estado")).cuerpo.reservas, 2);
  for (const metodo of ["PUT", "PATCH"]) {
    for (const personas of [1, 6, "1", "6", "2.0", " 3 "]) {
      await t.test(`${metodo} personas válida ${JSON.stringify(personas)}`, async () => {
        const r = await pedir(metodo, ruta, metodo === "PUT" ? { ...reemplazo, personas } : { personas });
        assert.equal(r.estado, 200);
        assert.equal(r.cuerpo.personas, Number(personas));
      });
    }
  }
  const trim = await pedir("PUT", ruta, { ...reemplazo, estudiante: " Luis Ejemplo ", email: " luis@example.invalid ", fecha: " texto " });
  assert.equal(trim.estado, 200);
  assert.equal(trim.cuerpo.estudiante, "Luis Ejemplo");
  assert.equal(trim.cuerpo.email, "luis@example.invalid");
  assert.equal(trim.cuerpo.fecha, "texto");
});

test("TP09: entradas inválidas no cambian el recurso ni el conteo", async t => {
  const { pedir, ruta, modelo } = await entorno(t);
  async function rechazar(metodo, cuerpo, tipo) {
    const antes = JSON.stringify(modelo.documentos);
    const llamadas = modelo.llamadas.length;
    const r = await pedir(metodo, ruta, cuerpo, tipo);
    assert.equal(r.estado, 400);
    assert.equal(typeof r.cuerpo.error, "string");
    assert.equal(JSON.stringify(modelo.documentos), antes);
    assert.equal(modelo.llamadas.length, llamadas);
    assert.equal((await pedir("GET", "/api/reservas")).cuerpo.length, 2);
  }
  for (const campo of Object.keys(reemplazo)) {
    await t.test(`PUT sin ${campo}`, async () => {
      const datos = { ...reemplazo }; delete datos[campo];
      await rechazar("PUT", datos);
    });
  }
  for (const metodo of ["PUT", "PATCH"]) {
    const base = metodo === "PUT" ? reemplazo : { personas: 3 };
    for (const cuerpo of [undefined, {}, [], "null", "true", "1", '"texto"', "{"]) {
      await t.test(`${metodo} cuerpo ${JSON.stringify(cuerpo)}`, () => rechazar(metodo, cuerpo));
    }
    await t.test(`${metodo} cuerpo no parseado`, () => rechazar(metodo, JSON.stringify(base), "text/plain"));
    for (const extra of ["extra", "_id", "$set", "$inc", "personas.valor", "__proto__", "constructor"]) {
      await t.test(`${metodo} rechaza ${extra}`, () => rechazar(metodo, { ...base, [extra]: 1 }));
    }
    for (const personas of [0, 7, 2.5, true, false, [], [2], {}, { _id: 2 }, { $gt: 1 }, null, "", " ", "abc", "NaN", "Infinity", "1e309", "2.5", "0", "7"]) {
      await t.test(`${metodo} personas inválida ${JSON.stringify(personas)}`, () => rechazar(metodo, { ...base, personas }));
    }
    for (const estado of ["otro", "", " ", null, 1, true, [], {}, { $ne: "pendiente" }]) {
      await t.test(`${metodo} estado inválido ${JSON.stringify(estado)}`, () => rechazar(metodo, { ...base, estado }));
    }
  }
  for (const campo of ["estudiante", "email", "sala", "fecha", "turno"]) {
    await t.test(`PATCH prohíbe ${campo}`, () => rechazar("PATCH", { [campo]: reemplazo[campo] }));
    for (const valor of ["", " ", null, true, 2, [], {}]) {
      await t.test(`PUT ${campo} inválido ${JSON.stringify(valor)}`, () => rechazar("PUT", { ...reemplazo, [campo]: valor }));
    }
  }
  for (const [campo, valor] of [["email", "sin-arroba"], ["sala", "Sala Este"], ["turno", "Madrugada"]]) {
    await t.test(`PUT enum/email ${campo}`, () => rechazar("PUT", { ...reemplazo, [campo]: valor }));
  }
});

test("TP09: IDs inválidos 400; IDs ausentes 404 sin upsert", async t => {
  const { pedir, modelo } = await entorno(t);
  for (const metodo of ["PUT", "PATCH", "DELETE"]) {
    for (const id of ["1", "z".repeat(24), "a".repeat(23), "%E0%A4%A", "000000000000000000000000"]) {
      await t.test(`${metodo} ID ${id}`, async () => {
        const antes = JSON.stringify(modelo.documentos);
        const r = await pedir(metodo, `/api/reservas/${id}`, metodo === "PUT" ? reemplazo : metodo === "PATCH" ? { estado: "confirmada" } : undefined);
        assert.equal(r.estado, id === "000000000000000000000000" ? 404 : 400);
        assert.equal(typeof r.cuerpo.error, "string");
        assert.equal(JSON.stringify(modelo.documentos), antes);
      });
    }
  }
});

test("TP09: DELETE físico individual 204 sin cuerpo; repetición y GET dan 404", async t => {
  const { pedir, ruta, modelo } = await entorno(t);
  const otra = modelo.documentos[1].toObject();
  assert.equal((await pedir("GET", ruta)).estado, 200);
  const r = await pedir("DELETE", ruta);
  assert.equal(r.estado, 204);
  assert.equal(r.texto, "");
  assert.equal(r.tipo, null);
  assert.equal((await pedir("GET", "/api/reservas")).cuerpo.length, 1);
  assert.equal((await pedir("GET", "/estado")).cuerpo.reservas, 1);
  assert.deepEqual(modelo.documentos[0].toObject(), otra);
  assert.equal((await pedir("GET", ruta)).estado, 404);
  assert.equal((await pedir("DELETE", ruta)).estado, 404);
});

test("TP09: errores Mongoose 400 y fallos inesperados 500 seguros", async t => {
  const { pedir, ruta, modelo } = await entorno(t);
  for (const metodo of ["PUT", "PATCH", "DELETE"]) {
    for (const fallo of [new Error("SECRETO_FICTICIO_TP09"), new mongoose.Error.ValidationError(), new mongoose.Error.CastError("Number", {}, "personas")]) {
      await t.test(`${metodo} ${fallo.name}`, async () => {
        modelo.fallo = fallo;
        const antes = JSON.stringify(modelo.documentos);
        const r = await pedir(metodo, ruta, metodo === "PUT" ? reemplazo : metodo === "PATCH" ? { personas: 3 } : undefined);
        assert.equal(r.estado, fallo.name === "Error" ? 500 : 400);
        assert.equal(typeof r.cuerpo.error, "string");
        assert.ok(!r.texto.includes("SECRETO_FICTICIO_TP09"));
        assert.ok(!r.texto.includes("Error:"));
        assert.equal(JSON.stringify(modelo.documentos), antes);
      });
    }
  }
});

test("TP09: servicio construye listas seguras y esquema rechaza valores inválidos", async t => {
  const { servicio, modelo, id } = await entorno(t);
  await servicio.reemplazar(id, { ...reemplazo, _id: "000000000000000000000000", $set: { estudiante: "Inyectado" }, extra: true });
  await servicio.actualizarParcial(id, { personas: 3, estudiante: "Inyectado", $inc: { personas: 9 } });
  assert.equal((await servicio.buscarPorId(id)).estudiante, reemplazo.estudiante);
  for (const datos of [{ personas: 7 }, { personas: 2.5 }, { personas: {} }, { estado: "otro" }, { estado: null }]) {
    const antes = JSON.stringify(modelo.documentos);
    await assert.rejects(servicio.actualizarParcial(id, datos));
    assert.equal(JSON.stringify(modelo.documentos), antes);
  }
});
