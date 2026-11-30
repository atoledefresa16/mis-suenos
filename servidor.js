const express = require('express');
const mysql = require('mysql2');
const bcrypt = require('bcryptjs');
const cors = require('cors');
const path = require('path');

const app = express();
app.use(express.json());
app.use(cors());
app.use(express.static(path.join(__dirname)));

const conexion = mysql.createConnection({
    host: 'sql5.freesqldatabase.com',
    user: 'sql5841739',
    password: 'F3HaCXHA8S',
    database: 'sql5841739',
    port: 3306,
    connectTimeout: 30000
});

conexion.connect((err) => {
    if (err) {
        console.log('Error conectando:', err);
        return;
    }
    console.log('Conectado a la base de datos!');
});

// REGISTRAR USUARIO
app.post('/registro', async (req, res) => {
    const { nombre, correo, contrasena } = req.body;

    if (!nombre || !correo || !contrasena) {
        return res.json({ error: 'Faltan datos' });
    }

    const contrasena_hash = await bcrypt.hash(contrasena, 10);

    conexion.query(
        'INSERT INTO usuarios (nombre, correo, contrasena_hash, fecha_registro) VALUES (?, ?, ?, NOW())',
        [nombre, correo, contrasena_hash],
        (err, resultado) => {
            if (err) {
  console.log(err);
  if (err.code === 'ER_DUP_ENTRY') {
    return res.json({ error: 'Ese correo ya existe' });
  }
  return res.json({ error: 'Error real: ' + err.message });
}

            // Le creamos su mapa automáticamente
            const usuario_id = resultado.insertId;
         conexion.query(
  'INSERT INTO mapas (usuario_id, titulo, fecha_creacion) VALUES (?, ?, NOW())',
  [usuario_id, 'Mi mapa'],
                () => {
                    res.json({ mensaje: 'Usuario creado!', id: usuario_id });
                }
            );
        }
    );
});

// INICIAR SESIÓN
app.post('/login', (req, res) => {
    const { correo, contrasena } = req.body;

    conexion.query(
        'SELECT * FROM usuarios WHERE correo = ?',
        [correo],
        async (err, resultados) => {
            if (err || resultados.length === 0) {
                return res.json({ error: 'Correo o contraseña incorrectos' });
            }
            const usuario = resultados[0];
            const coincide = await bcrypt.compare(contrasena, usuario.contrasena_hash);
            if (!coincide) {
                return res.json({ error: 'Correo o contraseña incorrectos' });
            }
            res.json({ mensaje: 'Bienvenido ' + usuario.nombre, id: usuario.id, nombre: usuario.nombre });
        }
    );
});
// LUGARES
app.get("/api/lugares", (req, res) => {
  conexion.query("SELECT * FROM lugares ORDER BY id DESC", (err, filas) => {
    if (err) return res.json({ error: err.message });
    res.json(filas);
  });
});

app.post("/api/lugares", (req, res) => {
const { nombre, descripcion, latitud, longitud, foto, fecha_meta, logrado, mapa_id, frase } = req.body;
  conexion.query(
    "INSERT INTO lugares (mapa_id, nombre, descripcion, latitud, longitud, foto, fecha_meta, logrado, frase ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
    [mapa_id || null, nombre, descripcion, latitud, longitud, foto || null, fecha_meta || null, logrado ? 1 : 0, frase],
    (err, resultado) => {
      if (err) return res.json({ error: 'Error real: ' + err.message });
      res.json({ mensaje: 'Lugar guardado!', id: resultado.insertId });
    }
  );
});

app.put("/api/lugares/:id", (req, res) => {
  const { logrado } = req.body;
  conexion.query(
    "UPDATE lugares SET logrado = ? WHERE id = ?",
    [logrado ? 1 : 0, req.params.id],
    (err) => {
      if (err) return res.json({ error: err.message });
      res.json({ mensaje: 'Actualizado!' });
    }
  );
});
app.listen(process.env.PORT || 3000, () => {
    console.log('Servidor corriendo en http://localhost:3000');
});