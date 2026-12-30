import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'node:path'
import autoprefixer from 'autoprefixer'
import tailwindcss from 'tailwindcss'



// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  return {
    base: './',
    build: {
      outDir: 'build',
      sourcemap: false,
      chunkSizeWarningLimit: 1000,
      rollupOptions: {
        onwarn(warning, warn) {
          if (
            warning.code === 'INVALID_ANNOTATION' &&
            warning.id?.replace(/\\/g, '/').includes('node_modules/zod')
          ) {
            return
          }
          warn(warning)
        },
        output: {
          entryFileNames: 'assets/[hash].js',
          chunkFileNames: 'assets/[hash].js',
          assetFileNames: 'assets/[hash].[ext]',
          manualChunks(id) {
            if (!id.includes('node_modules')) return
            const normalized = id.replace(/\\/g, '/')
            if (
              normalized.includes('/node_modules/react/') ||
              normalized.includes('/node_modules/react-dom/') ||
              normalized.includes('/node_modules/react-router-dom/') ||
              normalized.includes('/node_modules/@reduxjs/toolkit/') ||
              normalized.includes('/node_modules/react-redux/')
            ) {
              return 'vendor-react'
            }
            if (
              normalized.includes('/node_modules/@coreui/icons/') ||
              normalized.includes('/node_modules/@coreui/icons-react/')
            ) {
              return 'vendor-coreui-icons'
            }
            if (normalized.includes('/node_modules/@coreui/react-pro/')) {
              return 'vendor-coreui-react'
            }
            if (normalized.includes('/node_modules/@coreui/coreui-pro/')) {
              return 'vendor-coreui-js'
            }
            if (
              normalized.includes('/node_modules/chart.js/') ||
              normalized.includes('/node_modules/@coreui/chartjs/') ||
              normalized.includes('/node_modules/@coreui/react-chartjs/')
            ) {
              return 'vendor-charts'
            }
            if (
              normalized.includes('/node_modules/write-excel-file/') ||
              normalized.includes('/node_modules/sweetalert2/') ||
              normalized.includes('/node_modules/framer-motion/') ||
              normalized.includes('/node_modules/zod/') ||
              normalized.includes('/node_modules/axios/') ||
              normalized.includes('/node_modules/react-select/')
            ) {
              return 'vendor-utils'
            }
          }
        },
      },
    },
    css: {
      postcss: {
        plugins: [
          tailwindcss(),
          autoprefixer({}),
        ],
      },
    },
    plugins: [react()],
    resolve: {
      alias: [
        {
          find: '@',
          replacement: path.resolve(__dirname, 'src'),
        },
        {
          find: 'src/',
          replacement: `${path.resolve(__dirname, 'src')}/`,
        },
      ],
      extensions: ['.mjs', '.mts', '.js', '.ts', '.jsx', '.tsx', '.json', '.scss'],
    },
    server: {
      host: '0.0.0.0',
      port: 3000,
      proxy:{
        '/api':{
          target: env.VITE_PROXY_TARGET,
          changeOrigin: true,
          secure: false,
        }
      }
      

    },
    preview: {
      port: 4173,
    },
  }
})
