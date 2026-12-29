const target = process.env.BACKEND_URL || 'http://localhost:3000';

/** El navegador solo habla con el front, así que el backend no necesita CORS. */
export default {
  '/api': { target, pathRewrite: { '^/api': '' } },
};
