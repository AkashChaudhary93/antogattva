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
        coral: '#E8684E',
        'coral-d': '#B8432D',
        green: '#2F8F5B',
        'green-d': '#1E6A41',
        ink: '#231C19',
        mute: '#6B605A',
        paper: '#FFFFFF',
        mist: '#F6F3EF',
        blush: '#FCE9E3',
        mint: '#E3F1E8',
        line: '#E7E0D8',
      },
    },
  },
  plugins: [],
};
