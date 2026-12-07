// Middleware-ul care cere token pe rutele de scriere (exercitiul 2a)
import jwt from 'jsonwebtoken'

export function cereToken(req, res, next) {
  const antet = req.headers.authorization ?? '' // antetul Authorization, sau sir gol

  // Antetul lipseste sau nu incepe cu "Bearer "
  if (!antet.startsWith('Bearer ')) {
    return res.status(401).json({ eroare: 'Lipseste tokenul.' })
  }

  try {
    // Se taie "Bearer " (7 caractere) si se verifica semnatura si expirarea
    req.utilizator = jwt.verify(antet.slice(7), process.env.JWT_SECRET)
  } catch {
    // Token stricat, modificat sau expirat: tot 401, dar cu alt mesaj
    return res.status(401).json({ eroare: 'Token invalid sau expirat.' })
  }

  next() // tokenul e valid, cererea merge mai departe la ruta
}
