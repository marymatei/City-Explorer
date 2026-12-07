// Functiile prin care interfata vorbeste cu serverul, pentru destinatii
// Rutele de scriere primesc in plus tokenul si il trimit in antetul Authorization (exercitiul 3d)
const API_URL = 'http://localhost:3000/api'

// Aduce lista completa de destinatii (GET) - publica, fara token
export async function getDestinatii() {
  const response = await fetch(`${API_URL}/destinatii`)

  // Daca serverul raspunde cu eroare, oprim si aruncam un mesaj cu codul de stare
  if (!response.ok) {
    throw new Error(`Serverul a raspuns cu ${response.status}`)
  }

  return response.json() // transforma raspunsul din JSON in tablou
}

// Trimite o destinatie noua (POST) si intoarce obiectul salvat, cu id
export async function postDestinatie(destinatie, token) {
  const response = await fetch(`${API_URL}/destinatii`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',  // spune serverului ca trimitem JSON
      Authorization: `Bearer ${token}`,    // tokenul primit la intrarea in cont
    },
    body: JSON.stringify(destinatie),
  })

  if (!response.ok) {
    throw new Error(`Serverul a raspuns cu ${response.status}`)
  }

  return response.json()
}

// Schimba doar campul vizitat al unei destinatii (PATCH)
export async function patchVizitat(id, vizitat, token) {
  const response = await fetch(`${API_URL}/destinatii/${id}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ vizitat }),
  })

  if (!response.ok) {
    throw new Error(`Serverul a raspuns cu ${response.status}`)
  }

  return response.json()
}

// Sterge o destinatie (DELETE); nu intoarce nimic, pentru ca 204 nu are corp
export async function stergeDestinatie(id, token) {
  const response = await fetch(`${API_URL}/destinatii/${id}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  })

  if (!response.ok) {
    throw new Error(`Serverul a raspuns cu ${response.status}`)
  }
}
