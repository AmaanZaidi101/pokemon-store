import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import axios from 'axios'

// Base URL for Pokémon API (no API key needed)
const API_BASE_URL = 'https://pokeapi.co/api/v2'

// Initial state
const initialState = {
  pokemonList: [], // List of all Pokémon
  selectedPokemon: null, // Currently selected Pokémon details
  status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
  error: null, // Error message if any
  offset: 0, // For pagination
  limit: 20, // Items per page
  count: 0, // Total Pokémon count
  nextPage: null, // URL for next page
  previousPage: null, // URL for previous page
  searchResults: [], // NEW: Store search results
  searchQuery: '', // NEW: Current search query
  isSearching: false, // NEW: Search in progress flag
}

// Async thunk to fetch Pokémon list
export const fetchPokemon = createAsyncThunk(
  'pokemon/fetchPokemon',
  async ({ offset = 0, limit = 20 } = {}) => {
    const response = await axios.get(
      `${API_BASE_URL}/pokemon?offset=${offset}&limit=${limit}`,
    )
    return response.data
  },
)

// Async thunk to fetch specific Pokémon details
export const fetchPokemonDetails = createAsyncThunk(
  'pokemon/fetchPokemonDetails',
  async (pokemonName) => {
    const response = await axios.get(`${API_BASE_URL}/pokemon/${pokemonName}`)
    return response.data
  },
)

export const searchPokemon = createAsyncThunk(
  'pokemon/searchPokemon',
  async (searchTerm, { rejectWithValue }) => {
    try {
      const response = await axios.get(
        `${API_BASE_URL}/pokemon/${searchTerm.toLowerCase()}`,
      )

      return {
        results: [
          {
            name: response.data.name,
            url: `${API_BASE_URL}/pokemon/${response.data.id}`,
            id: response.data.id,
            imageUrl: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${response.data.id}.png`,
          },
        ],
        count: 1,
        isSingleResult: true,
      }
    } catch (error) {
      try {
        const searchResponse = await axios.get(
          `${API_BASE_URL}/pokemon?limit=1000`,
        )

        const filteredResults = searchResponse.data.results.filter((pokemon) =>
          pokemon.name.toLowerCase().includes(searchTerm.toLowerCase()),
        )

        const resultsWithImages = filteredResults.map((pokemon) => {
          const id = pokemon.url.split('/').filter(Boolean).pop()
          return {
            ...pokemon,
            id: parseInt(id),
            imageUrl: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`,
          }
        })

        return {
          results: resultsWithImages,
          count: resultsWithImages.length,
          isSingleResult: false,
        }
      } catch (searchError) {
        return rejectWithValue('Failed to search Pokémon')
      }
    }
  },
)

// Create the slice
const pokemonSlice = createSlice({
  name: 'pokemon',
  initialState,
  reducers: {
    // Synchronous actions (no API calls)
    clearSelectedPokemon: (state) => {
      state.selectedPokemon = null
    },
    setOffset: (state, action) => {
      state.offset = action.payload
    },
    setSearchQuery: (state, action) => {
      state.searchQuery = action.payload
      // If search query is empty, clear search results
      if (!action.payload.trim()) {
        state.searchResults = []
        state.isSearching = false
      }
    },
    clearSearch: (state) => {
      console.log('clearSearch action called - resetting all search state')
      state.searchResults = []
      state.searchQuery = ''
      state.isSearching = false
      state.status = 'idle' // Reset status to idle
      // Also clear any pending API calls
      state.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      // Handle fetchPokemon thunk states
      .addCase(fetchPokemon.pending, (state) => {
        state.status = 'loading'
      })
      .addCase(fetchPokemon.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.pokemonList = action.payload.results
        state.count = action.payload.count
        state.nextPage = action.payload.next
        state.previousPage = action.payload.previous

        // Extract IDs from URLs for image display
        state.pokemonList = state.pokemonList.map((pokemon) => {
          const id = pokemon.url.split('/').filter(Boolean).pop()
          return {
            ...pokemon,
            id: parseInt(id),
            imageUrl: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`,
          }
        })
      })
      .addCase(fetchPokemon.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.error.message
      })

      // Handle fetchPokemonDetails thunk states
      .addCase(fetchPokemonDetails.pending, (state) => {
        state.status = 'loading'
      })
      .addCase(fetchPokemonDetails.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.selectedPokemon = action.payload

        // Format types for easier display
        if (state.selectedPokemon && state.selectedPokemon.types) {
          state.selectedPokemon.types = state.selectedPokemon.types.map(
            (t) => ({
              slot: t.slot,
              name: t.type.name,
            }),
          )
        }

        // Format stats for easier display
        if (state.selectedPokemon && state.selectedPokemon.stats) {
          state.selectedPokemon.stats = state.selectedPokemon.stats.map(
            (s) => ({
              name: s.stat.name,
              value: s.base_stat,
            }),
          )
        }

        // Format abilities for easier display
        if (state.selectedPokemon && state.selectedPokemon.abilities) {
          state.selectedPokemon.abilities = state.selectedPokemon.abilities.map(
            (a) => ({
              ability: {
                name: a.ability.name,
                url: a.ability.url,
              },
              is_hidden: a.is_hidden,
              slot: a.slot,
            }),
          )
        }
      })
      .addCase(fetchPokemonDetails.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.error.message
      })
      .addCase(searchPokemon.pending, (state, action) => {
        state.status = 'loading'
        state.isSearching = true
      })
      .addCase(searchPokemon.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.searchResults = action.payload.results
        state.count = action.payload.count
        state.isSearching = false

        // If it's a single result from direct fetch, update pokemonList too
        if (action.payload.isSingleResult) {
          state.pokemonList = action.payload.results
        }
      })
      .addCase(searchPokemon.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.payload || action.error.message
        state.isSearching = false
        state.searchResults = []
      })
  },
})

// Export actions
export const {
  clearSelectedPokemon,
  setOffset,
  setSearchQuery, // NEW
  clearSearch, // NEW
} = pokemonSlice.actions

// Export reducer
export default pokemonSlice.reducer
