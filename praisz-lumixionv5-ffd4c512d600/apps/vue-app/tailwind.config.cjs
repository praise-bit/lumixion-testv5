import ssr from "@tailwind-compiler/ssr";

const preset = require('../../packages/config-tailwind/tailwind.preset.mjs');
ssr.config();

/** @type {import('tailwindcss').Config} */
module.exports = {
  presets: [preset],
  content: ['./index.html', './src/**/*.{vue,ts,js}'],
};
