const Reserva = require("../modelos/reserva");
const { ErrorEntrada, ErrorNoEncontrado } = require("../errores");

function representarReserva(documento) {
  return {
    id: documento._id.toString(),
    estudiante: documento.estudiante,
    email: documento.email,
    sala: documento.sala,
    fecha: documento.fecha,
    turno: documento.turno,
    personas: documento.personas,
    estado: documento.estado,
  };
}

function crearServicioReservas(modelo = Reserva) {
  function validarId(id) {
    if (typeof id !== "string" || !/^[a-f\d]{24}$/i.test(id)) {
      throw new ErrorEntrada("El ID debe ser un ObjectId válido.");
    }
  }

  function representarExistente(documento) {
    if (!documento) {
      throw new ErrorNoEncontrado("La reserva solicitada no existe.");
    }
    return representarReserva(documento);
  }

  async function listar(sala) {
    if (sala !== undefined && typeof sala !== "string") {
      throw new ErrorEntrada("El filtro sala debe ser un único texto.");
    }
    const criterio = sala === undefined ? {} : { sala };
    const documentos = await modelo.find(criterio);
    return documentos.map(representarReserva);
  }

  async function buscarPorId(id) {
    validarId(id);
    const documento = await modelo.findById(id);
    return representarExistente(documento);
  }

  async function contar() {
    return await modelo.countDocuments({});
  }

  async function crear(datos) {
    const documento = await modelo.create({
      estudiante: datos.estudiante,
      email: datos.email,
      sala: datos.sala,
      fecha: datos.fecha,
      turno: datos.turno,
      personas: datos.personas,
    });
    return representarReserva(documento);
  }

  async function reemplazar(id, datos) {
    validarId(id);
    const reemplazo = {};
    for (const campo of [
      "estudiante",
      "email",
      "sala",
      "fecha",
      "turno",
      "personas",
      "estado",
    ]) {
      reemplazo[campo] = datos[campo];
    }
    const documento = await modelo.findOneAndReplace({ _id: id }, reemplazo, {
      runValidators: true,
      upsert: false,
      returnDocument: "after",
    });
    return representarExistente(documento);
  }

  async function actualizarParcial(id, datos) {
    validarId(id);
    const cambios = {};
    for (const campo of ["personas", "estado"]) {
      if (Object.hasOwn(datos, campo)) cambios[campo] = datos[campo];
    }
    const documento = await modelo.findByIdAndUpdate(
      id,
      { $set: cambios },
      {
        runValidators: true,
        upsert: false,
        returnDocument: "after",
      },
    );
    return representarExistente(documento);
  }

  async function eliminar(id) {
    validarId(id);
    const documento = await modelo.findByIdAndDelete(id);
    if (!documento)
      throw new ErrorNoEncontrado("La reserva solicitada no existe.");
  }

  return {
    listar,
    buscarPorId,
    contar,
    crear,
    reemplazar,
    actualizarParcial,
    eliminar,
  };
}

module.exports = { crearServicioReservas };
