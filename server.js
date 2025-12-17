const express = require('express');
const cors = require("cors");
require('dotenv').config();

const { query } = require('./db');

const app = express();

const port = process.env.PORT || 3000;
app.use(cors());
app.use(express.json());

const forecastRoutes = require('./routes/forecastRoutes');
const locationRoutes = require('./routes/locationRoutes');

app.use('/api', forecastRoutes);
app.use('/api', locationRoutes);

app.get('/', (req, res) => {
    res.send('The server API is running.');
});

app.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
});
