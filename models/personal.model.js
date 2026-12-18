// MODELO: el único archivo que habla con la base de datos.
// No sabe nada de HTTP, ni de req/res, ni de HTML.

const db = require("../config/db");

const Personal = {
  // INSERT: guarda una persona y devuelve el código que MySQL le asignó.
  // Los signos ? se llenan con el arreglo [nombre, edad]: así se evita
  // la inyección SQL (nunca se pegan los datos dentro del texto de la consulta).
  async crear(nombre, edad) {
    const sql = "INSERT INTO personal (nombre, edad) VALUES (?, ?)";
    const [resultado] = await db.execute(sql, [nombre, edad]);
    return resultado.insertId;
  },

  // SELECT: devuelve todas las personas, la más reciente primero.
  async listar() {
    const sql = "SELECT codigo, nombre, edad FROM personal ORDER BY codigo DESC";
    const [filas] = await db.execute(sql);
    return filas;
  }
};

module.exports = Personal;
