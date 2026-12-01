# Migraciones Flyway - SanaEsencia Backend

Se incorporó Flyway a `usuarios-service` y `agenda-service`.

## Bases de datos vacías

Crear previamente en MySQL:
```sql
CREATE DATABASE sana_usuarios CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE sana_agenda CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

Configurar en cada servicio las variables `DB_USERNAME` y `DB_PASSWORD`.
En local, `MYSQL_HOST` usa `localhost` por defecto.

## Migraciones
- usuarios-service: `V1__crear_tabla_usuarios.sql`
- agenda-service: `V1__crear_tablas_agenda.sql`
- agenda-service: `V2__insertar_datos_iniciales.sql`

Flyway las ejecuta automáticamente al iniciar cada servicio y registra su estado
en `flyway_schema_history`. No ejecutar los scripts manualmente si Flyway ya los aplicó.

Hibernate está en modo `validate`: no crea ni modifica tablas; verifica que las
entidades coincidan con el esquema administrado por Flyway.

## Importante
`usuario_id` en `citas` es una referencia lógica al microservicio de usuarios.
No se crea una clave foránea entre ambas bases porque son bases separadas.

Los scripts corresponden a las entidades incluidas en este ZIP. Si se modifican
entidades o columnas posteriormente, crear nuevas migraciones `V3__...sql`, etc.
No editar migraciones que ya hayan sido ejecutadas en un entorno compartido.
