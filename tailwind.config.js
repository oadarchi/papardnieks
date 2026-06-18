/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Pergamenta / viduslaiku fantāzijas palete (no Papardnieks mīklu parauga)
        ink: '#1a1610',
        ink2: '#3a3020',
        parchment: '#f4edd8',
        parchment2: '#ede0c0',
        parchment3: '#e8d8a8',
        fire: '#c8521a', // uguns — galvenais akcents
        ember: '#e0922a', // ogle — sekundārais akcents
        gold: '#b8903a',
        leaf: '#2a5a30', // tumši zaļš — pareizi/punkti
        leaf2: '#3d7a48',
        night: '#0d1810', // nakts — vāks un navigācija
        mist: '#6a7860',
      },
      fontFamily: {
        display: ['Cinzel', 'Georgia', 'serif'],
        fell: ['"IM Fell English"', 'Georgia', 'serif'],
        body: ['"Crimson Pro"', 'Georgia', 'serif'],
      },
      maxWidth: {
        app: '430px',
      },
      boxShadow: {
        parch: '0 2px 8px rgba(20,15,5,0.15)',
        'parch-lg': '0 6px 20px rgba(20,15,5,0.15)',
      },
    },
  },
  plugins: [],
}
