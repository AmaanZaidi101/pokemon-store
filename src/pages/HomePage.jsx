import React, { useEffect, useState, useCallback } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import {
  fetchPokemon,
  setOffset,
  searchPokemon,
  clearSearch,
  setSearchQuery,
} from '../features/pokemon/pokemonSlice'
import PokemonCard from '../components/PokemonCard'
import LoadingSpinner from '../components/LoadingSpinner'
import ErrorMessage from '../components/ErrorMessage'
import Pagination from '../components/Pagination'
import SearchBar from '../components/SearchBar'

export default function HomePage() {
  const dispatch = useDispatch()
  const {
    pokemonList,
    status,
    error,
    offset,
    limit,
    count,
    nextPage,
    previousPage,
    searchResults,
    searchQuery,
    isSearching,
  } = useSelector((state) => state.pokemon)

  const [currentPage, setCurrentPage] = useState(1)

  const totalPages = Math.max(1, Math.ceil(count / limit))
  const displayList = searchResults.length > 0 ? searchResults : pokemonList
  const displayCount = searchResults.length > 0 ? searchResults.length : count

  // Fetch list when offset/limit changes and we're NOT currently performing a search
  useEffect(() => {
    if (isSearching) {
      // if search is active, skip normal list fetching
      return
    }

    // Avoid overfetching: fetch for current offset/limit.
    dispatch(fetchPokemon({ offset, limit }))
  }, [offset, limit, isSearching, dispatch])

  // Stable handler so SearchBar's onSearch doesn't change identity each render
  const handleSearch = useCallback(
    (term) => {
      const trimmed = term.trim()
      if (!trimmed) {
        // clear search state
        dispatch(clearSearch())
        dispatch(setSearchQuery(''))
        setCurrentPage(1)
        dispatch(setOffset(0))
        return
      }

      // set the query in state (keeps SearchBar in sync), then trigger async search
      dispatch(setSearchQuery(trimmed))
      dispatch(searchPokemon(trimmed))
      setCurrentPage(1)
    },
    [dispatch],
  )

  const handleClearSearch = useCallback(() => {
    dispatch(clearSearch())
    dispatch(setSearchQuery(''))
    setCurrentPage(1)
    dispatch(setOffset(0))
  }, [dispatch])

  const handleRetry = useCallback(() => {
    if (searchQuery) {
      dispatch(searchPokemon(searchQuery))
    } else {
      dispatch(fetchPokemon({ offset, limit }))
    }
  }, [dispatch, searchQuery, offset, limit])

  const handlePageChange = (page) => {
    setCurrentPage(page)
    const newOffset = (page - 1) * limit
    dispatch(setOffset(newOffset))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  if (status === 'loading' && displayList.length === 0) {
    return (
      <div className="container">
        <div className="page-header">
          <h1>Pokémon Store</h1>
          <p className="subtitle">Browse our collection of Pokémon</p>
          <SearchBar onSearch={handleSearch} initialValue={searchQuery} />
        </div>
        <LoadingSpinner message="Loading Pokémon..." />
      </div>
    )
  }

  if (status === 'failed') {
    return (
      <div className="container">
        <div className="page-header">
          <h1>Pokémon Store</h1>
          <p className="subtitle">Browse our collection of Pokémon</p>
          <SearchBar onSearch={handleSearch} initialValue={searchQuery} />
        </div>
        <ErrorMessage error={error} onRetry={handleRetry} />
      </div>
    )
  }

  return (
    <div className="container">
      <div className="page-header">
        <h1>Pokémon Store</h1>
        <p className="subtitle">Browse our collection of Pokémon</p>
        <SearchBar onSearch={handleSearch} initialValue={searchQuery} />
      </div>

      {searchResults.length > 0 && (
        <div className="search-status">
          <div className="search-results-header">
            <h3 className="search-results-title">
              Found {searchResults.length} Pokémon matching "{searchQuery}"
            </h3>
            <button onClick={handleClearSearch} className="btn btn-secondary">
              Clear Search & Show All
            </button>
          </div>
        </div>
      )}

      {displayList.length > 0 && (
        <div className="pokemon-count">
          <p>
            {searchResults.length > 0
              ? `Showing ${displayList.length} search results`
              : `Showing ${displayList.length} of ${displayCount} Pokémon`}
          </p>
        </div>
      )}

      <div className="pokemon-grid">
        {displayList.map((pokemon) => (
          <PokemonCard
            key={`${pokemon.name}-${pokemon.id}`}
            pokemon={pokemon}
          />
        ))}
      </div>

      {status === 'loading' && displayList.length > 0 && (
        <div className="text-center">
          <LoadingSpinner message="Loading more Pokémon..." />
        </div>
      )}

      {searchResults.length === 0 && displayList.length > 0 && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={handlePageChange}
          hasNextPage={!!nextPage}
          hasPreviousPage={!!previousPage}
        />
      )}

      {displayList.length === 0 && status === 'succeeded' && (
        <div className="empty-state">
          <h3>No Pokémon found</h3>
          <p>
            {searchQuery
              ? `No Pokémon found matching "${searchQuery}"`
              : `Try a different search or check back later!`}
          </p>
          {searchQuery && (
            <button
              onClick={handleClearSearch}
              className="btn btn-primary mt-4"
            >
              Show All Pokémon
            </button>
          )}
        </div>
      )}
    </div>
  )
}
