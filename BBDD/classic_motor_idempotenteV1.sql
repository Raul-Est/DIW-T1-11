-- DIW-T1 | I Rally & Concentración Histórica Classic Motor
-- MySQL 8.4+ | Script idempotente y DESTRUCTIVO: elimina y reconstruye classic_motor.
-- ATENCION: DROP DATABASE borra todos los datos y objetos de classic_motor.
-- Ejecutar solo en desarrollo/pruebas cuando se autorice perder todo su contenido.
-- No ejecutar en producción ni contra una base con datos que se deban conservar.
-- No contiene usuarios, contraseñas, claves API ni GRANTs.
-- La aplicación debe acceder a MySQL desde un backend, nunca directamente desde Angular.

-- Se crea vacía si aún no existe, para poder seleccionar la base y retirar las tablas conocidas.
CREATE DATABASE IF NOT EXISTS classic_motor
  CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
USE classic_motor;

-- Tablas en orden inverso de dependencias. Sus índices y claves se eliminan con cada tabla.
DROP TABLE IF EXISTS resultados_historicos;
DROP TABLE IF EXISTS auditoria_inscripciones;
DROP TABLE IF EXISTS vehiculos_importados;
DROP TABLE IF EXISTS imagenes_vehiculo;
DROP TABLE IF EXISTS puntos_control;
DROP TABLE IF EXISTS actividades;
DROP TABLE IF EXISTS inscripciones;
DROP TABLE IF EXISTS etapas;
DROP TABLE IF EXISTS reglamentos;
DROP TABLE IF EXISTS galeria_historica;
DROP TABLE IF EXISTS competiciones_historicas;
DROP TABLE IF EXISTS importaciones_api;
DROP TABLE IF EXISTS vehiculos;
DROP TABLE IF EXISTS participantes;
DROP TABLE IF EXISTS fuentes_datos;
DROP TABLE IF EXISTS categorias;
DROP TABLE IF EXISTS eventos;

-- Elimina también cualquier otro objeto de esta base antes de reconstruirla.
DROP DATABASE IF EXISTS classic_motor;

CREATE DATABASE IF NOT EXISTS classic_motor
  CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
USE classic_motor;
SET NAMES utf8mb4 COLLATE utf8mb4_0900_ai_ci;
SET time_zone = '+00:00';

CREATE TABLE IF NOT EXISTS categorias (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  codigo VARCHAR(40) NOT NULL UNIQUE,
  nombre VARCHAR(80) NOT NULL,
  descripcion TEXT NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS eventos (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  codigo VARCHAR(60) NOT NULL UNIQUE,
  nombre VARCHAR(180) NOT NULL,
  descripcion TEXT NULL,
  fecha_inicio DATE NULL,
  fecha_fin DATE NULL,
  lugar_encuentro VARCHAR(200) NULL,
  direccion VARCHAR(255) NULL,
  latitud DECIMAL(10,7) NULL,
  longitud DECIMAL(10,7) NULL,
  imagen_portada VARCHAR(500) NULL,
  publicado BOOLEAN NOT NULL DEFAULT FALSE,
  creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  actualizado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT chk_eventos_fechas CHECK (fecha_fin IS NULL OR fecha_inicio IS NULL OR fecha_fin >= fecha_inicio),
  CONSTRAINT chk_eventos_lat CHECK (latitud IS NULL OR latitud BETWEEN -90 AND 90),
  CONSTRAINT chk_eventos_lon CHECK (longitud IS NULL OR longitud BETWEEN -180 AND 180),
  CONSTRAINT chk_eventos_coordenadas CHECK ((latitud IS NULL) = (longitud IS NULL))
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS participantes (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL,
  apellidos VARCHAR(150) NOT NULL,
  email VARCHAR(254) NOT NULL,
  telefono VARCHAR(30) NULL,
  creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_participantes_email (email)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS vehiculos (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  slug VARCHAR(180) NOT NULL UNIQUE,
  marca VARCHAR(100) NOT NULL,
  modelo VARCHAR(120) NOT NULL,
  version VARCHAR(120) NULL,
  anio SMALLINT UNSIGNED NOT NULL,
  categoria_id INT UNSIGNED NOT NULL,
  potencia_cv SMALLINT UNSIGNED NULL,
  cilindrada_cc INT UNSIGNED NULL,
  combustible VARCHAR(50) NULL,
  transmision VARCHAR(100) NULL,
  traccion VARCHAR(50) NULL,
  historial TEXT NULL,
  descripcion TEXT NULL,
  destacado BOOLEAN NOT NULL DEFAULT FALSE,
  publicado BOOLEAN NOT NULL DEFAULT FALSE,
  creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  actualizado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_vehiculos_categoria FOREIGN KEY (categoria_id) REFERENCES categorias(id),
  CONSTRAINT chk_vehiculos_anio CHECK (anio BETWEEN 1886 AND 2100),
  INDEX idx_vehiculos_filtros (categoria_id, anio, marca),
  INDEX idx_vehiculos_destacados (publicado, destacado)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS imagenes_vehiculo (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  vehiculo_id INT UNSIGNED NOT NULL,
  url VARCHAR(500) NOT NULL,
  texto_alternativo VARCHAR(255) NULL,
  url_fuente VARCHAR(500) NULL,
  autor VARCHAR(180) NULL,
  licencia VARCHAR(120) NULL,
  url_licencia VARCHAR(500) NULL,
  atribucion TEXT NULL,
  licencia_verificada BOOLEAN NOT NULL DEFAULT FALSE,
  publicada BOOLEAN NOT NULL DEFAULT FALSE,
  orden SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  UNIQUE KEY uq_imagen_vehiculo (vehiculo_id, url),
  CONSTRAINT fk_imagenes_vehiculo FOREIGN KEY (vehiculo_id) REFERENCES vehiculos(id) ON DELETE CASCADE,
  CONSTRAINT chk_imagen_vehiculo_licencia CHECK (licencia_verificada = FALSE OR (url_fuente IS NOT NULL AND autor IS NOT NULL AND licencia IS NOT NULL)),
  CONSTRAINT chk_imagen_vehiculo_publicacion CHECK (publicada = FALSE OR licencia_verificada = TRUE),
  INDEX idx_imagen_vehiculo_publicada (vehiculo_id, publicada, orden)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS inscripciones (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  evento_id INT UNSIGNED NOT NULL,
  participante_id INT UNSIGNED NOT NULL,
  vehiculo_id INT UNSIGNED NOT NULL,
  categoria_id INT UNSIGNED NOT NULL,
  estado ENUM('pendiente','en_revision','aceptada','rechazada','cancelada') NOT NULL DEFAULT 'pendiente',
  normativa_aceptada BOOLEAN NOT NULL DEFAULT FALSE,
  normativa_aceptada_en DATETIME NULL,
  creada_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  actualizada_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_inscripcion_evento_participante_vehiculo (evento_id, participante_id, vehiculo_id),
  CONSTRAINT fk_ins_evento FOREIGN KEY (evento_id) REFERENCES eventos(id),
  CONSTRAINT fk_ins_participante FOREIGN KEY (participante_id) REFERENCES participantes(id),
  CONSTRAINT fk_ins_vehiculo FOREIGN KEY (vehiculo_id) REFERENCES vehiculos(id),
  CONSTRAINT fk_ins_categoria FOREIGN KEY (categoria_id) REFERENCES categorias(id),
  CONSTRAINT chk_ins_normativa CHECK (normativa_aceptada = FALSE OR normativa_aceptada_en IS NOT NULL),
  INDEX idx_ins_estado (evento_id, estado)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS etapas (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  evento_id INT UNSIGNED NOT NULL,
  numero SMALLINT UNSIGNED NOT NULL,
  nombre VARCHAR(180) NOT NULL,
  descripcion TEXT NULL,
  fecha DATE NULL,
  hora_salida TIME NULL,
  hora_llegada TIME NULL,
  origen VARCHAR(200) NULL,
  destino VARCHAR(200) NULL,
  distancia_km DECIMAL(8,2) NULL,
  url_mapa VARCHAR(500) NULL,
  UNIQUE KEY uq_etapa_numero (evento_id, numero),
  CONSTRAINT fk_etapa_evento FOREIGN KEY (evento_id) REFERENCES eventos(id),
  CONSTRAINT chk_etapa_distancia CHECK (distancia_km IS NULL OR distancia_km >= 0)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS puntos_control (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  etapa_id INT UNSIGNED NOT NULL,
  numero SMALLINT UNSIGNED NOT NULL,
  nombre VARCHAR(180) NOT NULL,
  tipo ENUM('salida','control','reagrupamiento','meta') NOT NULL DEFAULT 'control',
  latitud DECIMAL(10,7) NULL,
  longitud DECIMAL(10,7) NULL,
  km_desde_salida DECIMAL(8,2) NULL,
  hora_prevista TIME NULL,
  UNIQUE KEY uq_punto_etapa (etapa_id, numero),
  CONSTRAINT fk_punto_etapa FOREIGN KEY (etapa_id) REFERENCES etapas(id) ON DELETE CASCADE,
  CONSTRAINT chk_punto_lat CHECK (latitud IS NULL OR latitud BETWEEN -90 AND 90),
  CONSTRAINT chk_punto_lon CHECK (longitud IS NULL OR longitud BETWEEN -180 AND 180),
  CONSTRAINT chk_punto_coordenadas CHECK ((latitud IS NULL) = (longitud IS NULL)),
  CONSTRAINT chk_punto_km CHECK (km_desde_salida IS NULL OR km_desde_salida >= 0)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS actividades (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  evento_id INT UNSIGNED NOT NULL,
  etapa_id INT UNSIGNED NULL,
  titulo VARCHAR(180) NOT NULL,
  descripcion TEXT NULL,
  inicio DATETIME NOT NULL,
  fin DATETIME NULL,
  ubicacion VARCHAR(200) NULL,
  orden SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  CONSTRAINT fk_actividad_evento FOREIGN KEY (evento_id) REFERENCES eventos(id),
  CONSTRAINT fk_actividad_etapa FOREIGN KEY (etapa_id) REFERENCES etapas(id) ON DELETE SET NULL,
  CONSTRAINT chk_actividad_fechas CHECK (fin IS NULL OR fin >= inicio),
  INDEX idx_actividad_programa (evento_id, inicio)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS reglamentos (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  evento_id INT UNSIGNED NOT NULL,
  codigo VARCHAR(80) NOT NULL,
  titulo VARCHAR(180) NOT NULL,
  seccion ENUM('general','seguridad','tecnica','inscripcion') NOT NULL,
  contenido LONGTEXT NOT NULL,
  orden SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  publicado BOOLEAN NOT NULL DEFAULT FALSE,
  UNIQUE KEY uq_reglamento_codigo (evento_id, codigo),
  CONSTRAINT fk_reglamento_evento FOREIGN KEY (evento_id) REFERENCES eventos(id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS galeria_historica (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  evento_id INT UNSIGNED NULL,
  titulo VARCHAR(180) NOT NULL,
  descripcion TEXT NULL,
  anio SMALLINT UNSIGNED NULL,
  url_imagen VARCHAR(500) NOT NULL,
  texto_alternativo VARCHAR(255) NOT NULL,
  url_fuente VARCHAR(500) NULL,
  autor VARCHAR(180) NULL,
  licencia VARCHAR(120) NULL,
  url_licencia VARCHAR(500) NULL,
  atribucion TEXT NULL,
  licencia_verificada BOOLEAN NOT NULL DEFAULT FALSE,
  orden SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  publicado BOOLEAN NOT NULL DEFAULT FALSE,
  CONSTRAINT fk_galeria_evento FOREIGN KEY (evento_id) REFERENCES eventos(id) ON DELETE SET NULL,
  CONSTRAINT chk_galeria_licencia CHECK (licencia_verificada = FALSE OR (url_fuente IS NOT NULL AND autor IS NOT NULL AND licencia IS NOT NULL)),
  CONSTRAINT chk_galeria_publicacion CHECK (publicado = FALSE OR licencia_verificada = TRUE)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS fuentes_datos (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  codigo VARCHAR(60) NOT NULL UNIQUE,
  nombre VARCHAR(150) NOT NULL,
  tipo ENUM('catalogo_vehiculos','resultados_historicos','imagenes') NOT NULL,
  url_api VARCHAR(500) NOT NULL,
  url_documentacion VARCHAR(500) NULL,
  url_terminos VARCHAR(500) NULL,
  licencia_declarada VARCHAR(150) NULL,
  terminos_revisados_en DATETIME NULL,
  habilitada BOOLEAN NOT NULL DEFAULT FALSE,
  creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  actualizado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT chk_fuente_habilitacion CHECK (habilitada = FALSE OR terminos_revisados_en IS NOT NULL)
) ENGINE=InnoDB;

-- Guardar solo la ruta/recurso, sin tokens; redactar PII y secretos de los errores.
CREATE TABLE IF NOT EXISTS importaciones_api (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  fuente_id INT UNSIGNED NOT NULL,
  clave_idempotencia VARCHAR(128) NOT NULL,
  estado ENUM('iniciada','completada','parcial','fallida') NOT NULL DEFAULT 'iniciada',
  recurso_solicitado VARCHAR(500) NOT NULL,
  codigo_http SMALLINT UNSIGNED NULL,
  registros_leidos INT UNSIGNED NOT NULL DEFAULT 0,
  registros_insertados INT UNSIGNED NOT NULL DEFAULT 0,
  registros_actualizados INT UNSIGNED NOT NULL DEFAULT 0,
  registros_rechazados INT UNSIGNED NOT NULL DEFAULT 0,
  codigo_error VARCHAR(80) NULL,
  resumen_error VARCHAR(500) NULL,
  iniciada_en DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  finalizada_en DATETIME NULL,
  UNIQUE KEY uq_importacion_idempotencia (fuente_id, clave_idempotencia),
  UNIQUE KEY uq_importacion_id_fuente (id, fuente_id),
  CONSTRAINT fk_importacion_fuente FOREIGN KEY (fuente_id) REFERENCES fuentes_datos(id),
  CONSTRAINT chk_importacion_fechas CHECK (finalizada_en IS NULL OR finalizada_en >= iniciada_en),
  INDEX idx_importacion_estado_fecha (fuente_id, estado, iniciada_en)
) ENGINE=InnoDB;

-- Registros normalizados en espera de revisión; no se publican automáticamente.
CREATE TABLE IF NOT EXISTS vehiculos_importados (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  fuente_id INT UNSIGNED NOT NULL,
  importacion_id INT UNSIGNED NOT NULL,
  identificador_externo VARCHAR(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
  vehiculo_id INT UNSIGNED NULL,
  marca VARCHAR(100) NOT NULL,
  modelo VARCHAR(120) NOT NULL,
  version VARCHAR(120) NULL,
  anio SMALLINT UNSIGNED NULL,
  potencia_cv SMALLINT UNSIGNED NULL,
  cilindrada_cc INT UNSIGNED NULL,
  url_fuente VARCHAR(500) NULL,
  hash_datos CHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  estado_revision ENUM('pendiente','aprobado','descartado') NOT NULL DEFAULT 'pendiente',
  obtenido_en DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  actualizado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_vehiculo_importado_externo (fuente_id, identificador_externo),
  CONSTRAINT fk_vehiculo_importado_fuente FOREIGN KEY (fuente_id) REFERENCES fuentes_datos(id),
  CONSTRAINT fk_vehiculo_importado_importacion FOREIGN KEY (importacion_id, fuente_id) REFERENCES importaciones_api(id, fuente_id),
  CONSTRAINT fk_vehiculo_importado_vehiculo FOREIGN KEY (vehiculo_id) REFERENCES vehiculos(id) ON DELETE SET NULL,
  CONSTRAINT chk_vehiculo_importado_anio CHECK (anio IS NULL OR anio BETWEEN 1886 AND 2100),
  CONSTRAINT chk_vehiculo_importado_aprobado CHECK (estado_revision != 'aprobado' OR vehiculo_id IS NOT NULL),
  INDEX idx_vehiculo_importado_revision (estado_revision, obtenido_en)
) ENGINE=InnoDB;

-- Competiciones_historicas y Resultados históricos (p. ej., F1); no representan inscripciones del evento Classic Motor.
CREATE TABLE IF NOT EXISTS competiciones_historicas (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  fuente_id INT UNSIGNED NOT NULL,
  importacion_id INT UNSIGNED NOT NULL,
  identificador_externo VARCHAR(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
  serie VARCHAR(80) NOT NULL,
  temporada SMALLINT UNSIGNED NULL,
  numero_ronda SMALLINT UNSIGNED NULL,
  nombre VARCHAR(180) NOT NULL,
  fecha DATE NULL,
  circuito VARCHAR(180) NULL,
  localidad VARCHAR(120) NULL,
  pais VARCHAR(100) NULL,
  latitud DECIMAL(10,7) NULL,
  longitud DECIMAL(10,7) NULL,
  url_fuente VARCHAR(500) NULL,
  estado_revision ENUM('pendiente','aprobado','descartado') NOT NULL DEFAULT 'pendiente',
  publicado BOOLEAN NOT NULL DEFAULT FALSE,
  creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  actualizado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_competicion_fuente_externa (fuente_id, identificador_externo),
  UNIQUE KEY uq_competicion_id_fuente (id, fuente_id),
  CONSTRAINT fk_competicion_fuente FOREIGN KEY (fuente_id) REFERENCES fuentes_datos(id),
  CONSTRAINT fk_competicion_importacion FOREIGN KEY (importacion_id, fuente_id) REFERENCES importaciones_api(id, fuente_id),
  CONSTRAINT chk_competicion_lat CHECK (latitud IS NULL OR latitud BETWEEN -90 AND 90),
  CONSTRAINT chk_competicion_lon CHECK (longitud IS NULL OR longitud BETWEEN -180 AND 180),
  CONSTRAINT chk_competicion_coordenadas CHECK ((latitud IS NULL) = (longitud IS NULL)),
  CONSTRAINT chk_competicion_publicacion CHECK (publicado = FALSE OR estado_revision = 'aprobado'),
  INDEX idx_competicion_publicacion_fecha (publicado, fecha)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS resultados_historicos (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  competicion_id INT UNSIGNED NOT NULL,
  fuente_id INT UNSIGNED NOT NULL,
  importacion_id INT UNSIGNED NOT NULL,
  identificador_externo VARCHAR(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
  posicion SMALLINT UNSIGNED NULL,
  posicion_texto VARCHAR(20) NULL,
  numero_coche VARCHAR(12) NULL,
  piloto_nombre VARCHAR(100) NOT NULL,
  piloto_apellidos VARCHAR(120) NOT NULL,
  nacionalidad VARCHAR(80) NULL,
  constructor VARCHAR(150) NULL,
  puntos DECIMAL(8,3) NULL,
  estado_resultado VARCHAR(80) NULL,
  estado_revision ENUM('pendiente','aprobado','descartado') NOT NULL DEFAULT 'pendiente',
  url_piloto VARCHAR(500) NULL,
  url_constructor VARCHAR(500) NULL,
  creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  actualizado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_resultado_externo (competicion_id, identificador_externo),
  CONSTRAINT fk_resultado_competicion FOREIGN KEY (competicion_id, fuente_id) REFERENCES competiciones_historicas(id, fuente_id) ON DELETE CASCADE,
  CONSTRAINT fk_resultado_importacion FOREIGN KEY (importacion_id, fuente_id) REFERENCES importaciones_api(id, fuente_id),
  CONSTRAINT fk_resultado_fuente FOREIGN KEY (fuente_id) REFERENCES fuentes_datos(id),
  INDEX idx_resultado_revision (competicion_id, estado_revision, posicion)
) ENGINE=InnoDB;

-- El backend registra campos modificados, no valores personales anteriores o nuevos.
-- actor_referencia debe ser el identificador opaco del usuario autenticado, nunca su email.
-- La protección frente a UPDATE/DELETE requiere permisos de solo inserción en el despliegue.
CREATE TABLE IF NOT EXISTS auditoria_inscripciones (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  inscripcion_id INT UNSIGNED NOT NULL,
  actor_referencia VARCHAR(191) NOT NULL,
  accion ENUM('creada','estado_cambiado','actualizada','cancelada') NOT NULL,
  estado_anterior ENUM('pendiente','en_revision','aceptada','rechazada','cancelada') NULL,
  estado_nuevo ENUM('pendiente','en_revision','aceptada','rechazada','cancelada') NULL,
  campos_modificados JSON NULL,
  identificador_solicitud VARCHAR(64) NULL,
  registrada_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_auditoria_inscripcion FOREIGN KEY (inscripcion_id) REFERENCES inscripciones(id),
  INDEX idx_auditoria_inscripcion_fecha (inscripcion_id, registrada_en),
  INDEX idx_auditoria_actor_fecha (actor_referencia, registrada_en)
) ENGINE=InnoDB;


-- ******
-- INSERT
-- ******
-- Datos de referencia: no se sobrescriben cambios manuales ni se duplican.
INSERT INTO categorias (codigo, nombre, descripcion) VALUES
('turismos', 'Turismos', 'Vehículos de turismo participantes'),
('clasicos', 'Clásicos', 'Vehículos clásicos'),
('pre-clasicos', 'Pre-Clásicos', 'Vehículos de la categoría pre-clásica'),
('deportivos', 'Deportivos', 'Vehículos deportivos')
ON DUPLICATE KEY UPDATE id = id;

INSERT INTO eventos (codigo, nombre, descripcion, publicado) VALUES
('classic-motor-1', 'I Rally & Concentración Histórica Classic Motor',
 'Encuentro de automóviles históricos y pruebas de regularidad.', FALSE)
ON DUPLICATE KEY UPDATE id = id;

-- Fuentes desactivadas hasta revisar condiciones, licencia, límites y cobertura.
-- No se guardan claves API; no activar NHTSA para consultas masivas de VIN.
-- Jolpica ofrece resultados históricos de F1, no resultados de rallyes clásicos.
INSERT INTO fuentes_datos
  (codigo, nombre, tipo, url_api, url_documentacion, habilitada)
VALUES
  ('jolpica-f1', 'Jolpica F1', 'resultados_historicos',
   'https://api.jolpi.ca/ergast/f1',
   'https://github.com/jolpica/jolpica-f1', FALSE),
  ('nhtsa-vpic', 'NHTSA vPIC', 'catalogo_vehiculos',
   'https://vpic.nhtsa.dot.gov/api',
   'https://vpic.nhtsa.dot.gov/api/', FALSE),
  ('thevehicledb', 'TheVehicleDB', 'catalogo_vehiculos',
   'https://www.thevehicledb.com/api/v1/json',
   'https://www.thevehicledb.com/docs_api_guide.php', FALSE),
  ('wikimedia-commons', 'Wikimedia Commons', 'imagenes',
   'https://commons.wikimedia.org/w/api.php',
   'https://commons.wikimedia.org/wiki/Commons:API', FALSE)
ON DUPLICATE KEY UPDATE id = id;

-- Comprobación opcional:
-- SELECT * FROM categorias ORDER BY id;
-- SELECT * FROM eventos ORDER BY id;
-- SELECT codigo, habilitada, terminos_revisados_en FROM fuentes_datos ORDER BY codigo;
