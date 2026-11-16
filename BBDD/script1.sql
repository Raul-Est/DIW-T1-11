show databases;
use classic_motor;

select count(*) from categorias;
SELECT COUNT(*) FROM eventos;    

USE classic_motor;

SELECT
    id,
    marca,
    modelo,
    anio
FROM vehiculos
ORDER BY id;

INSERT INTO `classic_motor`.`vehiculos`
(
    `id`,
    `slug`,
    `marca`,
    `modelo`,
    `version`,
    `anio`,
    `categoria_id`,
    `potencia_cv`,
    `cilindrada_cc`,
    `combustible`,
    `transmision`,
    `traccion`,
    `historial`,
    `descripcion`,
    `destacado`,
    `publicado`,
    `creado_en`,
    `actualizado_en`
)
VALUES
(
    NULL,
    'jaguar-e-type-series-1-1967',
    'Jaguar',
    'E-Type',
    'Series 1 4.2',
    1967,
    (SELECT id FROM `classic_motor`.`categorias`
     WHERE codigo = 'clasicos'),
    269,
    4235,
    'Gasolina',
    'Manual de 4 velocidades',
    'Trasera',
    'El Jaguar E-Type fue presentado en el Salón del Automóvil de Ginebra en 1961. Diseñado bajo la dirección de Malcolm Sayer, se convirtió en uno de los deportivos británicos más emblemáticos del siglo XX. La versión Series 1 con motor de 4.2 litros apareció en 1964, incorporando mejoras mecánicas y de confort respecto al modelo original de 3.8 litros.',
    'Jaguar E-Type Series 1 de 1967 equipado con motor de seis cilindros en línea de 4.235 cc, potencia nominal de 265 bhp aproximadamente, equivalente a unos 269 CV métricos, transmisión manual de cuatro velocidades y tracción trasera. Un deportivo clásico británico caracterizado por su largo capó, diseño aerodinámico y altas prestaciones para su época.',
    1,
    1,
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
);

SELECT id, marca, modelo, version, anio, publicado
FROM classic_motor.vehiculos;



USE classic_motor;

SELECT id, codigo, nombre, habilitada
FROM fuentes_datos
WHERE codigo = 'nhtsa-vpic';

SELECT COUNT(*) AS total_importados
FROM vehiculos_importados;

SELECT COUNT(*) AS total_vehiculos
FROM vehiculos;


UPDATE classic_motor.fuentes_datos
SET terminos_revisados_en = CURRENT_TIMESTAMP,
    habilitada = TRUE
WHERE codigo = 'nhtsa-vpic';

SELECT
    id,
    marca,
    modelo,
    identificador_externo,
    estado_revision
FROM classic_motor.vehiculos_importados
ORDER BY id;

SELECT
    marca,
    COUNT(*) AS total
FROM classic_motor.vehiculos_importados
GROUP BY marca
ORDER BY marca;

SELECT
    COUNT(*) AS total_registros,
    COUNT(DISTINCT identificador_externo) AS modelos_unicos
FROM classic_motor.vehiculos_importados
WHERE fuente_id = 2;

SELECT 
    id,
    estado,
    registros_leidos,
    registros_insertados,
    iniciada_en
FROM
    classic_motor.importaciones_api
WHERE
    fuente_id = 2
ORDER BY id DESC
LIMIT 5;

SELECT
    marca,
    COUNT(*) AS total
FROM classic_motor.vehiculos_importados
GROUP BY marca
ORDER BY marca;

SELECT
    COUNT(*) AS total_modelos,
    COUNT(DISTINCT CONCAT(fuente_id, ':', identificador_externo))
        AS modelos_unicos
FROM classic_motor.vehiculos_importados;


SELECT
    id,
    marca,
    modelo,
    identificador_externo,
    anio,
    estado_revision
FROM classic_motor.vehiculos_importados
WHERE
    (marca = 'Jaguar' AND modelo IN ('XJ6', 'XJ12', 'XJS'))
    OR
    (marca = 'Porsche' AND modelo IN ('911', '924', '928', '944'))
    OR
    (marca = 'Ferrari' AND modelo IN ('308', '328', 'Testarossa'))
ORDER BY marca, modelo;