# 🍔 Plan Bocado

Demo de una landing para un restaurante ficticio de comida rápida en Ciudad de México. Incluye menú mixto en español de México, precios en MXN, temas claro y oscuro, y un recorrido de pedido sin cuentas, pagos ni backend.

## Vista local

Desde el repositorio:

```sh
python3 -m http.server 8000
```

Abre <http://localhost:8000>. Sirve los archivos por HTTP: abrir `index.html` directamente desde el sistema de archivos puede bloquear los módulos de JavaScript.

## Publicación y personalización

- GitHub Pages: configura **Settings → Pages → Deploy from a branch → main → / (root)**. No hay que compilar nada. Los recursos locales usan rutas relativas, compatibles con una ruta de proyecto como `/fastfood-demo/`. Para que los servicios que exigen una URL absoluta generen vista previa, actualiza `og:image` a la URL pública al publicar.
- Edita la carta, los extras, el costo de envío y las reglas del horario/promoción en `menu.mjs`. Si cambias los horarios, actualiza también la sección de ubicación en `index.html`.
- El estado de abierto/cerrado y la promoción del día usan la hora de la Ciudad de México. El tema respeta la preferencia del sistema y la elección manual se guarda en `localStorage`.
- El pedido se mantiene en memoria. Puedes elegir extras, editar cantidades y notas, seleccionar envío/recoger y preparar un enlace con el pedido formateado. La demo muestra el mensaje antes de abrir WhatsApp y usa un número no válido de muestra; no envía mensajes, no cobra y no gestiona entregas. No ingreses datos personales reales.
- Las reseñas, redes y la ubicación comercial son ilustrativas. El mapa muestra la zona de Roma Norte, no un local real. El mapa y los enlaces externos requieren internet; las fotos, tipografías y funciones de la demo se sirven desde el repositorio.

## Pruebas

```sh
node --test menu.test.mjs
```

Para revisar el flujo manualmente, abre la landing, cambia de tema y recarga. Filtra por categoría, busca “bufalo”, agrega un extra, ajusta la cantidad en el pedido y prueba ambas opciones de entrega. Verifica el texto y el enlace generado sin enviar un mensaje real.

## Referencias y recursos

- [Wingstop](https://www.wingstop.com/menu): navegación por categorías, combinaciones para compartir y personalización de sabores.
- [Shake Shack](https://shakeshack.com/location/dupont-circle-dc): variedad de productos, horarios visibles y opciones de entrega y recolección.
- [Chipotle](https://www.chipotle.com/order/build/high-protein-menu): destacar productos y promociones de temporada en la portada.
- Fotografías ilustrativas bajo la [licencia de Unsplash](https://unsplash.com/license): [hamburguesa](https://images.unsplash.com/photo-1568901346375-23c9450c58cd), [hot dogs](https://images.unsplash.com/photo-1612392062631-94dd858cba88), [alitas](https://images.unsplash.com/photo-1527477396000-e27163b481c2), [papas](https://images.unsplash.com/photo-1573080496219-bb080dd4f877), [bebidas](https://images.unsplash.com/photo-1544145945-f90425340c7e), [postre](https://images.unsplash.com/photo-1563805042-7684c019e1cb), [veggie](https://images.unsplash.com/photo-1520072959219-c595dc870360) y [combo](https://images.unsplash.com/photo-1550547660-d9450f859349).
- Barlow Condensed y Space Grotesk se incluyen bajo SIL Open Font License; los avisos están en `assets/`. Mapa de [OpenStreetMap](https://www.openstreetmap.org/copyright).
