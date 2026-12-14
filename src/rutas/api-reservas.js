const express = require("express");
const {
  validarReserva,
  validarReemplazo,
  validarCambioParcial,
} = require("../middleware/reservas");

function crearRouterApiReservas(controlador) {
  const router = express.Router();
  router.get("/", controlador.listar);
  router.get("/:id", controlador.detalle);
  router.post("/", validarReserva, controlador.crear);
  router.put("/:id", validarReemplazo, controlador.reemplazar);
  router.patch("/:id", validarCambioParcial, controlador.actualizarParcial);
  router.delete("/:id", controlador.eliminar);
  return router;
}

module.exports = { crearRouterApiReservas };
