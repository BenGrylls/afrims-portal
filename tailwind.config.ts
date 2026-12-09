import type { Config } from 'tailwindcss'

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        afrims: {
          dark: '#081c0f',     // เขียวเข้มจัด (Top bar / Dropdown / Footer)
          DEFAULT: '#113d1f',  // เขียวหลักกองทัพบก/AFRIMS
          light: '#1e5b31',    // เขียวสว่างเมื่อ Hover
          surface: '#eef4ef',  // พื้นหลังการ์ดอ่อน
          gold: '#d4a017',     // สีทองหลัก
          goldBright: '#facc15',
          goldSoft: '#fef9e7',
        },
      },
      fontFamily: {
        sans: ['"IBM Plex Sans Thai"', '"Sarabun"', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
export default config
