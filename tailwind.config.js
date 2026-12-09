export default {
    darkMode: 'class',
    content: [
        './index.html',
        './src/**/*.{js,ts,jsx,tsx}'
    ],

    theme: {
        extend: {
            colors: {
                brand: {
                    50: '#f0fdfa',
                    100: '#ccfbf1',
                    500: '#14b8a6',
                    600: '#0f766e',
                    700: '#0d625b',
                    800: '#115e59'
                }
            }
        }
    },

    plugins: []
};
