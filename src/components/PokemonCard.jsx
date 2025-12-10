import { Link } from 'react-router-dom'

export default function PokemonCard({ pokemon }) {
  // Format Pokémon name (capitalize first letter)
  const formattedName =
    pokemon.name.charAt(0).toUpperCase() + pokemon.name.slice(1)

  return (
    <div className="pokemon-card">
      <Link to={`/pokemon/${pokemon.name}`} className="card-link">
        <div className="card-image-container">
          <img
            src={pokemon.imageUrl}
            alt={pokemon.name}
            className="card-image"
            loading="lazy"
            onError={(e) => {
              // Fallback if image fails to load
              e.target.src = 'https://via.placeholder.com/150?text=POKEMON'
            }}
          />
        </div>
        <div className="card-content">
          <h3 className="card-title">{formattedName}</h3>
          <p className="card-id">#{String(pokemon.id).padStart(3, '0')}</p>
        </div>
      </Link>
    </div>
  )
}
