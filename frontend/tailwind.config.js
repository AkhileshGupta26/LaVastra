/** @type {import('tailwindcss').Config} */
export default {
    content: ["./index.html", "./src/**/*.{js,jsx}"],
    theme: {
        extend: {
            colors: {
                primary: "#7C3AED",      // Royal purple
                gold: "#C9A24D",         // Premium gold
                dark: "#0B0B0F",         // Deep black
                surface: "#14141A",      // Card background
                muted: "#9CA3AF"         // Text secondary
            },
            fontFamily: {
                heading: ["Playfair Display", "serif"],
                body: ["Inter", "sans-serif"]
            }
        }
    },
    plugins: [],
};
