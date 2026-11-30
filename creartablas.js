console.log('probando...');
const mysql = require('mysql2');

const conexion = mysql.createConnection({
    host: 'sql5.freesqldatabase.com',
    user: 'sql5841739',
    password: 'F3HaCXHA8S',
    database: 'sql5841739',
    port: 3306,
    connectTimeout: 30000,
    multipleStatements: true
});

const sql = `
CREATE TABLE IF NOT EXISTS usuarios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    correo VARCHAR(150) NOT NULL UNIQUE,
    contrasena_hash VARCHAR(255) NOT NULL,
    fecha_registro DATETIME
);

CREATE TABLE IF NOT EXISTS mapas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    usuario_id INT NOT NULL UNIQUE,
    titulo VARCHAR(150) DEFAULT 'Mi mapa',
    configuracion TEXT,
    fecha_creacion DATETIME,
    fecha_actualizacion DATETIME,
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS lugares (
    id INT AUTO_INCREMENT PRIMARY KEY,
    mapa_id INT NOT NULL,
    nombre VARCHAR(150) NOT NULL,
    descripcion TEXT,
    latitud DECIMAL(10,7) NOT NULL,
    longitud DECIMAL(10,7) NOT NULL,
    color VARCHAR(30) DEFAULT '#c77e91',
foto TEXT,
fecha_meta DATE,
logrado TINYINT(1) DEFAULT 0,
fecha_creacion DATETIME,
    FOREIGN KEY (mapa_id) REFERENCES mapas(id) ON DELETE CASCADE
);
`;

conexion.query(sql, (err) => {
    if (err) {
        console.error('Error creando tablas: ', err);
        return;
    }
    console.log('¡Tablas creadas!');
    conexion.end();
});