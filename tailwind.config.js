/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', '"Times New Roman"', 'serif'],
        display: ['"Playfair Display"', 'Georgia', '"Times New Roman"', 'serif'],
        sans: ['"Lora"', '"Noto Sans Devanagari"', 'Georgia', '"Times New Roman"', 'serif'],
      },
      colors: {
        coral: '#8A3F14',
        'coral-d': '#6B2E0D',
        green: '#2F5E43',
        'green-d': '#224632',
        ink: '#2A1A10',
        mute: '#6E5A4F',
        paper: '#FFFFFF',
        mist: '#FAF4E8',
        blush: '#F5E8DC',
        mint: '#E6EFE9',
        line: '#E6D8C9',
      },
    },
  },
  plugins: [],
};
