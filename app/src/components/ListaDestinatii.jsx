// Grila de carduri cu destinatii (anexa A.4)
import DestinatieCard from './DestinatieCard.jsx'

export default function ListaDestinatii({ destinatii, onToggle, onSterge, autentificat }) {
  // Daca lista e goala, afiseaza un mesaj in locul grilei
  if (destinatii.length === 0) {
    return <p className="info">Nu exista nicio destinatie.</p>
  }

  return (
    <div className="lista">
      {/* Cate un card pentru fiecare destinatie; autentificat se da mai departe */}
      {destinatii.map((destinatie) => (
        <DestinatieCard
          key={destinatie.id}
          destinatie={destinatie}
          onToggle={onToggle}
          onSterge={onSterge}
          autentificat={autentificat}
        />
      ))}
    </div>
  )
}
