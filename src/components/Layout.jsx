import React from 'react'
import { Outlet } from 'react-router-dom'
import Header from './Header'

export default function Layout() {
  return (
    <div className="app">
        <Header/>
        <main className="main-content">
            <Outlet/>
        </main>
        <footer className="footer">
            <div className="container">
                <p>Pokémon Store &copy; {new Date().getFullYear()}</p>
                <p>Data from <a href="https://pokeapi.co" target="_blank" rel="noopener noreferrer">PokéAPI</a></p>
            </div>
        </footer>
    </div>
  )
}
