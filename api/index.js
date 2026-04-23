const express = require('express');
const cors = require('cors');
const redis = require('redis');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

const client = redis.createClient({
    url: 'redis://redis-db:6379'
});

// Avisa si la conexion falla
client.on('error', (err) => console.error('Error en el cliente de redis', err));


app.post('/lugares', async (req, res) => {
    console.log("Datos recibidos", req.body); // para verificar que estamos recibiendo los datos correctamente
    const { nombre, latitud, longitud, categoria } = req.body;
    if (!nombre || !latitud || !longitud || !categoria) {
        return res.status(400).json({
            error: 'Faltan datos requeridos',
            recibido: req.body
         });
    }   

    try {
        // Agrega el lugar a Redis usando GEOADD
        await client.geoAdd(categoria, {
            longitude: parseFloat(longitud),    // convertimos a numero 
            latitude: parseFloat(latitud), 
            member: nombre  // el nombre del lugar actua como id en ese grupo
        });
        // si todo sale bien, respondemos con un mensaje de exito
        res.status(201).json({ message: 'Lugar agregado exitosamente' });
    } catch (error) {
        console.error('Error al agregar lugar:', error);
        res.status(500).json({ error: 'Error al agregar lugar' });
        }
});

app.get('/lugares/cercanos', async (req, res) => {
    const { latitud, longitud, categoria } = req.query;

    if (!latitud || !longitud || !categoria) {
        return res.status(400).json({ error: 'Faltan parámetros requeridos: latitud, longitud, categoria' });
    }

    try {
        const lugaresCercanos = await client.geoSearchWith(
            categoria,
            { longitude: parseFloat(longitud), latitude: parseFloat(latitud) },
            { radius: 5, unit: 'km' },
            ['WITHDIST'],
            { SORT: 'ASC' }
        );
        const resultado = lugaresCercanos.map(lugar => ({
            nombre: lugar.member,
            distancia: `${parseFloat(lugar.distance).toFixed(2)} km`
        }));
        res.json({ puntos_encontrados: resultado });
    } catch (error) {
        console.error('Error al buscar lugares cercanos:', error);
        res.status(500).json({ error: 'Error al buscar lugares cercanos' });
    }  
});

const PORT = 3000;

// Conectamos a Redis PRIMERO y luego iniciamos el servidor
client.connect()
    .then(() => {
        console.log('Conectado a Redis correctamente');
        app.listen(PORT, () => {
            console.log(`Servidor escuchando en http://localhost:${PORT}`);
        });
    })
    .catch((err) => {
        console.error('No se pudo conectar a Redis:', err);
        process.exit(1);
    });