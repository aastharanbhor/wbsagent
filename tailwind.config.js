/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        pm: {
          bg: '#f8fafc',
          card: '#ffffff',
          primary: '#0f172a',
          muted: '#64748b',
          accent: '#2563eb'
        }
      },
      boxShadow: {
        soft: '0 8px 24px rgba(2, 6, 23, 0.06)'
      },
      borderRadius: {
        xl: '14px'
      }
    },
  },
  plugins: [],
}
