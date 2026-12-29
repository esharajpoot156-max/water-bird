// Vite configuration for the Water Bird website
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  // Enables React support (JSX and fast refresh)
  plugins: [react()],

  // The site runs inside the /water-bird/ folder, not the domain root.
  // Change this to '/' if it later moves to waterbirdpk.com
  base: '/water-bird/',
})
// Vite configuration for the Water Bird website
// import { defineConfig } from 'vite'
// import react from '@vitejs/plugin-react'

// export default defineConfig({
//   plugins: [react()],

//   // The site runs inside the /water-bird/ folder
//   base: '/water-bird/',

//   server: {
//     // Local testing only: sends form requests to the PHP server
//     proxy: {
//       '/water-bird/contact.php': {
//         target: 'http://localhost:8000',
//         rewrite: () => '/contact.php',
//       },
//     },
//   },
// })