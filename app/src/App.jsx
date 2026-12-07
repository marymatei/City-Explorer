// Componenta principala a aplicatiei City Explorer
import { useEffect, useState } from 'react'
import { getNevizitate, totalZile } from './utils/destinatii.js'
import { getDestinatii, postDestinatie, patchVizitat, stergeDestinatie } from './api/destinatii.js'
import { citesteSesiune, scrieSesiune, stergeSesiune } from './sesiune.js'
import ListaDestinatii from './components/ListaDestinatii.jsx'
import FormularDestinatie from './components/FormularDestinatie.jsx'
import Rezumat from './components/Rezumat.jsx'
import Cautare from './components/Cautare.jsx'
import PanouStatistici from './components/PanouStatistici.jsx'
import PaginaAutentificare from './components/PaginaAutentificare.jsx'
import BaraCont from './components/BaraCont.jsx'
import './App.css'

// Transforma eroarea unei operatii de scriere intr-un mesaj pentru pagina (exercitiul 3f)
function explica(error) {
  if (error.message.includes('401')) {
    return 'Serverul a refuzat operatia: sesiunea nu este valabila.'
  }
  return `Operatia nu a reusit: ${error.message}`
}

export default function App() {
  const [sesiune, setSesiune] = useState(citesteSesiune) // sesiunea, citita la pornire din localStorage
  const [destinatii, setDestinatii] = useState([])       // lista adusa de la server
  const [incarcare, setIncarcare] = useState(true)       // true cat timp se asteapta raspunsul
  const [eroare, setEroare] = useState(null)             // eroarea de la incarcarea listei
  const [mesaj, setMesaj] = useState(null)               // eroarea unei operatii de scriere (stare separata)
  const [seTrimite, setSeTrimite] = useState(false)      // true cat timp se trimite formularul
  const [cautare, setCautare] = useState('')             // textul din campul de cautare

  // La pornire, aduce destinatiile de la server (o singura data, lista de dependente goala)
  useEffect(() => {
    async function incarca() {
      try {
        const lista = await getDestinatii()
        setDestinatii(lista)
      } catch (err) {
        setEroare(err.message)
      } finally {
        setIncarcare(false) // se opreste indicatorul si la reusita, si la eroare
      }
    }

    incarca()
  }, [])

  // Intrarea in cont: se salveaza sesiunea cu rolul utilizator
  function handleIntrare(token, email) {
    const noua = { rol: 'utilizator', email, token }
    scrieSesiune(noua)
    setSesiune(noua)
    setMesaj(null)
  }

  // Intrarea ca vizitator: nicio cerere, doar rolul scris in browser
  function handleVizitator() {
    const noua = { rol: 'vizitator' }
    scrieSesiune(noua)
    setSesiune(noua)
    setMesaj(null)
  }

  // Iesirea din cont: se sterge sesiunea si revine ecranul de autentificare
  function handleIesire() {
    stergeSesiune()
    setSesiune(null)
    setMesaj(null)
  }

  // Marcheaza o destinatie ca vizitata / nevizitata, pe server
  async function handleToggle(id) {
    const destinatie = destinatii.find((d) => d.id === id)

    try {
      const salvata = await patchVizitat(id, !destinatie.vizitat, sesiune.token)
      // Inlocuieste in stare destinatia veche cu cea intoarsa de server
      setDestinatii((curent) => curent.map((d) => (d.id === id ? salvata : d)))
      setMesaj(null)
    } catch (err) {
      setMesaj(explica(err))
    }
  }

  // Adauga o destinatie noua, pe server
  async function handleAdd(destinatie) {
    setSeTrimite(true)

    try {
      const salvata = await postDestinatie(destinatie, sesiune.token)
      // In stare se pune obiectul intors de server (are id)
      setDestinatii((curent) => [...curent, salvata])
      setMesaj(null)
    } catch (err) {
      setMesaj(explica(err))
    } finally {
      setSeTrimite(false)
    }
  }

  // Sterge o destinatie; cardul dispare abia dupa ce serverul a confirmat
  async function handleSterge(id) {
    try {
      await stergeDestinatie(id, sesiune.token)
      setDestinatii((curent) => curent.filter((d) => d.id !== id))
      setMesaj(null)
    } catch (err) {
      setMesaj(explica(err))
    }
  }

  // Fara sesiune se arata ecranul de autentificare (scris dupa toate hook-urile)
  if (!sesiune) {
    return <PaginaAutentificare onIntrare={handleIntrare} onVizitator={handleVizitator} />
  }

  const autentificat = sesiune.rol === 'utilizator' // calculat la fiecare randare
  const nevizitate = getNevizitate(destinatii)

  // Filtrarea dupa textul cautat, in browser (fara cereri catre server)
  const text = cautare.trim().toLowerCase()
  const afisate = destinatii.filter(
    (d) => d.oras.toLowerCase().includes(text) || d.tara.toLowerCase().includes(text),
  )

  return (
    <main>
      <h1>City Explorer</h1>
      <BaraCont sesiune={sesiune} onIesire={handleIesire} />

      {/* Mesajul cat timp se incarca */}
      {incarcare && <p className="stare">Se incarca destinatiile...</p>}

      {/* Mesajul de eroare, daca incarcarea listei a esuat */}
      {!incarcare && eroare && (
        <p className="stare eroare">Nu am putut incarca datele: {eroare}</p>
      )}

      {/* Aplicatia propriu-zisa, dupa ce au sosit datele */}
      {!incarcare && !eroare && (
        <>
          <Rezumat
            total={destinatii.length}
            nevizitate={nevizitate.length}
            zile={totalZile(nevizitate)}
          />

          {/* Formularul doar cu cont; pentru vizitator, un rand care spune de ce lipseste */}
          {autentificat ? (
            <FormularDestinatie onAdd={handleAdd} seTrimite={seTrimite} />
          ) : (
            <p className="doar-citire">Esti vizitator: poti vedea lista, dar pentru a adauga, marca sau sterge destinatii trebuie sa intri in cont.</p>
          )}

          {/* Refuzul serverului la o operatie de scriere, fara sa strice pagina */}
          {mesaj && <p className="stare eroare">{mesaj}</p>}

          <Cautare valoare={cautare} onChange={setCautare} />
          <PanouStatistici />

          {/* Nicio destinatie in aplicatie */}
          {destinatii.length === 0 && (
            <p className="gol">Nu exista nicio destinatie.</p>
          )}

          {/* Exista destinatii, dar cautarea nu gaseste nimic */}
          {destinatii.length > 0 && afisate.length === 0 && (
            <p className="gol">Niciun rezultat pentru "{cautare}".</p>
          )}

          {/* Lista de carduri */}
          {afisate.length > 0 && (
            <ListaDestinatii
              destinatii={afisate}
              onToggle={handleToggle}
              onSterge={handleSterge}
              autentificat={autentificat}
            />
          )}
        </>
      )}
    </main>
  )
}
