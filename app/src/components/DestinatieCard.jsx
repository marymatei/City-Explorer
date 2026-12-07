// Cardul unei destinatii (anexa A.4): butoane pentru cont, eticheta pentru vizitator
export default function DestinatieCard({ destinatie, onToggle, onSterge, autentificat }) {
  const { id, oras, tara, zile, vizitat } = destinatie

  return (
    // Cardul vizitat primeste in plus clasa vizitat (fundal verde)
    <article className={vizitat ? 'card vizitat' : 'card'}>
      <h3>{oras}</h3>
      <p className="tara">{tara}</p>
      <p className="zile">{zile} zile</p>

      {autentificat ? (
        <>
          {/* Cu cont: butonul de vizitat si butonul Sterge */}
          <button type="button" onClick={() => onToggle(id)}>
            {vizitat ? 'Vizitat' : 'Marcheaza vizitat'}
          </button>
          <button type="button" className="sterge" onClick={() => onSterge(id)}>
            Sterge
          </button>
        </>
      ) : (
        // Vizitator: doar o eticheta cu starea, fara butoane
        <p className="eticheta">{vizitat ? 'Vizitat' : 'Nevizitat'}</p>
      )}
    </article>
  )
}
