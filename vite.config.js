import { defineConfig } from 'vite'

export default defineConfig({
  // Resolve assets from the project directory on GitHub Pages.
  base: './',
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [{ name: 'three', test: /node_modules\/three\// }],
        },
      },
    },
  },
})
