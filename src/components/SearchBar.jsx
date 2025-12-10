import React, { useState, useEffect, useRef } from 'react'

export default function SearchBar({ onSearch, initialValue = '' }) {
  const [searchTerm, setSearchTerm] = useState(initialValue)
  const isUserTypingRef = useRef(false)

  // Keep input synced with external initialValue unless the user is actively typing.
  useEffect(() => {
    if (isUserTypingRef.current) return
    setSearchTerm(initialValue)
  }, [initialValue])

  // Debounced search only when the user typed and paused.
  useEffect(() => {
    if (!isUserTypingRef.current) return

    const trimmed = searchTerm.trim()
    if (trimmed === '') return // don't debounce empty strings (clear handles that)

    const timer = setTimeout(() => {
      isUserTypingRef.current = false // important: stop future effect runs from thinking user is still typing
      onSearch(trimmed)
    }, 500)

    return () => clearTimeout(timer)
  }, [searchTerm, onSearch])

  const handleSubmit = (e) => {
    e.preventDefault()
    isUserTypingRef.current = false
    onSearch(searchTerm.trim())
  }

  const handleClear = () => {
    isUserTypingRef.current = false
    setSearchTerm('')
    onSearch('')
  }

  return (
    <form onSubmit={handleSubmit} className="search-form">
      <div className="search-container">
        <div className="search-input-wrapper">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => {
              isUserTypingRef.current = true
              setSearchTerm(e.target.value)
            }}
            placeholder="Search Pokémon by name..."
            className="search-input"
            aria-label="Search"
          />
          {searchTerm && (
            <button
              type="button"
              onClick={handleClear}
              className="clear-search-btn"
              aria-label="Clear search"
            >
              ✕
            </button>
          )}
        </div>

        <button type="submit" className="btn btn-primary search-btn">
          Search
        </button>
      </div>

      <p className="search-hint">
        Try searching by name (e.g., "pikachu", "char") or ID
      </p>
    </form>
  )
}
