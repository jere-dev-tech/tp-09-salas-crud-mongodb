const {
  salasPermitidas,
  turnosPermitidos,
} = require("../modelos/opciones-reserva");
const { ErrorEntrada } = require("../errores");

function prepararAreaReservas(req, res, next) {
  res.locals.seccion = "Reservas de salas";
  res.locals.salasPermitidas = salasPermitidas;
  next();
}

function validarReserva(req, res, next) {
  const cuerpo = req.body;
  if (!cuerpo || typeof cuerpo !== "object" || Array.isArray(cuerpo)) {
    return next(new ErrorEntrada("Debe enviar los seis campos de la reserva."));
  }

  const camposTexto = ["estudiante", "email", "sala", "fecha", "turno"];
  const valores = {};
  for (const campo of camposTexto) {
    valores[campo] =
      typeof cuerpo[campo] === "string" ? cuerpo[campo].trim() : "";
  }
  valores.personas =
    typeof cuerpo.personas === "string" || typeof cuerpo.personas === "number"
      ? cuerpo.personas
      : "";
  res.locals.valoresReserva = valores;

  // Solo el formulario urlencoded transporta números como texto.
  let personas = cuerpo.personas;
  if (
    req.is("application/x-www-form-urlencoded") &&
    typeof personas === "string" &&
    /^\d+$/.test(personas.trim())
  ) {
    personas = Number(personas.trim());
  }

  let error;
  if (camposTexto.some((campo) => typeof cuerpo[campo] !== "string")) {
    error = "Los campos de texto deben ser cadenas de caracteres.";
  } else if (camposTexto.some((campo) => !valores[campo])) {
    error = "Todos los campos son obligatorios.";
  } else if (!salasPermitidas.includes(valores.sala)) {
    error = "La sala seleccionada no está permitida.";
  } else if (!turnosPermitidos.includes(valores.turno)) {
    error = "El turno seleccionado no está permitido.";
  } else if (
    typeof personas !== "number" ||
    !Number.isInteger(personas) ||
    personas < 1 ||
    personas > 6
  ) {
    error = "La cantidad de personas debe ser un número entero entre 1 y 6.";
  } else if (!valores.email.includes("@")) {
    error = "El email debe contener @.";
  }

  if (error) return next(new ErrorEntrada(error));

  req.reservaValidada = {
    estudiante: valores.estudiante,
    email: valores.email,
    sala: valores.sala,
    fecha: valores.fecha,
    turno: valores.turno,
    personas,
  };

  next();
}

function crearValidadorActualizacion(parcial) {
  const permitidos = parcial
    ? ["personas", "estado"]
    : ["estudiante", "email", "sala", "fecha", "turno", "personas", "estado"];

  return function validarActualizacion(req, res, next) {
    const cuerpo = req.body;
    if (!cuerpo || typeof cuerpo !== "object" || Array.isArray(cuerpo)) {
      return next(
        new ErrorEntrada("Debe enviar un objeto con los campos admitidos."),
      );
    }
    const campos = Object.keys(cuerpo);
    if (
      campos.length === 0 ||
      campos.some((campo) => !permitidos.includes(campo)) ||
      (!parcial && permitidos.some((campo) => !Object.hasOwn(cuerpo, campo)))
    ) {
      return next(
        new ErrorEntrada("Los campos enviados no corresponden a la operación."),
      );
    }

    const valores = {};
    for (const campo of campos) {
      const valor = cuerpo[campo];
      if (campo === "personas") {
        if (
          !["number", "string"].includes(typeof valor) ||
          (typeof valor === "string" && valor.trim() === "")
        ) {
          return next(
            new ErrorEntrada(
              "personas debe ser un número o texto numérico no vacío.",
            ),
          );
        }
        const numero = Number(valor);
        if (
          !Number.isFinite(numero) ||
          !Number.isInteger(numero) ||
          numero < 1 ||
          numero > 6
        ) {
          return next(
            new ErrorEntrada("personas debe ser un entero entre 1 y 6."),
          );
        }
        valores.personas = numero;
      } else {
        if (typeof valor !== "string" || !valor.trim()) {
          return next(
            new ErrorEntrada(
              "Los campos de texto son obligatorios y deben ser cadenas no vacías.",
            ),
          );
        }
        valores[campo] = valor.trim();
      }
    }

    if (
      (Object.hasOwn(valores, "email") && !valores.email.includes("@")) ||
      (Object.hasOwn(valores, "sala") &&
        !salasPermitidas.includes(valores.sala)) ||
      (Object.hasOwn(valores, "turno") &&
        !turnosPermitidos.includes(valores.turno)) ||
      (Object.hasOwn(valores, "estado") &&
        !["pendiente", "confirmada"].includes(valores.estado))
    ) {
      return next(
        new ErrorEntrada(
          "El email, la sala, el turno o el estado no son válidos.",
        ),
      );
    }
    req.reservaValidada = valores;
    next();
  };
}

const validarReemplazo = crearValidadorActualizacion(false);
const validarCambioParcial = crearValidadorActualizacion(true);

module.exports = {
  prepararAreaReservas,
  validarReserva,
  validarReemplazo,
  validarCambioParcial,
};
