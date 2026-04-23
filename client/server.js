const express = require('express');
const path = require('path');
const app = express();
const PORT = 8080;

app.use(express.static('.'));

app.listen(PORT, '0.0.0.0', () => {
    console.log(`Servidor corriendo en http://localhost:${PORT}`);
});