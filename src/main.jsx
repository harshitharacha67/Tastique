import { createRoot } from 'react-dom/client'
import { Provider } from 'react-redux'
import { store } from './store.js'
import { AuthProvider } from './AuthContext.jsx'
import App from './App.jsx'
import './index.css'
import './App.css'

createRoot(document.getElementById('root')).render(<Provider store={store}><AuthProvider><App /></AuthProvider></Provider>)
