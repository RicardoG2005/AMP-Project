/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      maxWidth: {
        'mobile': '430px',
      },
      colors: {
        // Primary Background
        'amp-black': '#0A0A0A',
        'amp-dark': '#111111',
        // Primary Colors
        'amp-purple': '#7B2BFF',
        'amp-pink': '#FF2ED1',
        'amp-purple-secondary': '#A020F0',
        // Text Colors
        'amp-text-primary': '#FFFFFF',
        'amp-text-secondary': '#F5F5F5',
        'amp-text-tertiary': 'rgba(245, 245, 245, 0.6)',
        'amp-text-label': 'rgba(245, 245, 245, 0.5)',
        // Border and Card
        'amp-border': 'rgba(255, 255, 255, 0.1)',
        'amp-card': 'rgba(255, 255, 255, 0.05)',
      },
      fontFamily: {
        'poppins': ['Poppins', 'sans-serif'],
        'orbitron': ['Orbitron', 'sans-serif'],
        'urbanist': ['Urbanist', 'sans-serif'],
        'inter': ['Inter', 'sans-serif'],
      },
      fontSize: {
        'h1': ['36px', { lineHeight: '110%', letterSpacing: '-0.02em' }],
        'h2': ['28px', { lineHeight: '115%', letterSpacing: '-0.01em' }],
        'h3': ['22px', { lineHeight: '120%' }],
      },
      backgroundImage: {
        'gradient-primary': 'linear-gradient(135deg, #7B2BFF, #FF2ED1)',
        'gradient-card': 'linear-gradient(to bottom right, rgba(123, 43, 255, 0.1), rgba(255, 46, 209, 0.1))',
        'gradient-background': 'linear-gradient(to bottom, #0A0A0A, #111111)',
        'gradient-glow': 'linear-gradient(90deg, #A020F0 0%, #FF2ED1 50%, #A020F0 100%)',
      },
      boxShadow: {
        'neon-purple': '0 0 30px rgba(123, 43, 255, 0.6)',
        'neon-pink': '0 0 30px rgba(255, 46, 209, 0.6)',
        'neon-purple-lg': '0 0 40px rgba(123, 43, 255, 0.8)',
        'neon-pink-lg': '0 0 40px rgba(255, 46, 209, 0.8)',
      },
      borderRadius: {
        'amp-card': '24px',
        'amp-button': '16px',
        'amp-input': '16px',
      },
    },
  },
  plugins: [],
}



