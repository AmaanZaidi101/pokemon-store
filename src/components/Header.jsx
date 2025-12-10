import { Link, useNavigate } from 'react-router-dom'
import { clearSearch } from '../features/pokemon/pokemonSlice'
import { useDispatch } from 'react-redux'

export default function Header() {
  const dispatch = useDispatch()
  const navigate = useNavigate()

  const handleHomeClick = () => {
    // Clear search when going home
    dispatch(clearSearch())
    navigate('/')
  }

  return (
    <header className="header">
      <div className="container">
        <div className="header-content">
          <button onClick={handleHomeClick} className="logo-btn">
            <h1 className="logo-text">Pokémon Store</h1>
          </button>
          <nav className="nav">
            <Link
              to="/"
              onClick={() => dispatch(clearSearch())}
              className="nav-link"
            >
              Home
            </Link>
          </nav>
        </div>
      </div>
    </header>
  )
}
