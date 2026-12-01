-- MIGRACIÓN SEGURA PARA INSTALACIONES EXISTENTES DE SOLPERU
-- No elimina ni recrea la base de datos y no modifica trabajadores, votos ni candidaturas.
USE SOLPERU;

-- Agrega la ruta de la fotografía solo si la columna todavía no existe.
SET @existe_foto = (
    SELECT COUNT(*)
    FROM INFORMATION_SCHEMA.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'candidatos'
      AND COLUMN_NAME = 'foto'
);
SET @sql_foto = IF(
    @existe_foto = 0,
    'ALTER TABLE candidatos ADD COLUMN foto VARCHAR(255) NULL',
    'SELECT ''La columna foto ya existe'' AS aviso'
);
PREPARE stmt_foto FROM @sql_foto;
EXECUTE stmt_foto;
DEALLOCATE PREPARE stmt_foto;

-- DIAGNÓSTICO: permite detectar candidatos cuyo nombre guardado no coincide
-- con el trabajador vinculado. No corrige asociaciones automáticamente.
SELECT
    c.id AS candidato_id,
    c.proceso_id,
    c.trabajador_id,
    c.nombres AS nombres_candidato_guardados,
    c.apellidos AS apellidos_candidato_guardados,
    t.dni,
    t.nombres AS nombres_trabajador,
    t.apellidos AS apellidos_trabajador,
    CASE
      WHEN LOWER(TRIM(c.nombres)) = LOWER(TRIM(t.nombres))
       AND LOWER(TRIM(c.apellidos)) = LOWER(TRIM(t.apellidos))
      THEN 'COINCIDE'
      ELSE 'REVISAR ASOCIACIÓN'
    END AS estado_identidad
FROM candidatos c
JOIN trabajadores t ON t.id = c.trabajador_id
ORDER BY c.proceso_id, c.id;

-- Para corregir una candidatura, utilizar la página Procesos:
-- elegir el candidato existente y seleccionar el trabajador real.
-- El sistema sincroniza nombre y apellidos desde trabajadores.
