// Utility functions for formatting

export const capitalizeFirst = (str) => {
  if (!str) return ''
  return str.charAt(0).toUpperCase() + str.slice(1)
}

export const formatId = (id) => {
  return `#${String(id).padStart(3, '0')}`
}

export const formatStatName = (stat) => {
  // Handle stat names from API
  if (stat.includes('special')) {
    return stat
      .replace('special-', 'Sp. ')
      .replace(/-/g, ' ')
      .split(' ')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ')
  }

  // Handle regular stat names
  return stat
    .replace(/-/g, ' ')
    .split(' ')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
}

export const formatWeight = (weight) => {
  return `${(weight / 10).toFixed(1)} kg`
}

export const formatHeight = (height) => {
  return `${(height / 10).toFixed(1)} m`
}

export const getTypeColor = (type) => {
  const typeColors = {
    normal: '#A8A878',
    fire: '#F08030',
    water: '#6890F0',
    electric: '#F8D030',
    grass: '#78C850',
    ice: '#98D8D8',
    fighting: '#C03028',
    poison: '#A040A0',
    ground: '#E0C068',
    flying: '#A890F0',
    psychic: '#F85888',
    bug: '#A8B820',
    rock: '#B8A038',
    ghost: '#705898',
    dark: '#705848',
    dragon: '#7038F8',
    steel: '#B8B8D0',
    fairy: '#EE99AC',
  }

  return typeColors[type] || '#777777'
}
