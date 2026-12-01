
-- ==========================================
-- SISTEMA DE ELECCIONES SOLPERU
-- SCRIPT DE INSTALACIÓN INICIAL (NO EJECUTAR SOBRE UNA BD CON TABLAS EXISTENTES)
-- Para actualizar una instalación existente, usar migracion_candidatos_fotos.sql
-- ==========================================

-- No eliminar la base de datos existente. Este archivo es para instalaciones nuevas.
CREATE DATABASE IF NOT EXISTS SOLPERU
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

USE SOLPERU;

-- ==========================================
-- 1. TRABAJADORES
-- ==========================================

CREATE TABLE trabajadores (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    dni CHAR(8) NOT NULL UNIQUE,
    apellidos VARCHAR(100) NOT NULL,
    nombres VARCHAR(100) NOT NULL,
    genero ENUM('MASCULINO','FEMENINO') NOT NULL,
    fecha_nacimiento DATE NOT NULL,
    tipo_contrato ENUM('DIRECTO','TERCERO') NOT NULL
) ENGINE=InnoDB;

INSERT INTO trabajadores
(dni, apellidos, nombres, genero, fecha_nacimiento, tipo_contrato)
VALUES
('70000001','Garcia Perez','Jose Luis','MASCULINO','1990-05-12','DIRECTO'),
('70000002','Lopez Torres','Maria Elena','FEMENINO','1992-08-20','DIRECTO'),
('70000003','Mendoza Rojas','Carlos Alberto','MASCULINO','1988-03-15','TERCERO'),
('70000004','Quispe Flores','Ana Maria','FEMENINO','1995-11-10','DIRECTO'),
('70000005','Castro Diaz','Pedro Pablo','MASCULINO','1987-06-25','TERCERO'),
('70000006','Ramirez Soto','Lucia Fernanda','FEMENINO','1993-02-18','DIRECTO'),
('70000007','Vargas Perez','Juan Carlos','MASCULINO','1991-09-05','DIRECTO'),
('70000008','Flores Rojas','Rosa Elena','FEMENINO','1994-04-22','TERCERO'),
('70000009','Torres Mendoza','Miguel Angel','MASCULINO','1989-12-30','DIRECTO'),
('70000010','Sanchez Lopez','Carmen Rosa','FEMENINO','1996-07-14','DIRECTO'),
('70000011','Perez Castro','Luis Alberto','MASCULINO','1990-10-08','TERCERO'),
('70000012','Rojas Garcia','Patricia Elena','FEMENINO','1992-01-19','DIRECTO'),
('70000013','Diaz Quispe','Roberto Carlos','MASCULINO','1986-05-27','DIRECTO'),
('70000014','Soto Flores','Andrea Lucia','FEMENINO','1997-03-11','TERCERO'),
('70000015','Gomez Ramirez','Oscar Manuel','MASCULINO','1988-08-16','DIRECTO'),
('70000016','Mamani Torres','Diana Isabel','FEMENINO','1995-12-02','DIRECTO'),
('70000017','Chavez Mendoza','Fernando Jose','MASCULINO','1991-06-09','TERCERO'),
('70000018','Huaman Rojas','Silvia Maria','FEMENINO','1993-09-21','DIRECTO'),
('70000019','Ortega Perez','David Alonso','MASCULINO','1987-02-13','DIRECTO'),
('70000020','Medina Castro','Claudia Elena','FEMENINO','1994-11-17','TERCERO'),
('70000021','Navarro Vega','Elena Marisol','FEMENINO','1990-04-08','DIRECTO'),
('70000022','Herrera Salas','Martin Eduardo','MASCULINO','1989-07-19','TERCERO'),
('70000023','Paredes Luna','Rocio Beatriz','FEMENINO','1996-02-14','DIRECTO'),
('70000024','Reyes Campos','Jorge Andres','MASCULINO','1992-10-03','DIRECTO'),
('70000025','Silva Romero','Natalia Isabel','FEMENINO','1988-12-11','TERCERO'),
('70000026','Cruz Aguilar','Victor Hugo','MASCULINO','1995-05-26','DIRECTO'),
('70000027','Ramos Leon','Paola Andrea','FEMENINO','1991-08-17','TERCERO'),
('70000028','Vega Rios','Alonso Miguel','MASCULINO','1993-03-29','DIRECTO'),
('70000029','Campos Fuentes','Teresa Milagros','FEMENINO','1987-11-06','TERCERO');


-- ==========================================
-- 2. PROCESOS
-- ==========================================

CREATE TABLE procesos (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    objetivo VARCHAR(255) NOT NULL,
    periodo VARCHAR(30) NOT NULL,
    fecha DATE NOT NULL,
    hora_inicio TIME NOT NULL,
    hora_fin TIME NOT NULL,
    estado TINYINT NOT NULL DEFAULT 1,
    create_at DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

INSERT INTO procesos
(nombre, objetivo, periodo, fecha, hora_inicio, hora_fin, estado)
VALUES
('Deportes','Elegir representante del comite de deportes','2027-I','2026-12-01','08:00:00','17:00:00',1),
('Seguridad','Elegir representante del comite de seguridad','2027-I','2026-12-02','08:00:00','17:00:00',1),
('Capacitaciones','Elegir representante del comite de capacitaciones','2027-I','2026-12-03','08:00:00','17:00:00',0);


-- ==========================================
-- 3. CANDIDATOS
-- Cada candidato se relaciona con un trabajador.
-- ASIGNACIONES DE EJEMPLO: trabajadores 1 al 9.
-- ==========================================

CREATE TABLE candidatos (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    proceso_id INT UNSIGNED NOT NULL,
    trabajador_id INT UNSIGNED NOT NULL,
    nombres VARCHAR(100) NOT NULL,
    apellidos VARCHAR(100) NOT NULL,
    slogan VARCHAR(150) NOT NULL,
    foto VARCHAR(255) NULL,

    FOREIGN KEY (proceso_id)
        REFERENCES procesos(id),

    FOREIGN KEY (trabajador_id)
        REFERENCES trabajadores(id),

    UNIQUE (proceso_id,id),
    UNIQUE (proceso_id,trabajador_id)
) ENGINE=InnoDB;

INSERT INTO candidatos
(proceso_id,trabajador_id,nombres,apellidos,slogan,foto)
VALUES
(1,1,'Jose Luis','Garcia Perez','El deporte es salud','/images/candidatos/jose-luis-garcia-perez.png'),
(1,2,'Maria Elena','Lopez Torres','Mente sana en cuerpo sano','/images/candidatos/maria-elena-lopez-torres.png'),
(1,3,'Carlos Alberto','Mendoza Rojas','El deporte nos hace bien','/images/candidatos/carlos-alberto-mendoza-rojas.png'),
(2,4,'Ana Maria','Quispe Flores','Seguridad para todos','/images/candidatos/ana-maria-quispe-flores.png'),
(2,5,'Pedro Pablo','Castro Diaz','Unidos por nuestra seguridad','/images/candidatos/pedro-pablo-castro-diaz.png'),
(2,6,'Lucia Fernanda','Ramirez Soto','Prevenir es proteger','/images/candidatos/lucia-fernanda-ramirez-soto.png'),
(3,7,'Juan Carlos','Vargas Perez','Aprender para crecer','/images/candidatos/juan-carlos-vargas-perez.png'),
(3,8,'Rosa Elena','Flores Rojas','El conocimiento nos une','/images/candidatos/rosa-elena-flores-rojas.png'),
(3,9,'Miguel Angel','Torres Mendoza','Capacitados somos mejores','/images/candidatos/miguel-angel-torres-mendoza.png');


-- ==========================================
-- 4. PROPUESTAS
-- ==========================================

CREATE TABLE propuestas (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    candidato_id INT UNSIGNED NOT NULL,
    descripcion VARCHAR(255) NOT NULL,

    FOREIGN KEY (candidato_id)
        REFERENCES candidatos(id)
) ENGINE=InnoDB;

INSERT INTO propuestas (candidato_id,descripcion) VALUES
(1,'Organizar campeonatos deportivos internos'),
(1,'Promover actividades fisicas semanales'),
(1,'Implementar torneos entre areas'),
(2,'Realizar jornadas deportivas mensuales'),
(2,'Crear equipos deportivos por departamento'),
(2,'Promover habitos saludables'),
(3,'Organizar actividades recreativas'),
(3,'Mejorar los espacios deportivos'),
(3,'Realizar competencias internas'),
(4,'Realizar capacitaciones de seguridad'),
(4,'Implementar simulacros de emergencia'),
(4,'Mejorar la señalizacion de seguridad'),
(5,'Promover el uso de equipos de proteccion'),
(5,'Realizar inspecciones preventivas'),
(5,'Crear campañas de prevencion'),
(6,'Capacitar al personal en primeros auxilios'),
(6,'Identificar zonas de riesgo'),
(6,'Mejorar los protocolos de seguridad'),
(7,'Implementar cursos tecnicos'),
(7,'Promover capacitaciones mensuales'),
(7,'Realizar talleres practicos'),
(8,'Crear programas de aprendizaje'),
(8,'Promover cursos virtuales'),
(8,'Evaluar las necesidades de capacitacion'),
(9,'Organizar charlas profesionales'),
(9,'Implementar capacitaciones por areas'),
(9,'Promover el desarrollo profesional');


-- ==========================================
-- 5. VOTOS
-- ==========================================

CREATE TABLE votos (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    proceso_id INT UNSIGNED NOT NULL,
    trabajador_id INT UNSIGNED NOT NULL,
    candidato_id INT UNSIGNED NOT NULL,
    fecha_voto DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

    UNIQUE (proceso_id,trabajador_id),

    FOREIGN KEY (proceso_id)
        REFERENCES procesos(id),

    FOREIGN KEY (trabajador_id)
        REFERENCES trabajadores(id),

    FOREIGN KEY (proceso_id,candidato_id)
        REFERENCES candidatos(proceso_id,id)
) ENGINE=InnoDB;


-- ==========================================
-- 6. COMPROBACIONES
-- ==========================================

SELECT * FROM trabajadores;

SELECT
    c.id AS candidato_id,
    c.nombres,
    c.apellidos,
    t.dni,
    t.id AS trabajador_id
FROM candidatos c
INNER JOIN trabajadores t
    ON c.trabajador_id = t.id;

SELECT * FROM procesos;
SELECT * FROM propuestas;
SELECT * FROM votos;
