# Comercializadora InteliPro — E-Commerce & Analítica Cloud

![Node.js](https://img.shields.io/badge/Node.js-18%2B-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express.js-4.x-000000?style=for-the-badge&logo=express&logoColor=white)
![MongoDB Atlas](https://img.shields.io/badge/MongoDB_Atlas-Cloud-47A248?style=for-the-badge&logo=mongodb&logoColor=white)
![Chart.js](https://img.shields.io/badge/Chart.js-4.4-FF6384?style=for-the-badge&logo=chartdotjs&logoColor=white)

Plataforma web full-stack para la gestión comercial multi-sucursal y análisis gerencial de **Comercializadora InteliPro**, respaldada por una arquitectura documental NoSQL en **MongoDB Atlas** (`InteliPro_DB`).

---

## Características Principales

* **Autenticación y Control de Roles (RBAC):** Acceso diferenciado entre clientes compradores y personal gerencial con protección de rutas.
* **Tienda en Línea Multi-Sucursal:** Consulta de inventario independiente en tiempo real para **Sucursal Centro**, **Sucursal Norte** y **Sucursal Sur**.
* **Transacciones Atómicas y Comprobante Digital:** Cálculo automático de impuestos (4.3%) y comisiones, almacenamiento de tickets con arreglo embebido `detalle[]` y decremento seguro de existencias mediante `$inc`.
* **Dashboard Analítico Gerencial:** Indicadores financieros (KPIs), gráficas dinámicas con `Chart.js` y filtros combinables por sucursal, categoría, producto, año y fecha exacta impulsados por *Aggregation Pipelines* (`$match`, `$unwind`, `$lookup`, `$facet`).

---

## Estructura del Proyecto

```text
intelipro-web/
├── public/               # Frontend (HTML5, CSS3, JS ES6+ e ilustraciones SVG)
│   ├── css/styles.css
│   ├── img/
│   ├── js/
│   ├── index.html        # Portal de inicio de sesión
│   ├── tienda.html       # Catálogo, carrito flotante y comprobante oficial
│   └── dashboard.html    # Panel analítico gerencial
├── server.js             # Backend Express, conexión MongoClient y endpoints REST
├── seed.js               # Script de población de las 6 colecciones en Atlas
├── generar_iconos.js     # Generador de gráficos vectoriales SVG
├── .env.example          # Plantilla de configuración de entorno
└── package.json          # Dependencias y metadatos del proyecto