var API_TRABAJADORES = '/api/trabajadores';

// Cargar la tabla en cada visita y despues de guardar un trabajador.
document.addEventListener('DOMContentLoaded', function () {
    cargarTrabajadores();

    var formulario = document.getElementById('formTrabajador');
    if (formulario) formulario.addEventListener('submit', registrarTrabajador);

    var botonActualizar = document.getElementById('btnActualizarTrabajadores');
    if (botonActualizar) botonActualizar.addEventListener('click', cargarTrabajadores);
});

function cargarTrabajadores() {
    var contenedor = document.getElementById('tablaTrabajadores');
    var resumen = document.getElementById('resumenTrabajadores');
    if (!contenedor) return;

    contenedor.textContent = 'Cargando trabajadores...';
    fetch(API_TRABAJADORES)
        .then(function (respuesta) {
            return respuesta.json().then(function (datos) {
                if (!respuesta.ok) {
                    throw new Error(datos.mensaje || 'Error al consultar trabajadores.');
                }
                return datos;
            });
        })
        .then(function (trabajadores) {
            if (resumen) resumen.textContent = trabajadores.length + ' trabajadores registrados.';
            contenedor.innerHTML = '';

            if (trabajadores.length === 0) {
                contenedor.textContent = 'No hay trabajadores registrados.';
                return;
            }

            var tabla = document.createElement('table');
            tabla.innerHTML = '<thead><tr><th>DNI</th><th>Apellidos</th><th>Nombres</th><th>Género</th><th>Fecha de nacimiento</th><th>Contrato</th></tr></thead><tbody></tbody>';
            var cuerpo = tabla.querySelector('tbody');

            trabajadores.forEach(function (trabajador) {
                var fila = document.createElement('tr');
                var valores = [
                    trabajador.dni,
                    trabajador.apellidos,
                    trabajador.nombres,
                    trabajador.genero,
                    String(trabajador.fecha_nacimiento).slice(0, 10),
                    trabajador.tipo_contrato
                ];

                valores.forEach(function (valor) {
                    var celda = document.createElement('td');
                    celda.textContent = valor === null || valor === undefined ? '' : valor;
                    fila.appendChild(celda);
                });
                cuerpo.appendChild(fila);
            });

            contenedor.appendChild(tabla);
        })
        .catch(function (error) {
            contenedor.textContent = error.message;
            if (resumen) resumen.textContent = 'No se pudo conectar con la lista de trabajadores.';
        });
}

function registrarTrabajador(evento) {
    evento.preventDefault();
    var formulario = evento.currentTarget;
    var boton = formulario.querySelector('button[type="submit"]');
    var trabajador = {
        dni: formulario.elements.dni.value.trim(),
        nombres: formulario.elements.nombres.value.trim(),
        apellidos: formulario.elements.apellidos.value.trim(),
        genero: formulario.elements.genero.value,
        fecha_nacimiento: formulario.elements.fecha_nacimiento.value,
        tipo_contrato: formulario.elements.tipo_contrato.value
    };

    if (!/^\d{8}$/.test(trabajador.dni)) {
        window.alert('El DNI debe tener exactamente 8 números.');
        return;
    }

    boton.disabled = true;
    fetch(API_TRABAJADORES, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(trabajador)
    })
        .then(function (respuesta) {
            return respuesta.json().then(function (resultado) {
                if (!respuesta.ok) {
                    throw new Error(resultado.mensaje || 'No se pudo registrar el trabajador.');
                }
                return resultado;
            });
        })
        .then(function (resultado) {
            window.alert(resultado.mensaje);
            formulario.reset();
            return cargarTrabajadores();
        })
        .catch(function (error) {
            window.alert(error.message);
        })
        .then(function () {
            boton.disabled = false;
        });
}
