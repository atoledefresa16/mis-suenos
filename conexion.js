const mysql = require('mysql2');

const conexion = mysql.createConnection({
    host: 'sql5.freesqldatabase.com',
    user: 'sql5841739',
    password: 'F3HaCXHA8S',
    database: 'sql5841739',
    port: 3306,
    connectTimeout: 30000
});