# Guía de despliegue en Docker y AWS EC2 (Amazon Linux 2023) — SanaEsencia

## Qué se ajustó en el proyecto para que nunca pierda conexión

En proyectos con frontend + backend separados, el error clásico al subir a AWS (o al cambiar/fijar una IP) ocurre por tres razones que ya quedaron corregidas en este repositorio:

1. **Sin IPs ni `localhost` quemados en el frontend**  
   En [src/context/SanaContext.jsx](src/context/SanaContext.jsx) y [src/data/almacen.js](src/data/almacen.js), el frontend ahora apunta a rutas relativas (`/api`).  
   - En producción (Docker), **Nginx** ([nginx.conf](nginx.conf)) escucha en el puerto `80`, sirve la app React y redirige internamente:
     - `/api/auth` y `/api/usuarios` -> `usuarios-service:8081`
     - `/api/especialidades`, `/api/profesionales` y `/api/citas` -> `agenda-service:8082`
   - En desarrollo local (`npm run dev`), [vite.config.js](vite.config.js) hace ese mismo proxy hacia `localhost:8081` y `localhost:8082`.
   - **Resultado:** No importa si la EC2 usa IP dinámica, IP Elástica o un dominio: el navegador siempre se conecta al mismo origen y **no hay errores de CORS ni IPs rotas**.

2. **CORS y MySQL configurables por variables de entorno**  
   En [backend/usuarios-service/usuarios-service/src/main/resources/application.properties](backend/usuarios-service/usuarios-service/src/main/resources/application.properties), [backend/agenda-service/agenda-service/src/main/resources/application.properties](backend/agenda-service/agenda-service/src/main/resources/application.properties) y ambos `SecurityConfig.java`, la conexión a MySQL (`MYSQL_HOST`, `MYSQL_PORT`, `DB_USERNAME`, `DB_PASSWORD`) y `CORS_ALLOWED_ORIGINS` se leen desde variables de entorno.

3. **Arranque automático al encender o reiniciar la instancia**  
   En [docker-compose.yml](docker-compose.yml):
   - Todos los servicios (`mysql`, `usuarios-service`, `agenda-service`, `frontend`) tienen `restart: always`.
   - `usuarios-service` y `agenda-service` esperan a que `mysql` esté saludable (`condition: service_healthy`) antes de arrancar.
   - En el primer arranque, [backend/docker/mysql-init/01-init.sql](backend/docker/mysql-init/01-init.sql) crea `sana_usuarios` y `sana_agenda`, sus tablas y los datos iniciales de especialidades y profesionales.
   - Todos los contenedores corren sobre imágenes **Linux** (`alpine`).

---

## Parte 1: Probar primero con Docker en tu PC (Windows)

1. Abre **Docker Desktop** (asegúrate de que esté usando **Linux containers**, que es el modo por defecto) y espera a que aparezca en verde (*Engine running*).
2. En PowerShell, dentro de la carpeta del proyecto:
   ```powershell
   cd C:\Users\Edel\Desktop\Proyecto-Sanassencia-Rama-Mark
   docker compose up -d --build
   ```
3. Verifica que los 4 contenedores estén levantados:
   ```powershell
   docker compose ps
   ```
4. Abre en tu navegador: `http://localhost` (y prueba iniciar sesión, registrar usuario, ver especialidades y agendar una cita).
5. Cuando termines la prueba local, puedes detenerlo con:
   ```powershell
   docker compose down
   ```

---

## Parte 2: Crear la instancia EC2 en AWS (Amazon Linux 2023)

1. Entra a la consola de AWS -> **EC2** -> **Launch instance** (*Lanzar instancia*).
2. Configura:
   - **Name:** `sanaesencia-web`
   - **AMI (Sistema Operativo):** **Amazon Linux 2023 AMI** (64-bit x86).
   - **Instance type:**
     - Recomendado: **`t3.small`** (2 vCPU, 2 GB RAM) para ejecutar MySQL 8 + 2 microservicios Spring Boot + Nginx cómodamente.
     - Si usas Capa Gratuita (**`t2.micro`** o **`t3.micro`**, 1 GB RAM), sigue el paso de **Swap** más abajo para evitar que Linux cierre MySQL o Java por falta de memoria.
   - **Key pair:** Crea o selecciona un par de claves (`.pem`) y guárdalo bien.
   - **Network settings (Security Group):** Crea un grupo de seguridad con estas reglas de entrada (*Inbound rules*):
     - `SSH` (puerto `22`) -> Origen: **My IP** (tu IP actual)
     - `HTTP` (puerto `80`) -> Origen: **Anywhere (`0.0.0.0/0`)**
   - **Configure storage:** **20 GiB gp3** (8 GB se quedan cortos al compilar imágenes Maven/Node/MySQL).
3. Haz clic en **Launch instance**.

### (Opcional pero recomendado) Fijar una IP Elástica (Elastic IP)
Si quieres que tu instancia conserve siempre la misma IP pública aunque la detengas y la vuelvas a iniciar:
1. En el menú izquierdo de EC2 ve a **Network & Security -> Elastic IPs**.
2. Clic en **Allocate Elastic IP address** -> **Allocate**.
3. Selecciona la IP creada -> **Actions -> Associate Elastic IP address**.
4. Elige tu instancia `sanaesencia-web` y guarda.  
*(Nota: Una Elastic IP es gratuita mientras esté asociada a una instancia encendida. Y gracias al proxy de Nginx en `/api`, incluso si no la usas y la IP cambia, el sitio seguirá conectando bien.)*

---

## Parte 3: Preparar la instancia Amazon Linux 2023 (Docker + arranque automático)

Conéctate por SSH desde PowerShell (ajusta la ruta de tu `.pem` y la IP de tu instancia; en Amazon Linux el usuario es **`ec2-user`**):

```powershell
ssh -i "C:\ruta\a\tu-clave.pem" ec2-user@TU_IP_EC2
```

Ya dentro de la instancia Amazon Linux 2023, ejecuta:

### 1. Instalar Docker, Docker Compose v2 y utilidades
```bash
sudo dnf update -y
sudo dnf install -y docker tar gzip
sudo systemctl enable --now docker
sudo usermod -aG docker ec2-user

sudo mkdir -p /usr/local/lib/docker/cli-plugins
sudo curl -SL "https://github.com/docker/compose/releases/latest/download/docker-compose-linux-$(uname -m)" -o /usr/local/lib/docker/cli-plugins/docker-compose
sudo chmod +x /usr/local/lib/docker/cli-plugins/docker-compose
```

Verifica que quedó habilitado para arrancar al inicio:
```bash
sudo systemctl is-enabled docker
docker compose version
```
*(Debería responder `enabled` y mostrar la versión de Docker Compose).*

Cierra la sesión (`exit`) y vuelve a entrar por SSH para que se aplique el grupo `docker` al usuario `ec2-user`.

### 2. Agregar 2 GB de Swap (obligatorio si usas `t2.micro` / `t3.micro` de 1 GB RAM)
```bash
sudo dd if=/dev/zero of=/swapfile bs=128M count=16
sudo chmod 600 /swapfile
sudo mkswap /swapfile
sudo swapon /swapfile
echo '/swapfile swap swap defaults 0 0' | sudo tee -a /etc/fstab
```

---

## Parte 4: Subir el proyecto a EC2 y levantarlo

Desde **PowerShell en tu PC** (sin incluir `node_modules` ni `target` para que suba rápido), empaqueta el proyecto y súbelo con `scp`:

```powershell
cd C:\Users\Edel\Desktop\Proyecto-Sanassencia-Rama-Mark
tar --exclude=node_modules --exclude=coverage --exclude=backend/usuarios-service/usuarios-service/target --exclude=backend/agenda-service/agenda-service/target --exclude=backend/usuarios-service/target --exclude=backend/agenda-service/target -czf ..\sanaesencia.tar.gz .
scp -i "C:\ruta\a\tu-clave.pem" ..\sanaesencia.tar.gz ec2-user@TU_IP_EC2:~/
```

Luego, **dentro de la instancia EC2**:

```bash
mkdir -p ~/sanaesencia
tar -xzf ~/sanaesencia.tar.gz -C ~/sanaesencia
cd ~/sanaesencia
cp .env.example .env
nano .env
```
*(Si `nano` no está instalado, usa `vi .env` o `sudo dnf install -y nano`).*  
En `.env`, cambia `DB_PASSWORD` por una contraseña segura (sin espacios ni `$`), guarda y sal.

Construye y levanta todo en segundo plano:

```bash
docker compose up -d --build
```

La primera compilación tardará unos minutos mientras descarga dependencias de Maven y npm. Cuando termine, verifica:

```bash
docker compose ps
```
Deberías ver `sanaesencia-mysql` (`healthy`), `sanaesencia-usuarios`, `sanaesencia-agenda` y `sanaesencia-frontend` en estado `Up`.

Abre en tu navegador:
`http://TU_IP_EC2`

---

## Parte 5: Probar que queda siempre en línea al reiniciar la EC2

1. Reinicia la instancia desde SSH o desde la consola de AWS:
   ```bash
   sudo reboot
   ```
2. Espera ~1 minuto y vuelve a entrar a `http://TU_IP_EC2` en tu navegador (o verifica con `docker compose ps` por SSH).
3. Gracias a `systemctl enable docker` + `restart: always` en todos los contenedores + Nginx en `/api`, la aplicación volverá a estar en línea automáticamente sin tener que ejecutar ningún comando ni editar IPs.

---

## Crear usuario administrador (si necesitas acceder a `/administracion`)

1. Regístrate normalmente desde la web en `http://TU_IP_EC2/registro`.
2. Promueve ese usuario a `ADMIN` en MySQL dentro del contenedor:
   ```bash
   docker exec -it sanaesencia-mysql mysql -u root -p
   ```
   (Ingresa tu `DB_PASSWORD` del archivo `.env`) y ejecuta:
   ```sql
   USE sana_usuarios;
   UPDATE usuarios SET rol = 'ADMIN' WHERE correo = 'tu_correo@ejemplo.com';
   EXIT;
   ```
3. Cierra sesión en la web y vuelve a iniciar sesión para que el JWT incluya el rol `ADMIN`.
