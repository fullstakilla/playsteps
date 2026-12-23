import { createRoot } from 'react-dom/client'
import { Gallery } from '@playsteps/examples/gallery'
import '@fontsource-variable/golos-text'
import '@playsteps/examples/gallery.css'

const root = document.getElementById('root')
if (root) createRoot(root).render(<Gallery />)
