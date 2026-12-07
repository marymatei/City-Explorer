// Functiile prin care interfata creeaza un cont si intra in cont (exercitiul 3a)
const API_URL = 'http://localhost:3000/api'

// Trimite email si parola la o ruta de cont si intoarce raspunsul serverului
async function trimite(cale, email, parola) {
  const response = await fetch(`${API_URL}/auth/${cale}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, parola }),
  })

  // Corpul se citeste inainte de verificare: mesajul de eroare este chiar in el
  const date = await response.json()

  if (!response.ok) {
    throw new Error(date.eroare ?? `Serverul a raspuns cu ${response.status}`)
  }

  return date
}

// Creeaza un cont nou; intoarce { id, email }
export function inregistrare(email, parola) {
  return trimite('inregistrare', email, parola)
}

// Intra in cont; intoarce { token, email }
export function autentificare(email, parola) {
  return trimite('autentificare', email, parola)
}
