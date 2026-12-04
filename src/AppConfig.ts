export const SERVER_CFG = {
    SERVER_URL: import.meta.env.VITE_SERVER_URL || 'http://localhost:3333',

    ENDPOINT_PACIENTES: '/api/pacientes',
    ENDPOINT_MEDICOS: '/api/medicos',
    ENDPOINT_CONSULTAS: '/api/consultas',
    ENDPOINT_USUARIOS: '/api/usuarios',
    // login
    ENDPOINT_LOGIN: '/api/login'
}