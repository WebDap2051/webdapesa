# Despliegue en Cloudflare Pages

Guía para publicar este repositorio en **Cloudflare Pages** y enlazarlo con **grupodapesa.com** (zona gestionada por Cloudflare).

## 1. Repositorio en GitHub

El sitio se sube a `https://github.com/albertpalm/Grupodapesa` en la rama `main`. Cloudflare Pages se conecta a ese repositorio y publica automáticamente en cada `push`.

## 2. Crear el proyecto en Cloudflare Pages

1. Entra a <https://dash.cloudflare.com/> → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
2. Autoriza GitHub y selecciona el repositorio **albertpalm/Grupodapesa**.
3. Configuración del build:
   - **Production branch:** `main`
   - **Framework preset:** `None`
   - **Build command:** *(vacío)*
   - **Build output directory:** `/`
   - **Root directory:** *(vacío)*
4. Pulsa **Save and Deploy**. El sitio queda publicado en `https://<proyecto>.pages.dev`.

> El repositorio es 100 % estático: no hay build, ni Node, ni variables de entorno.

## 3. Vincular el dominio

1. En el proyecto de Pages → **Custom domains** → **Set up a custom domain**.
2. Agrega `grupodapesa.com` y después `www.grupodapesa.com`.
3. Como el dominio ya está en Cloudflare, la plataforma crea/ajusta los registros DNS automáticamente (CNAME con *flattening* para el dominio raíz).
4. Si Cloudflare muestra un conflicto, elimina **solo** los registros **A/CNAME** del sitio web anterior para `@` y `www`. **No toques MX, TXT, SPF, DMARC ni los registros de correo.**
5. Espera la validación del certificado (normalmente 1–5 minutos).

### Registros que NO se deben borrar

El correo del dominio usa:

- `MX` → `mx1-hosting.jellyfish.systems`, `mx2-hosting.jellyfish.systems`, `mx3-hosting.jellyfish.systems`
- `TXT` → SPF (`v=spf1 … include:spf.web-hosting.com ~all`) y DMARC (`v=DMARC1; p=none;`)

Si se eliminan, el correo deja de funcionar.

## 4. SSL/TLS

En **SSL/TLS** de la zona:

- Modo **Full (strict)**.
- **Always Use HTTPS** activado.
- **Automatic HTTPS Rewrites** activado.
- HSTS es opcional; actívalo solo si todos los subdominios ya usan HTTPS.

## 5. Verificación posterior

```bash
curl -I https://grupodapesa.com/
curl -I https://grupodapesa.com/servicios-de-limpieza-y-mantenimiento-quito/
curl -I https://grupodapesa.com/sitemap.xml
curl -I https://grupodapesa.com/robots.txt
```

Comprobar:

- [ ] `https://grupodapesa.com/` carga el nuevo inicio.
- [ ] `https://www.grupodapesa.com/` redirige o carga el sitio.
- [ ] Las URL antiguas devuelven **301** a las nuevas (`_redirects`).
- [ ] `https://grupodapesa.com/sitemap.xml` responde 200.
- [ ] `https://grupodapesa.com/llms.txt` responde 200.
- [ ] El certificado es válido y no hay contenido mixto.
- [ ] El formulario abre WhatsApp y el correo `ventas@grupodapesa.com` funciona.
- [ ] El correo del dominio sigue recibiendo mensajes (MX intactos).

Después:

1. Envía `https://grupodapesa.com/sitemap.xml` en **Google Search Console** y **Bing Webmaster Tools**.
2. Solicita la indexación de la portada y de las páginas nuevas.
3. Revisa en Search Console → **Páginas** que las URL antiguas se redirigen correctamente.

## 6. Migración y respaldo

- Haz una copia del sitio WordPress actual (archivos y base de datos) antes de cambiar los DNS.
- El cambio de DNS implica una sustitución del sitio: el contenido de WordPress dejará de mostrarse.
- Las redirecciones de `_redirects` conservan el SEO de las URL antiguas más importantes.

## 7. Rollback

Si algo falla:

1. En **Custom domains**, elimina el dominio del proyecto de Pages.
2. Restaura los registros A/CNAME del hosting anterior (de tu respaldo de DNS).
3. Espera la propagación y verifica el sitio anterior.

## 8. Despliegue manual alternativo (opcional)

Si se prefiere no conectar el repositorio desde el panel, se puede publicar por API/CLI con un token de Cloudflare con permisos **Cloudflare Pages: Edit** y **DNS: Edit**:

```bash
npx wrangler pages deploy . --project-name grupodapesa
```

En ese caso, el dominio se agrega con **Custom domains** y las futuras actualizaciones se publican con el mismo comando (o con un GitHub Action que use `CLOUDFLARE_API_TOKEN` y `CLOUDFLARE_ACCOUNT_ID` como secretos).

## 9. Cabeceras y redirecciones

- `_headers`: seguridad (CSP, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`) y caché de `/assets/*`.
- `_redirects`: 301 de las URL antiguas de WordPress a las nuevas.

Si se activa **Rocket Loader** o se inyectan scripts de terceros, revisa la CSP de `_headers` para permitir esos dominios.
