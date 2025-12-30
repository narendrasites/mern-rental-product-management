module.exports = {
  theme: {
    extend: {
      fontFamily: {
        nunito: ['var(--font-nunito)', 'sans-serif'],
        albert: ['var(--font-albert-sans)', 'sans-serif'],
        poppins: ['var(--font-poppins)', 'sans-serif'],
      },
       animation: {
        spinSlow: 'spin 4s linear infinite',
        pingSlow: 'ping 2s cubic-bezier(0, 0, 0.2, 1) infinite',
      },
    },
  },
};
