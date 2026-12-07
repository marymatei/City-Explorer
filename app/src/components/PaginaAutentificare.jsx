// Ecranul de autentificare (anexa A.2), afisat inaintea listei de destinatii
import { useState } from 'react'
import { autentificare, inregistrare } from '../api/auth.js'

export default function PaginaAutentificare({ onIntrare, onVizitator }) {
  const [mod, setMod] = useState('intrare')         // 'intrare' sau 'cont-nou'
  const [email, setEmail] = useState('')
  const [parola, setParola] = useState('')
  const [eroare, setEroare] = useState(null)        // mesajul venit de la server
  const [seTrimite, setSeTrimite] = useState(false) // true cat timp se asteapta raspunsul

  // Schimba tabul si sterge mesajul de eroare vechi
  function schimbaModul(nou) {
    setMod(nou)
    setEroare(null)
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setEroare(null)
    setSeTrimite(true)

    try {
      // Pe "Cont nou" se creeaza intai contul, apoi se intra direct in el
      if (mod === 'cont-nou') {
        await inregistrare(email, parola)
      }
      const raspuns = await autentificare(email, parola)
      onIntrare(raspuns.token, raspuns.email)
    } catch (error) {
      setEroare(error.message)
    } finally {
      setSeTrimite(false)
    }
  }

  return (
    <main className="poarta">
      <h1>City Explorer</h1>
      <p className="subtitlu">Lista de destinatii se vede de catre oricine. Pentru a o modifica este nevoie de cont.</p>

      {/* Cele doua taburi: cont existent sau cont nou */}
      <div className="taburi">
        <button
          type="button"
          className={mod === 'intrare' ? 'activ' : ''}
          onClick={() => schimbaModul('intrare')}
        >
          Am deja cont
        </button>
        <button
          type="button"
          className={mod === 'cont-nou' ? 'activ' : ''}
          onClick={() => schimbaModul('cont-nou')}
        >
          Cont nou
        </button>
      </div>

      {/* Un singur formular, folosit de ambele taburi */}
      <form onSubmit={handleSubmit}>
        <label htmlFor="email">Email</label>
        <input
          id="email"
          name="email"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
        />

        <label htmlFor="parola">Parola</label>
        <input
          id="parola"
          name="parola"
          type="password"
          value={parola}
          onChange={(event) => setParola(event.target.value)}
          required
        />

        {mod === 'cont-nou' && <p className="indiciu">Cel putin 8 caractere.</p>}
        {eroare && <p className="eroare">{eroare}</p>}

        <button type="submit" disabled={seTrimite}>
          {seTrimite ? 'Se trimite...' : mod === 'cont-nou' ? 'Creeaza contul' : 'Intra in cont'}
        </button>
      </form>

      <p className="separator">sau</p>

      {/* Intrarea fara cont: nu trimite nicio cerere, doar scrie rolul in browser */}
      <button type="button" className="vizitator" onClick={onVizitator}>
        Continua ca vizitator
      </button>
      <p className="nota">Ca vizitator vezi lista, cautarea si statisticile, dar nu poti adauga, marca sau sterge destinatii.</p>
    </main>
  )
}
