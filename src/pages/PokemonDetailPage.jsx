import { useEffect, useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import {
  fetchPokemonDetails,
  clearSelectedPokemon,
} from '../features/pokemon/pokemonSlice'
import LoadingSpinner from '../components/LoadingSpinner'
import ErrorMessage from '../components/ErrorMessage'
import TypeBadge from '../components/TypeBadge'
import { capitalizeFirst, formatId, formatStatName } from '../utils/format'
import { useDispatch, useSelector } from 'react-redux'

export default function PokemonDetailPage() {
  const { name } = useParams()
  const dispatch = useDispatch()
  const navigate = useNavigate()

  const { selectedPokemon, status, error } = useSelector(
    (state) => state.pokemon,
  )

  const [activeTab, setActiveTab] = useState('about')

  // Fetch Pokémon details when component mounts
  useEffect(() => {
    if (name) {
      dispatch(fetchPokemonDetails(name))
    }

    // Cleanup when component unmounts
    return () => {
      dispatch(clearSelectedPokemon())
    }
  }, [dispatch, name])

  // Handle retry after error
  const handleRetry = () => {
    if (name) {
      dispatch(fetchPokemonDetails(name))
    }
  }

  // Handle back navigation
  const handleBack = () => {
    navigate(-1)
  }

  // Show loading state
  if (status === 'loading' && !selectedPokemon) {
    return (
      <div className="container">
        <button onClick={handleBack} className="btn btn-secondary back-btn">
          ← Back
        </button>
        <LoadingSpinner message="Loading Pokémon details..." />
      </div>
    )
  }

  // Show error state
  if (status === 'failed') {
    return (
      <div className="container">
        <button onClick={handleBack} className="btn btn-secondary back-btn">
          ← Back
        </button>
        <ErrorMessage error={error} onRetry={handleRetry} />
      </div>
    )
  }

  // Show not found state
  if (status === 'succeeded' && !selectedPokemon) {
    return (
      <div className="container">
        <button onClick={handleBack} className="btn btn-secondary back-btn">
          ← Back
        </button>
        <div className="not-found">
          <h2>Pokémon not found</h2>
          <p>The Pokémon "{name}" could not be found.</p>
          <Link to="/" className="btn btn-primary mt-4">
            Browse All Pokémon
          </Link>
        </div>
      </div>
    )
  }

  // Format data for display
  const pokemon = selectedPokemon
  const formattedName = capitalizeFirst(pokemon.name)
  const formattedId = formatId(pokemon.id)
  const weightInKg = (pokemon.weight / 10).toFixed(1)
  const heightInM = (pokemon.height / 10).toFixed(1)

  // Get main image (prefer official artwork)
  const mainImage =
    pokemon.sprites.other?.['official-artwork']?.front_default ||
    pokemon.sprites.front_default ||
    'https://via.placeholder.com/300?text=POKEMON'

  // Get abilities
  const abilities = pokemon.abilities.map((a) => ({
    name: capitalizeFirst(a.ability.name.replace('-', ' ')),
    isHidden: a.is_hidden,
  }))

  // Get stats
  const stats = pokemon.stats || []

  return (
    <div className="container">
      {/* Back button */}
      <button onClick={handleBack} className="btn btn-secondary back-btn">
        ← Back to Pokémon List
      </button>

      {/* Pokémon Header */}
      <div className="pokemon-header">
        <div className="pokemon-header-info">
          <h1 className="pokemon-name">{formattedName}</h1>
          <p className="pokemon-id">{formattedId}</p>
        </div>
      </div>

      {/* Main Content */}
      <div className="pokemon-detail">
        {/* Image Section */}
        <div className="pokemon-image-section">
          <div className="image-container">
            <img
              src={mainImage}
              alt={pokemon.name}
              className="pokemon-main-image"
              onError={(e) => {
                e.target.src = 'https://via.placeholder.com/300?text=POKEMON'
              }}
            />
          </div>

          {/* Types */}
          <div className="types-section">
            <h3>Type</h3>
            <div className="types-container">
              {pokemon.types.map((type, index) => (
                <TypeBadge key={index} type={type.name} />
              ))}
            </div>
          </div>
        </div>

        {/* Details Section */}
        <div className="pokemon-details-section">
          {/* Tabs */}
          <div className="tabs">
            <button
              className={`tab ${activeTab === 'about' ? 'active' : ''}`}
              onClick={() => setActiveTab('about')}
            >
              About
            </button>
            <button
              className={`tab ${activeTab === 'stats' ? 'active' : ''}`}
              onClick={() => setActiveTab('stats')}
            >
              Base Stats
            </button>
            <button
              className={`tab ${activeTab === 'abilities' ? 'active' : ''}`}
              onClick={() => setActiveTab('abilities')}
            >
              Abilities
            </button>
          </div>

          {/* Tab Content */}
          <div className="tab-content">
            {activeTab === 'about' && (
              <div className="about-content">
                <div className="detail-row">
                  <span className="detail-label">Species</span>
                  <span className="detail-value">Pokémon</span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Height</span>
                  <span className="detail-value">{heightInM} m</span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Weight</span>
                  <span className="detail-value">{weightInKg} kg</span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Base Experience</span>
                  <span className="detail-value">
                    {pokemon.base_experience} XP
                  </span>
                </div>
              </div>
            )}

            {activeTab === 'stats' && (
              <div className="stats-content">
                {stats.map((stat, index) => (
                  <div key={index} className="stat-row">
                    <span className="stat-label">
                      {formatStatName(stat.name)}
                    </span>
                    <div className="stat-bar-container">
                      <div
                        className="stat-bar"
                        style={{
                          width: `${(Math.min(stat.value, 255) / 255) * 100}%`,
                          backgroundColor: getStatColor(stat.value),
                        }}
                      >
                        <span className="stat-value">{stat.value}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'abilities' && (
              <div className="abilities-content">
                {abilities.map((ability, index) => (
                  <div key={index} className="ability-item">
                    <span className="ability-name">{ability.name}</span>
                    {ability.isHidden && (
                      <span className="ability-tag">Hidden Ability</span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Additional Images */}
      {pokemon.sprites.front_default && (
        <div className="additional-images">
          <h3>Sprites</h3>
          <div className="sprites-grid">
            {pokemon.sprites.front_default && (
              <img
                src={pokemon.sprites.front_default}
                alt={`${pokemon.name} front`}
                className="sprite"
              />
            )}
            {pokemon.sprites.back_default && (
              <img
                src={pokemon.sprites.back_default}
                alt={`${pokemon.name} back`}
                className="sprite"
              />
            )}
            {pokemon.sprites.front_shiny && (
              <img
                src={pokemon.sprites.front_shiny}
                alt={`${pokemon.name} shiny front`}
                className="sprite"
              />
            )}
          </div>
        </div>
      )}
    </div>
  )
}

// Helper function for stat bar colors
function getStatColor(value) {
  if (value >= 150) return '#ef4444' // red for very high
  if (value >= 100) return '#f59e0b' // orange for high
  if (value >= 75) return '#10b981' // green for good
  if (value >= 50) return '#3b82f6' // blue for average
  return '#6b7280' // gray for low
}
