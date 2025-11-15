import tailwindcssAnimate from 'tailwindcss-animate'

/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                // Auction Gold Theme
                auction: {
                    gold: '#B8860B',        // Dark Goldenrod
                    champagne: '#F7E7CE',   // Champagne
                    bronze: '#CD7F32',      // Bronze
                },
                // Background Colors
                background: {
                    primary: '#FFFAF0',     // Floral White
                    secondary: '#F5F5DC',   // Beige
                    card: '#FFFFFF',        // White
                },
                // Functional Colors
                success: {
                    light: '#90EE90',
                    DEFAULT: '#228B22',
                    dark: '#006400',
                },
                // Text Colors
                text: {
                    primary: '#2C1810',     // Dark Brown
                    secondary: '#5D4E37',   // Coffee
                    muted: '#8B7355',       // Grayish Brown
                },
            },
            fontFamily: {
                display: ['Playfair Display', 'serif'], // Heading font
                body: ['Inter', 'sans-serif'],          // Body font
            },
            keyframes: {
                "accordion-down": {
                    from: { height: "0" },
                    to: { height: "var(--radix-accordion-content-height)" },
                },
                "accordion-up": {
                    from: { height: "var(--radix-accordion-content-height)" },
                    to: { height: "0" },
                },
            },
            animation: {
                "accordion-down": "accordion-down 0.2s ease-out",
                "accordion-up": "accordion-up 0.2s ease-out",
            },
        },
    },
    plugins: [tailwindcssAnimate],
}
