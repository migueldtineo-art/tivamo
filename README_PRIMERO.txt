TIVAMO - Cloudflare Workers sin R2

1. La base D1 tivamo-db ya está creada y su tabla posts ya fue ejecutada.
2. wrangler.toml ya contiene el Database ID que compartiste.
3. No hace falta crear un bucket R2 ni activar una suscripción.
4. En Cloudflare > Workers & Pages > tivamo > Settings > Variables and Secrets,
   crea estos dos valores como Secrets:
   ADMIN_PASSWORD = una contraseña larga y única
   SESSION_SECRET = otra cadena aleatoria larga y secreta
5. En Settings > Builds configura:
   Build command: npm install
   Deploy command: npx wrangler deploy
   Root directory: /
6. Haz commit de los archivos en GitHub para iniciar el despliegue.

Página pública: https://tivamo.<tu-subdominio>.workers.dev/
Administrador: https://tivamo.<tu-subdominio>.workers.dev/admin.html

Esta versión publica y administra publicaciones de texto. No incluye carga de imágenes.
No publiques los secretos en GitHub.
