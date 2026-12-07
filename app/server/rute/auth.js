// Rutele conturilor: POST /api/auth/inregistrare si POST /api/auth/autentificare (exercitiul 1)
import { Router } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { pool } from '../db.js'

const router = Router()

// POST /api/auth/inregistrare - creeaza un cont nou (exercitiul 1b)
router.post('/inregistrare', async (req, res) => {
  const { email, parola } = req.body ?? {} // datele trimise de client

  // Verificarea emailului: sir de caractere care contine @
  if (typeof email !== 'string' || !email.includes('@')) {
    return res.status(400).json({ eroare: 'Emailul trebuie sa contina @.' })
  }

  // Verificarea parolei: sir de cel putin 8 caractere
  if (typeof parola !== 'string' || parola.length < 8) {
    return res.status(400).json({ eroare: 'Parola trebuie sa aiba cel putin 8 caractere.' })
  }

  // In baza se pune hash-ul parolei, nu parola; 10 este costul
  const hash = await bcrypt.hash(parola, 10)

  try {
    const [rezultat] = await pool.query(
      'INSERT INTO utilizatori (email, parola_hash) VALUES (?, ?)',
      [email, hash],
    )

    // 201 = creat; raspunsul nu contine nici parola, nici hash-ul
    res.status(201).json({ id: String(rezultat.insertId), email })
  } catch (error) {
    // Al doilea cont cu acelasi email loveste constrangerea UNIQUE
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ eroare: 'Exista deja un cont cu acest email.' })
    }
    throw error // orice alta eroare merge mai departe, iar Express raspunde cu 500
  }
})

// POST /api/auth/autentificare - verifica parola si emite tokenul (exercitiul 1c)
router.post('/autentificare', async (req, res) => {
  const { email, parola } = req.body ?? {}

  // Cauta contul dupa email
  const [randuri] = await pool.query(
    'SELECT id, email, parola_hash FROM utilizatori WHERE email = ?',
    [email],
  )
  const utilizator = randuri[0] // undefined daca emailul nu exista

  // Parola se compara doar daca exista contul; altfel ramane false
  const corecta = utilizator ? await bcrypt.compare(String(parola), utilizator.parola_hash) : false

  // Acelasi raspuns pentru email inexistent si pentru parola gresita
  if (!corecta) {
    return res.status(401).json({ eroare: 'Email sau parola gresite.' })
  }

  // Tokenul: id-ul utilizatorului si emailul, semnate cu cheia din .env, valabil 2 ore
  const token = jwt.sign(
    { sub: String(utilizator.id), email: utilizator.email },
    process.env.JWT_SECRET,
    { expiresIn: '2h' },
  )

  res.json({ token, email: utilizator.email })
})

export default router
