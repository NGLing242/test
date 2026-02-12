import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import './index.css'
import Home from './pages/Home'
import Create from './pages/Create'
import StoryView from './pages/StoryView'
import Dashboard from './pages/Dashboard'
import Edit from './pages/Edit'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/create" element={<Create />} />
        <Route path="/story/:slug" element={<StoryView />} />
        <Route path="/dashboard/:slug" element={<Dashboard />} />
        <Route path="/edit/:slug" element={<Edit />} />
      </Routes>
    </BrowserRouter>
  </React.StrictMode>
)
