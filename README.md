# Wuaki · Lo que conecta al Zode de Loba

Marketplace y caja (sistema POS) para los negocios de la ZODE de Loba.

- **Página principal** (`index.html`): la web comercial de Wuaki, para compradores y negocios.
- **Encuesta** (`encuesta/`): encuesta corta para negocios y compradores. Guarda las respuestas en una hoja privada de Google cuando `encuesta/config.json` tiene la dirección del Apps Script (`encuesta/Encuesta.gs`). Mientras esté vacía, avisa que no guarda. `?q=Nombre` anota quién encuestó y `?t=prueba` abre las preguntas del final de la prueba.
- **Plataforma de prueba** (`app/`): la app de Wuaki con negocios de ejemplo, para mostrar a clientes. Se abre con el botón **Abrir Wuaki**.

Dirección: https://adsxervus-ctei.github.io/wuaki/

## La plataforma de prueba (`app/`)
Funciona sola en el navegador, con negocios y datos inventados. No se conecta al servidor real ni guarda nada de verdad, y usa su propia memoria del navegador, así que no cierra la sesión de la app real.
Incluye la carta del restaurante con QR de mesa, billares con marcador y cuenta, y domicilios con ofertas de precio. Lo que se hace (pedidos, partidas, domicilios) queda en el navegador para poder cambiar de persona y seguir el recorrido.
Con el botón **Maqueta** se cambia de persona (visitante, cliente, domiciliario, cajera, dueños de cada negocio, equipo Wuaki) y se puede simular **Sin señal** y **Volvió la señal**.

Negocios de ejemplo: Droguería La Esperanza (2 sedes) · MotoRepuestos y Taller El Pistón · Tienda Donde Chepe · Billares Donde Kno · Comidas Rápidas La Esquina del Sabor · La Estación (coctelería) · Súper Fruver La Cosecha · Restaurante Rancho Costeño · Vibes Mobile (celulares, accesorios y soporte técnico).

Los logos de los negocios de ejemplo son dibujos hechos para la maqueta (el de Vibes Mobile es provisional hasta tener el original). Los videos del feed se armaron con las fotos de cada negocio, sin IA.

## Juntas de Acción Comunal
Perfil gratis para las juntas de los corregimientos de San Martín de Loba (`#/juntas`): página de cada junta, afiliados, asambleas con quórum y acta, solicitudes, tesorería, obras y avisos. Los nombres y las cuentas son inventados. En estas páginas no va publicidad política.

## Enlaces para compartir
`app/c/<id>/` (mensaje) y `app/e/<id>/` (estado) son páginas pequeñas con la imagen de cada tienda, producto o video, y llevan a la app. Se generan con cada versión.

## Mapa del recorrido
Las calles, casas y orillas del recorrido del domicilio son las reales de Barranco, San Martín y Hatillo de Loba (`app/mapas/calles.js`). Datos © colaboradores de OpenStreetMap, licencia ODbL: https://www.openstreetmap.org/copyright. La moto y el recorrido son de ejemplo.

## Fotos
Fotos de uso libre (Pexels, Pixabay, Unsplash). Créditos en `app/img/creditos.csv`.

---
Wuaki by AXERVUS CTeI · Plataforma de prueba 6.20
