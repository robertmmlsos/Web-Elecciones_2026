-- Asigna las fotos de muestra a las nueve candidaturas de ejemplo reconocidas.
-- No modifica candidaturas de otros trabajadores ni procesos.
USE SOLPERU;

UPDATE candidatos c
JOIN trabajadores t ON t.id = c.trabajador_id
JOIN procesos p ON p.id = c.proceso_id
SET c.foto = CASE t.dni
    WHEN '70000001' THEN '/images/candidatos/jose-luis-garcia-perez.png'
    WHEN '70000002' THEN '/images/candidatos/maria-elena-lopez-torres.png'
    WHEN '70000003' THEN '/images/candidatos/carlos-alberto-mendoza-rojas.png'
    WHEN '70000004' THEN '/images/candidatos/ana-maria-quispe-flores.png'
    WHEN '70000005' THEN '/images/candidatos/pedro-pablo-castro-diaz.png'
    WHEN '70000006' THEN '/images/candidatos/lucia-fernanda-ramirez-soto.png'
    WHEN '70000007' THEN '/images/candidatos/juan-carlos-vargas-perez.png'
    WHEN '70000008' THEN '/images/candidatos/rosa-elena-flores-rojas.png'
    WHEN '70000009' THEN '/images/candidatos/miguel-angel-torres-mendoza.png'
END
WHERE t.dni IN (
    '70000001', '70000002', '70000003', '70000004', '70000005',
    '70000006', '70000007', '70000008', '70000009'
)
AND c.nombres = t.nombres
AND c.apellidos = t.apellidos
AND p.nombre = CASE
    WHEN t.dni IN ('70000001', '70000002', '70000003') THEN 'Deportes'
    WHEN t.dni IN ('70000004', '70000005', '70000006') THEN 'Seguridad'
    WHEN t.dni IN ('70000007', '70000008', '70000009') THEN 'Capacitaciones'
END;
