export const SERVER_CFG = {
    SERVER_URL: import.meta.env.VITE_SERVER_URL || 'https://fivebits-backend.onrender.com',

    ENDPOINT_PACIENTES: '/api/pacientes',
    ENDPOINT_MEDICOS: '/api/medicos',
    ENDPOINT_CONSULTAS: '/api/consultas',
    ENDPOINT_USUARIOS: '/api/usuarios',
    // login
    ENDPOINT_LOGIN: '/api/login'
}