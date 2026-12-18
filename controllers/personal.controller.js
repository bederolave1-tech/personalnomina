// CONTROLADOR: recibe la petición, valida, llama al modelo y elige la vista.

const Personal = require("../models/personal.model");

// Dibuja la página: siempre trae la lista actual desde la base de datos.
// Si la base de datos no responde, muestra un mensaje en vez de romperse.
async function renderizar(res, { status = 200, nombre = "", edad = "", error = null, guardado = false }) {
  let personas = [];
  try {
    personas = await Personal.listar();
  } catch (err) {
    console.error(err);
    status = 500;
    error = error || "No se pudo conectar con la base de datos. Revisa que MySQL esté encendido.";
  }
  res.status(status).render("index", { nombre, edad, personas, error, guardado });
}

// GET /
exports.mostrarFormulario = (req, res) => {
  renderizar(res, { guardado: req.query.guardado === "1" });
};

// POST /guardar
exports.guardar = async (req, res) => {
  // Los datos del formulario llegan en req.body, siempre como texto
  const nombre = (req.body.nombre || "").trim();
  const edad = (req.body.edad || "").trim();
  const edadNum = Number(edad);

  // Validar en el servidor (nunca confiar solo en el navegador)
  if (nombre === "" || nombre.length > 100) {
    return renderizar(res, {
      status: 400,
      nombre,
      edad,
      error: "Escribe un nombre (máximo 100 letras)."
    });
  }

  if (edad === "" || !Number.isInteger(edadNum) || edadNum < 0 || edadNum > 120) {
    return renderizar(res, {
      status: 400,
      nombre,
      edad,
      error: "La edad debe ser un número entero entre 0 y 120."
    });
  }

  try {
    await Personal.crear(nombre, edadNum);
    // Redirigir después de guardar: si la persona recarga la página (F5),
    // el navegador NO vuelve a enviar el formulario y no se duplica el registro.
    res.redirect("/?guardado=1");
  } catch (err) {
    console.error(err);
    renderizar(res, {
      status: 500,
      nombre,
      edad,
      error: "No se pudo guardar en la base de datos. Inténtalo de nuevo."
    });
  }
};
