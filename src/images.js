import { createContext } from 'react'
import photos from './photos.json'

// Every photo lives in public/photos, so none can go missing. Look one up by dish or ingredient name
export const Photos = createContext(photos)
