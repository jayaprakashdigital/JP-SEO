/** @type {import('tailwindcss').Config} */
module.exports = {
   purge: {
      content: [
         './pages/**/*.{js,ts,jsx,tsx}',
         './components/**/*.{js,ts,jsx,tsx}',
      ],
   },
   content: [
      './pages/**/*.{js,ts,jsx,tsx}',
      './components/**/*.{js,ts,jsx,tsx}',
   ],
   safelist: [
      'max-h-48',
      'w-[150px]',
      'w-[240px]',
      'min-w-[270px]',
      'min-w-[180px]',
      'max-w-[180px]',
    ],
   theme: {
     extend: {
       colors: {
         sidebar: { DEFAULT: '#0f172a', hover: '#1e293b', active: '#1e293b', border: '#1e3a5f' },
         brand: { DEFAULT: '#6366f1', light: '#e0e7ff', dark: '#4f46e5' },
       },
     },
   },
   plugins: [],
 };
