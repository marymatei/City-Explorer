// Sesiunea din browser (anexa A.1): un singur obiect, sub o singura cheie
const CHEIE = 'sesiune'

// Citeste sesiunea salvata in browser. Intoarce null daca nu exista sau e stricata.
export function citesteSesiune() {
  try {
    return JSON.parse(localStorage.getItem(CHEIE))
  } catch {
    return null
  }
}

// Salveaza sesiunea in browser, ca text JSON
export function scrieSesiune(sesiune) {
  localStorage.setItem(CHEIE, JSON.stringify(sesiune))
}

// Sterge sesiunea din browser (iesirea din cont)
export function stergeSesiune() {
  localStorage.removeItem(CHEIE)
}
