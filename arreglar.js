const mysql = require('mysql2');
const conexion = mysql.createConnection({
   host: 'sql5.freesqldatabase.com',
    user: 'sql5841739',
    password: 'F3HaCXHA8S',
    database: 'sql5841739',
    port: 3306,
});

conexion.connect((err) => {
  if (err) { console.log("Error:", err.message); return; }
  console.log("Conectado!");
  
  conexion.query("ALTER TABLE lugares ADD COLUMN foto TEXT", (e1) => {
    console.log(e1 ? "foto ya estaba" : "foto lista");
    conexion.query("ALTER TABLE lugares ADD COLUMN fecha_meta DATE", (e2) => {
      console.log(e2 ? "fecha ya estaba" : "fecha lista");
      conexion.query("ALTER TABLE lugares ADD COLUMN logrado TINYINT(1) DEFAULT 0", (e3) => {
        console.log(e3 ? "logrado ya estaba" : "logrado listo");
        conexion.end();
      });
    });
  });
});