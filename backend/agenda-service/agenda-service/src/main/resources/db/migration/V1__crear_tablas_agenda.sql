CREATE TABLE especialidades (
    id BIGINT NOT NULL AUTO_INCREMENT,
    profesional VARCHAR(60) NULL,
    nombre VARCHAR(120) NOT NULL,
    descripcion TEXT NULL,
    modalidad VARCHAR(20) NULL DEFAULT 'Ambas',
    precio DOUBLE NULL DEFAULT 0.0,
    activo BIT(1) NULL DEFAULT b'1',
    oferta BIT(1) NULL DEFAULT b'0',
    emoji VARCHAR(16) NULL DEFAULT '🌿',
    CONSTRAINT pk_especialidades PRIMARY KEY (id)
) ENGINE=InnoDB
  DEFAULT CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

CREATE TABLE profesionales (
    id BIGINT NOT NULL AUTO_INCREMENT,
    nombre VARCHAR(120) NOT NULL,
    especialidad_id BIGINT NOT NULL,
    modalidad VARCHAR(30) NOT NULL,
    activo BIT(1) NOT NULL DEFAULT b'1',
    CONSTRAINT pk_profesionales PRIMARY KEY (id),
    CONSTRAINT fk_profesionales_especialidad
        FOREIGN KEY (especialidad_id) REFERENCES especialidades(id)
) ENGINE=InnoDB
  DEFAULT CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

CREATE TABLE citas (
    id BIGINT NOT NULL AUTO_INCREMENT,
    usuario_id BIGINT NULL,
    paciente VARCHAR(120) NOT NULL,
    correo VARCHAR(160) NOT NULL,
    servicio_id BIGINT NOT NULL,
    profesional_id BIGINT NOT NULL,
    fecha VARCHAR(20) NOT NULL,
    hora VARCHAR(20) NOT NULL,
    modalidad VARCHAR(20) NULL DEFAULT 'Presencial',
    mensaje TEXT NULL,
    estado VARCHAR(30) NULL DEFAULT 'Pendiente',
    pago VARCHAR(30) NULL DEFAULT 'No realizado',
    creada_en VARCHAR(50) NULL,
    CONSTRAINT pk_citas PRIMARY KEY (id),
    CONSTRAINT fk_citas_especialidad
        FOREIGN KEY (servicio_id) REFERENCES especialidades(id),
    CONSTRAINT fk_citas_profesional
        FOREIGN KEY (profesional_id) REFERENCES profesionales(id),
    INDEX idx_citas_usuario_id (usuario_id),
    INDEX idx_citas_fecha (fecha),
    INDEX idx_citas_profesional_fecha (profesional_id, fecha)
) ENGINE=InnoDB
  DEFAULT CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
