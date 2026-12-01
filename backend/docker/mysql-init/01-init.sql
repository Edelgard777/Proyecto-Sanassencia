SET NAMES utf8mb4;

CREATE DATABASE IF NOT EXISTS sana_usuarios
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

CREATE DATABASE IF NOT EXISTS sana_agenda
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE sana_usuarios;

CREATE TABLE IF NOT EXISTS usuarios (
    id BIGINT NOT NULL AUTO_INCREMENT,
    nombre VARCHAR(120) NOT NULL,
    correo VARCHAR(160) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    rol VARCHAR(20) NOT NULL DEFAULT 'PACIENTE',
    activo BIT(1) NOT NULL DEFAULT b'1',
    fecha_creacion DATETIME(6) NOT NULL,
    CONSTRAINT pk_usuarios PRIMARY KEY (id),
    CONSTRAINT uk_usuarios_correo UNIQUE (correo)
) ENGINE=InnoDB
  DEFAULT CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE sana_agenda;

CREATE TABLE IF NOT EXISTS especialidades (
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

CREATE TABLE IF NOT EXISTS profesionales (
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

CREATE TABLE IF NOT EXISTS citas (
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

INSERT IGNORE INTO especialidades (id, nombre, descripcion, emoji, profesional, modalidad, precio, activo, oferta) VALUES
(1, 'Psicología Infanto-Juvenil', 'Acompañamiento psicológico integral para niños y jóvenes.', '🌱', '5 Especialistas', 'Ambas', 0.0, b'1', b'0'),
(2, 'Psicología Adulto', 'Atención psicoterapéutica especializada para adultos.', '🧠', '5 Especialistas', 'Ambas', 0.0, b'1', b'0'),
(3, 'Terapia Ocupacional', 'Estimulación sensorial y desarrollo de autonomía.', '🧩', '4 Especialistas', 'Ambas', 0.0, b'1', b'0'),
(4, 'Nutrición Integrativa', 'Planes nutricionales enfocados en el bienestar holístico.', '🥗', '4 Especialistas', 'Ambas', 0.0, b'1', b'0'),
(5, 'Terapia Integrativa', 'Tratamientos holísticos para el equilibrio cuerpo-mente.', '🌿', '4 Especialistas', 'Ambas', 0.0, b'1', b'0'),
(6, 'Acupuntura', 'Medicina tradicional china para alivio de dolores y estrés.', '🪡', '4 Especialistas', 'Presencial', 0.0, b'1', b'0'),
(7, 'Quiropraxia', 'Alineación vertebral y salud del sistema neuromusculoesquelético.', '🦴', '4 Especialistas', 'Presencial', 0.0, b'1', b'0');

INSERT IGNORE INTO profesionales (id, nombre, especialidad_id, modalidad, activo) VALUES
(1, 'Psic. Andrea Soto', 1, 'Ambas', b'1'),
(2, 'Psic. Felipe Morales', 1, 'Online', b'1'),
(3, 'Psic. Francisca Araya', 1, 'Ambas', b'1'),
(4, 'Psic. Esteban Paredes', 1, 'Presencial', b'1'),
(5, 'Psic. Lucía Fernández', 1, 'Ambas', b'1'),
(6, 'Psic. Roberto Gómez', 2, 'Ambas', b'1'),
(7, 'Psic. María José Silva', 2, 'Online', b'1'),
(8, 'Psic. Andrés Fuentes', 2, 'Ambas', b'1'),
(9, 'Psic. Carla Morales', 2, 'Presencial', b'1'),
(10, 'Psic. Diego Castro', 2, 'Ambas', b'1'),
(11, 'TO. Javiera Paz', 3, 'Ambas', b'1'),
(12, 'TO. Camila Rojas', 3, 'Presencial', b'1'),
(13, 'TO. Gonzalo Vera', 3, 'Ambas', b'1'),
(14, 'TO. Valentina Soto', 3, 'Presencial', b'1'),
(15, 'Nut. Felipe Morales', 4, 'Ambas', b'1'),
(16, 'Nut. Paula Valenzuela', 4, 'Online', b'1'),
(17, 'Nut. Hernán Saavedra', 4, 'Ambas', b'1'),
(18, 'Nut. Constanza Pizarro', 4, 'Ambas', b'1'),
(19, 'Esp. Claudia Parra', 5, 'Ambas', b'1'),
(20, 'Esp. Gabriel Espinoza', 5, 'Presencial', b'1'),
(21, 'Esp. Sofía Loyola', 5, 'Ambas', b'1'),
(22, 'Esp. Tomás Reyes', 5, 'Online', b'1'),
(23, 'Dr. Chen Wei', 6, 'Presencial', b'1'),
(24, 'Acup. Beatriz Mendoza', 6, 'Presencial', b'1'),
(25, 'Acup. Matías Navarrete', 6, 'Presencial', b'1'),
(26, 'Acup. Daniela Godoy', 6, 'Presencial', b'1'),
(27, 'Quiro. Rodrigo Tapia', 7, 'Presencial', b'1'),
(28, 'Quiro. Nicolás Sepúlveda', 7, 'Presencial', b'1'),
(29, 'Quiro. María Ignacia Bravo', 7, 'Presencial', b'1'),
(30, 'Quiro. Sebastián Salinas', 7, 'Presencial', b'1');
