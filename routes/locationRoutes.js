const express = require('express');
const router = express.Router();
const { query } = require('../db');

// GET all locations (expose id, location, p_temp, p_pressure)
router.get('/location', async (req, res) => {
    try {
        const result = await query('SELECT id, location, p_temp, p_pressure FROM weather ORDER BY id DESC');
        res.status(200).json(result.rows);
    } catch (error) {
        res.status(500).json({ error: 'Internal Server Error fetching locations.' });
    }
});

// GET single location by id
router.get('/location/:id', async (req, res) => {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ error: 'Invalid id' });
    try {
        const result = await query('SELECT id, location, p_temp, p_pressure FROM weather WHERE id = $1', [id]);
        if (result.rowCount === 0) return res.status(404).json({ error: 'Not found' });
        res.status(200).json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ error: 'Internal Server Error fetching location.' });
    }
});

// CREATE a location entry (requires fields for weather table)
router.post('/location', async (req, res) => {
    const { location, date, p_temp, p_pressure, forecast, f_temp, f_pressure } = req.body;
    if (!location || !date || p_temp === undefined || p_pressure === undefined || !forecast || f_temp === undefined || f_pressure === undefined) {
        return res.status(400).json({ error: 'Missing required fields' });
    }
    try {
        const result = await query(
            'INSERT INTO weather (location, date, p_temp, p_pressure, forecast, f_temp, f_pressure) VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING id',
            [location, date, p_temp, p_pressure, forecast, f_temp, f_pressure]
        );
        res.status(201).json({ id: result.rows[0].id });
    } catch (error) {
        res.status(500).json({ error: error.message || 'Internal Server Error creating location.' });
    }
});

// UPDATE location fields (location, p_temp, p_pressure)
router.put('/location/:id', async (req, res) => {
    const id = parseInt(req.params.id, 10);
    const { location, p_temp, p_pressure } = req.body;
    if (isNaN(id)) return res.status(400).json({ error: 'Invalid id' });
    try {
        const result = await query(
            'UPDATE weather SET location = $1, p_temp = $2, p_pressure = $3 WHERE id = $4 RETURNING id',
            [location, p_temp, p_pressure, id]
        );
        if (result.rowCount === 0) return res.status(404).json({ error: 'Not found' });
        res.status(200).json({ id: result.rows[0].id });
    } catch (error) {
        res.status(500).json({ error: error.message || 'Internal Server Error updating location.' });
    }
});

// DELETE a location row
router.delete('/location/:id', async (req, res) => {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ error: 'Invalid id' });
    try {
        const result = await query('DELETE FROM weather WHERE id = $1 RETURNING id', [id]);
        if (result.rowCount === 0) return res.status(404).json({ error: 'Not found' });
        res.status(200).json({ id: result.rows[0].id });
    } catch (error) {
        res.status(500).json({ error: error.message || 'Internal Server Error deleting location.' });
    }
});

module.exports = router;
