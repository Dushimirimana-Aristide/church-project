import cors from 'cors'
import dotenv from 'dotenv'
import express from 'express'
import mysql from 'mysql2/promise'

dotenv.config()

const app = express()
const PORT = process.env.PORT || 5000

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'church_db',
  waitForConnections: true,
  connectionLimit: 10,
})

app.use(cors())
app.use(express.json())

app.get('/api/health', async (_req, res) => {
  try {
    await pool.query('SELECT 1')
    res.json({ ok: true, message: 'Server and database connected.' })
  } catch {
    res.status(500).json({ ok: false, message: 'Database connection failed.' })
  }
})

app.post('/api/login', async (req, res) => {
  const { username, password } = req.body
  if (!username || !password) {
    return res.status(400).json({ message: 'Username and password are required.' })
  }

  try {
    const [rows] = await pool.query(
      'SELECT user_id, username FROM users WHERE username = ? AND password = ? LIMIT 1',
      [username, password],
    )
    if (rows.length === 0) {
      return res.status(401).json({ message: 'Invalid username or password.' })
    }
    return res.json({ message: 'Login successful.', user: rows[0] })
  } catch (error) {
    return res.status(500).json({ message: 'Login failed.', error: error.message })
  }
})

app.get('/api/members', async (_req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM members ORDER BY member_id DESC')
    res.json(rows)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

app.post('/api/members', async (req, res) => {
  const { name, phone } = req.body
  if (!name || !phone) {
    return res.status(400).json({ message: 'Name and phone are required.' })
  }

  try {
    const [result] = await pool.query('INSERT INTO members (name, phone) VALUES (?, ?)', [
      name,
      phone,
    ])
    res.status(201).json({ member_id: result.insertId, name, phone })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

app.put('/api/members/:id', async (req, res) => {
  const { id } = req.params
  const { name, phone } = req.body
  if (!name || !phone) {
    return res.status(400).json({ message: 'Name and phone are required.' })
  }

  try {
    await pool.query('UPDATE members SET name = ?, phone = ? WHERE member_id = ?', [
      name,
      phone,
      id,
    ])
    res.json({ member_id: Number(id), name, phone })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

app.delete('/api/members/:id', async (req, res) => {
  const { id } = req.params
  try {
    await pool.query('DELETE FROM members WHERE member_id = ?', [id])
    res.json({ message: 'Member deleted.' })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

app.get('/api/donations', async (_req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM donations ORDER BY donation_id DESC')
    res.json(rows)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

app.post('/api/donations', async (req, res) => {
  const { member_id, amount, date } = req.body
  if (!member_id || !amount || !date) {
    return res
      .status(400)
      .json({ message: 'member_id, amount, and date are required.' })
  }

  try {
    const [result] = await pool.query(
      'INSERT INTO donations (member_id, amount, date) VALUES (?, ?, ?)',
      [member_id, amount, date],
    )
    res.status(201).json({
      donation_id: result.insertId,
      member_id: Number(member_id),
      amount: Number(amount),
      date,
    })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

app.delete('/api/donations/:id', async (req, res) => {
  const { id } = req.params
  try {
    await pool.query('DELETE FROM donations WHERE donation_id = ?', [id])
    res.json({ message: 'Donation deleted.' })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

app.get('/api/events', async (_req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM events ORDER BY event_id DESC')
    res.json(rows)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

app.post('/api/events', async (req, res) => {
  const { name, date } = req.body
  if (!name || !date) {
    return res.status(400).json({ message: 'name and date are required.' })
  }

  try {
    const [result] = await pool.query('INSERT INTO events (name, date) VALUES (?, ?)', [
      name,
      date,
    ])
    res.status(201).json({ event_id: result.insertId, name, date })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

app.put('/api/events/:id', async (req, res) => {
  const { id } = req.params
  const { name, date } = req.body
  if (!name || !date) {
    return res.status(400).json({ message: 'name and date are required.' })
  }

  try {
    await pool.query('UPDATE events SET name = ?, date = ? WHERE event_id = ?', [
      name,
      date,
      id,
    ])
    res.json({ event_id: Number(id), name, date })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

app.delete('/api/events/:id', async (req, res) => {
  const { id } = req.params
  try {
    await pool.query('DELETE FROM events WHERE event_id = ?', [id])
    res.json({ message: 'Event deleted.' })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`)
})
