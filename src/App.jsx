import { Routes, Route } from 'react-router-dom'
import { useState } from 'react'
import HomePage from './pages/HomePage'
import PokemonDetailPage from './pages/PokemonDetailPage'
import Layout from './components/Layout'
import Notification from './components/Notification'

function App() {
  const [notification, setNotification] = useState(null)

  // Function to show notifications
  const showNotification = (message, type = 'info') => {
    setNotification({ message, type })
  }

  return (
    <>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route
            index
            element={<HomePage showNotification={showNotification} />}
          />
          <Route
            path="pokemon/:name"
            element={<PokemonDetailPage showNotification={showNotification} />}
          />
          <Route path="*" element={<div>Page not found</div>} />
        </Route>
      </Routes>

      {/* Global Notification */}
      <Notification
        message={notification?.message}
        type={notification?.type}
        onClose={() => setNotification(null)}
      />
    </>
  )
}

export default App
