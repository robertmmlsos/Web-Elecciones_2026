-- Agrega los 9 trabajadores de ejemplo que completan los 29 requeridos.
-- Los DNI son ficticios para pruebas. INSERT IGNORE permite ejecutar esta
-- migracion mas de una vez sin duplicar registros existentes.
USE SOLPERU;

INSERT IGNORE INTO trabajadores
(dni, apellidos, nombres, genero, fecha_nacimiento, tipo_contrato)
VALUES
('70000021','Navarro Vega','Elena Marisol','FEMENINO','1990-04-08','DIRECTO'),
('70000022','Herrera Salas','Martin Eduardo','MASCULINO','1989-07-19','TERCERO'),
('70000023','Paredes Luna','Rocio Beatriz','FEMENINO','1996-02-14','DIRECTO'),
('70000024','Reyes Campos','Jorge Andres','MASCULINO','1992-10-03','DIRECTO'),
('70000025','Silva Romero','Natalia Isabel','FEMENINO','1988-12-11','TERCERO'),
('70000026','Cruz Aguilar','Victor Hugo','MASCULINO','1995-05-26','DIRECTO'),
('70000027','Ramos Leon','Paola Andrea','FEMENINO','1991-08-17','TERCERO'),
('70000028','Vega Rios','Alonso Miguel','MASCULINO','1993-03-29','DIRECTO'),
('70000029','Campos Fuentes','Teresa Milagros','FEMENINO','1987-11-06','TERCERO');

-- Verificacion esperada: 29 trabajadores, 9 candidatos y 3 candidatos por proceso.
SELECT COUNT(*) AS total_trabajadores FROM trabajadores;
SELECT COUNT(*) AS total_candidatos FROM candidatos;
SELECT p.nombre, COUNT(c.id) AS candidatos
FROM procesos p
LEFT JOIN candidatos c ON c.proceso_id = p.id
GROUP BY p.id, p.nombre
ORDER BY p.id;
