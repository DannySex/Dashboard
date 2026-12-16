# FactoryCost · Gestión y cotización de proyectos de software

FactoryCost es un sistema para **cotizar, controlar y auditar los costos de proyectos de desarrollo de software**. Los gestores organizan la información de cada proyecto (estimación por rol, costos extra, horas, facturas y anticipos). Los clientes consultan el estado y el saldo de sus proyectos, y el auditor revisa los hallazgos y la bitácora de todo lo que ocurre en el sistema.

| Capa | Tecnología |
|---|---|
| Backend (API REST) | Laravel 13 · PHP 8.4 · Sanctum (tokens) |
| Frontend | React 19 · Vite |
| Base de datos | MariaDB 11 |
| Contenedores | Docker · Docker Compose |

---

## 1. Puesta en marcha con Docker (recomendado)

Requisitos: [Docker Desktop](https://www.docker.com/products/docker-desktop/) abierto.

```bash
git clone https://github.com/DannySex/Dashboard.git
cd Dashboard
docker compose up --build
```

La primera vez tarda unos minutos. El contenedor `app` hace lo siguiente de forma automática:

1. Crea `backend/.env` a partir de `.env.example`.
2. Ejecuta `composer install`.
3. Genera la `APP_KEY`.
4. Espera a MariaDB y corre las migraciones.
5. Carga los datos de demostración (solo la primera vez).

| Servicio | URL |
|---|---|
| Aplicación (React) | http://localhost:5173 |
| API (Laravel) | http://localhost:8000/api |
| MariaDB (cliente externo) | `localhost:3310` · usuario `factory` · contraseña `factory123` |

Para detenerlo usa `docker compose down`. Para borrar también la base de datos y empezar de cero, usa `docker compose down -v`.

### Usuarios de demostración (contraseña: `contraseña123`)

| Perfil | Nombre | Correo | Qué puede hacer |
|---|---|---|---|
| Administrador | Josué Daniel González Catalan | admin@factorycost.test | Todo: usuarios, tarifas, divisas, configuración y auditoría |
| Gestor de proyectos | Gabriela Medina Rodríguez | gestor@factorycost.test | Crear y cotizar proyectos, facturas, anticipos, pagos y horas; consultar auditoría |
| Desarrollador (Backend) | Crhistian Neftali Rios De Villada | backend@factorycost.test | Ver sus proyectos y registrar sus horas |
| Desarrollador (Frontend) | Angelica Osorio Labastida | frontend@factorycost.test | Ver sus proyectos y registrar sus horas |
| Cliente | Cliente1 (Comercializadora Central de Abastos Iztapalapa) | cliente1@factorycost.test | Consultar sus proyectos, precio, facturas, pagos y saldo |
| Auditor | Roldan Aquino Segura (docente) | auditor@factorycost.test | Solo lectura y módulo de auditoría con exportación a CSV |

Los clientes de ejemplo son comercializadoras ficticias de la Ciudad de México. Las tarifas por hora salen de la investigación de sueldos del equipo: Backend $187.50, Frontend $175.00 y Gestor analista $125.00 (sueldo mensual entre 160 h).

Si ya habías levantado el proyecto antes, borra la base de datos para que se carguen estos datos: `docker compose down -v` y luego `docker compose up`.

## 2. Puesta en marcha sin Docker

Requisitos: PHP 8.4 (con las extensiones `pdo_mysql`, `mbstring`, `openssl`, `fileinfo` y `zip`), Composer, Node.js 22 y un servidor MariaDB (por ejemplo, el de XAMPP).

```bash
# Base de datos (desde el cliente de MariaDB)
CREATE DATABASE factorycost CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'factory'@'localhost' IDENTIFIED BY 'factory123';
GRANT ALL ON factorycost.* TO 'factory'@'localhost';

# Backend
cd backend
composer install
cp .env.example .env          # en Windows: copy .env.example .env
php artisan key:generate
php artisan migrate --seed
php artisan serve             # http://127.0.0.1:8000

# Frontend (en otra terminal)
cd frontend
npm install
npm run dev                   # http://localhost:5173
```

Para reiniciar la base de datos con los datos de ejemplo, usa `php artisan migrate:fresh --seed`.

## 3. Módulos

| Módulo | Perfiles | Descripción |
|---|---|---|
| Dashboard | Admin, gestor, auditor | Valor cotizado, facturado, cobrado, por cobrar y hallazgos, en la divisa elegida |
| Proyectos | Todos (cada quien ve lo suyo) | Datos generales, estado, avance, tecnologías y equipo |
| Estimación por rol | Admin, gestor | Horas por rol y fase × tarifa por hora. Es la base de la cotización |
| Costos extra | Admin, gestor | Porcentajes o montos fijos (indirectos, riesgo, margen, IVA, otros), obligatorios u opcionales |
| Registro de horas | Desarrollador, gestor, admin | Tiempo trabajado por día, rol y fase |
| Facturación y anticipos | Admin, gestor (el cliente consulta) | Facturas, pagos y anticipos en cualquier divisa, con su tipo de cambio |
| Clientes, tarifas, tecnologías | Admin, gestor (el auditor consulta) | Catálogos |
| Divisas | Admin, gestor | Historial de tipos de cambio y convertidor |
| Auditoría | Admin, gestor, auditor | Revisión de proyectos con hallazgos y bitácora del sistema, ambos exportables a CSV |
| Usuarios y configuración | Admin | Cuentas, perfiles y umbrales de auditoría |

## 4. Lógica de cotización

Todos los importes internos se guardan en la **moneda base (MXN)**. Las tarifas por hora y los costos fijos se capturan en MXN.

```
1. Mano de obra        = Σ (horas estimadas × tarifa del rol)
2. Ajuste complejidad  = mano de obra × (factor − 1)
                         baja 1.00 · media 1.15 · alta 1.30 · muy alta 1.50
3. Costos fijos        = Σ costos extra de tipo "fijo" incluidos (licencias, hosting…)
4. SUBTOTAL            = 1 + 2 + 3
5. Indirectos/riesgo   = SUBTOTAL × % (categorías indirecto, riesgo y otro)
6. COSTO TOTAL         = 4 + 5
7. Margen              = COSTO TOTAL × % de margen
8. PRECIO SIN IVA      = 6 + 7
9. Impuestos           = PRECIO SIN IVA × % (IVA 16 %)
10. PRECIO FINAL       = 8 + 9
```

Valuación real del proyecto:

- **Costo real** = Σ (horas trabajadas × tarifa guardada) + costos fijos + % de indirectos.
- **Costo proyectado al cierre** = máx(mano de obra real, mano de obra planeada) + costos fijos + % de indirectos.
- **Utilidad proyectada** = precio sin IVA − costo proyectado al cierre.

Cobranza:

- **Facturado** = facturas no canceladas.
- **Cobrado** = anticipos + pagos.
- **Saldo** = precio final − cobrado.

Conversión de divisas: cada divisa tiene un historial de tipos de cambio (1 unidad = X MXN) y se usa el vigente a la fecha de cada operación. Cualquier proyecto o reporte se puede ver en MXN, USD, EUR o cualquier divisa que se registre.

## 5. Reglas de negocio principales

1. Un proyecto nace en **cotización**. Solo puede aprobarse si tiene estimación de horas.
2. Al **aprobarse**, el precio final queda guardado (`approved_price`, fecha y usuario) y la estimación, los costos extra y la complejidad ya no se pueden modificar.
3. No se puede regresar a cotización un proyecto que ya tiene horas o facturas.
4. Solo un administrador puede reabrir un proyecto terminado o cancelado.
5. Los costos extra **obligatorios** siempre se aplican. Los **opcionales** se pueden incluir o quitar. El margen y los impuestos siempre son porcentajes.
6. Las horas solo se registran en proyectos **aprobados o en desarrollo**, por integrantes del equipo. No se aceptan fechas futuras ni más de 12 h por persona al día.
7. Cada estimación y cada registro de horas **guardan la tarifa del momento**: cambiar una tarifa no altera el historial.
8. No se puede facturar más de lo pendiente por facturar, ni registrar un anticipo mayor al saldo.
9. Los pagos se registran en la moneda de su factura y no pueden exceder el saldo de la factura. El estado de la factura (emitida, pago parcial, pagada) se calcula solo.
10. Las facturas **no se borran: se cancelan con motivo**, y solo si no tienen pagos. Solo un administrador puede eliminar un pago o un anticipo, y queda registrado en la bitácora.
11. Los tipos de cambio no se editan: se agrega uno nuevo y se conserva el historial.
12. No se eliminan clientes, tarifas ni tecnologías que ya estén en uso.

## 6. Auditoría

**Del software (bitácora):** cada alta, cambio y baja de proyectos, estimaciones, costos extra, horas, facturas, pagos, anticipos, clientes, tarifas, tecnologías, divisas, usuarios y configuración se registra automáticamente. El registro incluye el usuario, el perfil, la fecha, la IP y los valores anteriores y nuevos. También se registran los inicios y cierres de sesión y los intentos de acceso fallidos. La bitácora es de solo lectura y se puede filtrar y exportar a CSV.

**De los proyectos (hallazgos automáticos):**

- Desviación de horas mayor al umbral de advertencia (10 %) o crítico (25 %). Los umbrales se configuran.
- Costo real mayor al precio sin IVA, o costo proyectado mayor al precio.
- Lo facturado supera el precio final.
- El precio actual es distinto al aprobado por el cliente.
- Proyecto aprobado o en desarrollo sin anticipo.
- Proyecto terminado con saldo por cobrar.
- Facturas canceladas, horas sin estimación y fecha de entrega vencida.

## 7. Pruebas

```bash
cd backend
php artisan test
```

`tests/Feature/ProjectCostingTest.php` verifica:

- La fórmula de cotización y la conversión de divisas.
- Los costos opcionales y obligatorios.
- El congelamiento de la cotización al aprobarse.
- Las reglas de facturación y cobranza, y las de registro de horas.
- La visibilidad por perfil y la bitácora de auditoría.

## 8. Estructura

```
backend/
  app/Services/ProjectCostService.php   ← motor de cotización, valuación y hallazgos
  app/Services/CurrencyService.php      ← tipos de cambio y conversión
  app/Services/AuditLogger.php          ← escritura de la bitácora
  app/Models/Concerns/Auditable.php     ← auditoría automática de los modelos
  app/Http/Controllers/Api/             ← endpoints de la API
  routes/api.php                        ← rutas y permisos por perfil
  database/seeders/DatabaseSeeder.php   ← datos de demostración
frontend/
  src/App.jsx                           ← menú y navegación por perfil
  src/pages/                            ← pantallas
  src/components/ui.jsx                 ← componentes reutilizables
docker-compose.yml                      ← MariaDB + API + frontend
```

> **Nota:** los tipos de cambio de los datos de demostración son valores de ejemplo; deben actualizarse con el tipo de cambio publicado por Banxico/DOF.
