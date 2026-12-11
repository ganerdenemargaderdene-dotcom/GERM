import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: { DEFAULT: '#FF6B00', light: '#FF8800', soft: '#FFF1E6', dark: '#D45500', ink: '#7A3300' },
        ink: { DEFAULT: '#2B2118', soft: '#6B5E54', faint: '#A89A8F' },
        line: '#EFE4DA',
        ok: { DEFAULT: '#2EA44F', soft: '#E3F6E8' },
        bad: { DEFAULT: '#E5484D', soft: '#FDE8E8' },
        der: '#2563EB',
        das: '#16A34A',
        die: '#DC2626',
        pl: '#D97706',
      },
      fontFamily: {
        sans: ['Nunito', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      boxShadow: {
        btn: '0 4px 0 0 rgba(0,0,0,0.18)',
        brand: '0 4px 0 0 #D45500',
        card: '0 2px 0 0 #EFE4DA',
      },
      keyframes: {
        pop: { '0%': { transform: 'scale(.96)' }, '60%': { transform: 'scale(1.03)' }, '100%': { transform: 'scale(1)' } },
        shake: { '0%,100%': { transform: 'translateX(0)' }, '25%': { transform: 'translateX(-6px)' }, '75%': { transform: 'translateX(6px)' } },
      },
      animation: { pop: 'pop .25s ease-out', shake: 'shake .3s ease-in-out' },
    },
  },
  plugins: [],
};
export default config;
