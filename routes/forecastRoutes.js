const express = require('express');
const router = express.Router();
const { query } = require('../db');

// GET all forecasts (only forecast fields required by UI)
router.get('/forecast', async (req, res) => {
    try {
        const result = await query(
            'SELECT id, date, f_temp, f_pressure, forecast FROM weather ORDER BY date DESC'
        );
        res.status(200).json(result.rows);
    } catch (error) {
        res.status(500).json({ error: 'Internal Server Error fetching forecasts.' });
    }
});

// GET single forecast by id
router.get('/forecast/:id', async (req, res) => {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ error: 'Invalid id' });
    try {
        const result = await query(
            'SELECT id, date, f_temp, f_pressure, forecast FROM weather WHERE id = $1',
            [id]
        );
        if (result.rowCount === 0) return res.status(404).json({ error: 'Not found' });
        res.status(200).json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ error: 'Internal Server Error fetching forecast.' });
    }
});

// CREATE a forecast entry (requires all non-null fields for weather table)
router.post('/forecast', async (req, res) => {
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
        res.status(500).json({ error: error.message || 'Internal Server Error creating forecast.' });
    }
});

// UPDATE a forecast (only forecast fields will be returned by GET endpoints)
router.put('/forecast/:id', async (req, res) => {
    const id = parseInt(req.params.id, 10);
    const { date, f_temp, f_pressure, forecast } = req.body;
    if (isNaN(id)) return res.status(400).json({ error: 'Invalid id' });
    try {
        const result = await query(
            'UPDATE weather SET date = $1, f_temp = $2, f_pressure = $3, forecast = $4 WHERE id = $5 RETURNING id',
            [date, f_temp, f_pressure, forecast, id]
        );
        if (result.rowCount === 0) return res.status(404).json({ error: 'Not found' });
        res.status(200).json({ id: result.rows[0].id });
    } catch (error) {
        res.status(500).json({ error: error.message || 'Internal Server Error updating forecast.' });
    }
});

// DELETE a forecast
router.delete('/forecast/:id', async (req, res) => {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ error: 'Invalid id' });
    try {
        const result = await query('DELETE FROM weather WHERE id = $1 RETURNING id', [id]);
        if (result.rowCount === 0) return res.status(404).json({ error: 'Not found' });
        res.status(200).json({ id: result.rows[0].id });
    } catch (error) {
        res.status(500).json({ error: error.message || 'Internal Server Error deleting forecast.' });
    }
});

module.exports = router;
