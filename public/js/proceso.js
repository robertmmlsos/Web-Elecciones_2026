var API_PROCESOS = '/api';
var candidatosDisponibles = [];

// La pagina de procesos muestra el resumen; el detalle vive en candidatos.html.
document.addEventListener('DOMContentLoaded', function () {
    cargarProcesos();

    var formulario = document.getElementById('formCandidato');
    if (formulario) formulario.addEventListener('submit', registrarCandidato);

    var selectorExistente = document.getElementById('candidato_existente_id');
    if (selectorExistente) selectorExistente.addEventListener('change', prepararEdicionCandidato);

    cargarSelectoresCandidato().then(function () {
        abrirCandidaturaSolicitada();
    });
});

function pedirDatos(url, opciones, mensajeError) {
    return fetch(url, opciones).then(function (respuesta) {
        return respuesta.json().then(function (datos) {
            if (!respuesta.ok) throw new Error(datos.mensaje || mensajeError);
            return datos;
        });
    });
}

function cargarProcesos() {
    var contenedor = document.getElementById('listaProcesos');
    if (!contenedor) return;

    Promise.all([
        pedirDatos(API_PROCESOS + '/procesos', null, 'Error al consultar procesos.'),
        pedirDatos(API_PROCESOS + '/candidatos', null, 'Error al consultar candidatos.')
    ]).then(function (datos) {
            var procesos = datos[0];
            var candidatos = datos[1];
            contenedor.innerHTML = '';
            if (procesos.length === 0) {
                contenedor.textContent = 'No hay procesos registrados.';
                return;
            }

            procesos.forEach(function (proceso) {
                var tarjeta = document.createElement('article');
                tarjeta.className = 'modulo';

                var titulo = document.createElement('h3');
                titulo.textContent = proceso.nombre;
                var objetivo = document.createElement('p');
                objetivo.textContent = proceso.objetivo;
                var periodo = document.createElement('p');
                periodo.textContent = 'Periodo: ' + proceso.periodo;
                var fecha = document.createElement('p');
                fecha.textContent = 'Fecha: ' + String(proceso.fecha).slice(0, 10);
                var horario = document.createElement('p');
                horario.textContent = 'Horario: ' + proceso.hora_inicio + ' a ' + proceso.hora_fin;
                var estado = document.createElement('p');
                estado.className = 'estado-proceso';
                estado.textContent = 'Estado: ' + (Number(proceso.estado) === 1 ? 'Habilitado' : 'Inhabilitado');
                var enlace = document.createElement('a');
                enlace.className = 'btn-principal';
                enlace.href = 'candidatos.html?proceso_id=' + encodeURIComponent(proceso.id);
                enlace.textContent = 'Ver candidatos y propuestas';

                var tituloCandidatos = document.createElement('h4');
                tituloCandidatos.className = 'titulo-candidatos-proceso';
                tituloCandidatos.textContent = 'Candidatos';
                var listaCandidatos = document.createElement('div');
                listaCandidatos.className = 'candidatos-proceso';

                candidatos.filter(function (candidato) {
                    return Number(candidato.proceso_id) === Number(proceso.id);
                }).forEach(function (candidato) {
                    var elemento = document.createElement('div');
                    elemento.className = 'candidato-proceso';
                    var imagen = document.createElement('img');
                    imagen.src = candidato.foto || '/images/candidato-default.svg';
                    imagen.alt = 'Fotografía de ' + candidato.nombres + ' ' + candidato.apellidos;
                    imagen.onerror = function () {
                        imagen.onerror = null;
                        imagen.src = '/images/candidato-default.svg';
                    };
                    var nombre = document.createElement('p');
                    nombre.textContent = candidato.nombres + ' ' + candidato.apellidos;
                    elemento.append(imagen, nombre);
                    listaCandidatos.appendChild(elemento);
                });
                if (listaCandidatos.childElementCount === 0) {
                    listaCandidatos.textContent = 'Aún no hay candidatos registrados.';
                }

                tarjeta.append(titulo, objetivo, periodo, fecha, horario, estado,
                    tituloCandidatos, listaCandidatos, enlace);
                contenedor.appendChild(tarjeta);
            });
        })
        .catch(function (error) {
            contenedor.textContent = error.message;
        });
}

function cargarSelectoresCandidato() {
    var procesoSelect = document.getElementById('candidato_proceso_id');
    var trabajadorSelect = document.getElementById('candidato_trabajador_id');
    var existenteSelect = document.getElementById('candidato_existente_id');
    if (!procesoSelect || !trabajadorSelect || !existenteSelect) return Promise.resolve();

    return Promise.all([
        pedirDatos(API_PROCESOS + '/procesos', null, 'No se pudieron cargar los procesos.'),
        pedirDatos(API_PROCESOS + '/trabajadores', null, 'No se pudieron cargar los trabajadores.'),
        pedirDatos(API_PROCESOS + '/candidatos', null, 'No se pudieron cargar los candidatos.')
    ]).then(function (listas) {
        var procesos = listas[0];
        var trabajadores = listas[1];
        candidatosDisponibles = listas[2];

        procesoSelect.innerHTML = '<option value="">Seleccione un proceso</option>';
        trabajadorSelect.innerHTML = '<option value="">Seleccione un trabajador</option>';
        existenteSelect.innerHTML = '<option value="">Nueva candidatura</option>';

        procesos.forEach(function (proceso) {
            var opcion = document.createElement('option');
            opcion.value = proceso.id;
            opcion.textContent = proceso.nombre;
            procesoSelect.appendChild(opcion);
        });

        trabajadores.forEach(function (trabajador) {
            var opcion = document.createElement('option');
            opcion.value = trabajador.id;
            opcion.textContent = trabajador.dni + ' - ' + trabajador.apellidos + ', ' + trabajador.nombres;
            trabajadorSelect.appendChild(opcion);
        });

        candidatosDisponibles.forEach(function (candidato) {
            var opcion = document.createElement('option');
            opcion.value = candidato.id;
            opcion.textContent = 'Candidato #' + candidato.id + ' - ' +
                candidato.nombres + ' ' + candidato.apellidos + ' (' + candidato.proceso + ')';
            existenteSelect.appendChild(opcion);
        });
    }).catch(function (error) {
        mostrarMensajeCandidato(error.message);
    });
}

// Permite volver desde la ficha de un candidato directamente a su edicion.
function abrirCandidaturaSolicitada() {
    var parametros = new URLSearchParams(window.location.search);
    var candidatoId = parametros.get('candidato_id');
    var procesoId = parametros.get('proceso_id');

    if (candidatoId) {
        var selector = document.getElementById('candidato_existente_id');
        selector.value = candidatoId;
        prepararEdicionCandidato();
        document.getElementById('formCandidato').scrollIntoView();
    } else if (procesoId) {
        document.getElementById('candidato_proceso_id').value = procesoId;
        document.getElementById('formCandidato').scrollIntoView();
    }
}

// El trabajador se bloquea al editar para conservar el DNI de la candidatura.
function prepararEdicionCandidato() {
    var selector = document.getElementById('candidato_existente_id');
    var formulario = document.getElementById('formCandidato');
    var boton = formulario.querySelector('button[type="submit"]');
    var procesoSelect = document.getElementById('candidato_proceso_id');
    var trabajadorSelect = document.getElementById('candidato_trabajador_id');
    var trabajadorFijo = document.getElementById('candidato_trabajador_id_fijo');
    var candidatoId = Number(selector.value);

    limpiarPropuestas();
    procesoSelect.disabled = false;
    trabajadorSelect.disabled = false;
    trabajadorFijo.disabled = true;
    boton.textContent = 'Guardar candidato';

    if (!candidatoId) {
        formulario.reset();
        selector.value = '';
        trabajadorSelect.disabled = false;
        trabajadorFijo.disabled = true;
        return;
    }

    var candidato = candidatosDisponibles.find(function (item) {
        return Number(item.id) === candidatoId;
    });
    if (!candidato) {
        mostrarMensajeCandidato('No se encontró la candidatura seleccionada.');
        return;
    }

    procesoSelect.value = candidato.proceso_id;
    procesoSelect.disabled = true;
    trabajadorSelect.value = candidato.trabajador_id;
    trabajadorSelect.disabled = true;
    trabajadorFijo.value = candidato.trabajador_id;
    trabajadorFijo.disabled = false;
    document.getElementById('candidato_slogan').value = candidato.slogan || '';
    boton.textContent = 'Actualizar candidato';

    pedirDatos(API_PROCESOS + '/propuestas/candidato/' + candidatoId, null, 'No se pudieron cargar las propuestas.')
        .then(function (propuestas) {
            propuestas.forEach(function (propuesta, indice) {
                var campo = document.getElementsByName('propuestas')[indice];
                if (campo) campo.value = propuesta.descripcion;
            });
        })
        .catch(function (error) {
            mostrarMensajeCandidato(error.message);
        });
}

function limpiarPropuestas() {
    var campos = document.getElementsByName('propuestas');
    for (var i = 0; i < campos.length; i++) campos[i].value = '';
}

function registrarCandidato(evento) {
    evento.preventDefault();
    var formulario = evento.currentTarget;
    var datos = new FormData(formulario);
    var candidatoId = datos.get('candidato_existente_id');
    var procesoId = document.getElementById('candidato_proceso_id').value;
    var boton = formulario.querySelector('button[type="submit"]');
    var url = candidatoId
        ? API_PROCESOS + '/candidatos/' + candidatoId
        : API_PROCESOS + '/candidatos';
    var metodo = candidatoId ? 'PUT' : 'POST';

    boton.disabled = true;
    pedirDatos(url, { method: metodo, body: datos }, 'No se pudo guardar el candidato.')
        .then(function (resultado) {
            formulario.reset();
            document.getElementById('candidato_proceso_id').disabled = false;
            document.getElementById('candidato_trabajador_id').disabled = false;
            document.getElementById('candidato_trabajador_id_fijo').disabled = true;
            boton.textContent = 'Guardar candidato';
            return cargarSelectoresCandidato().then(function () {
                mostrarEnlaceCandidatos(resultado.mensaje, procesoId);
            });
        })
        .catch(function (error) {
            mostrarMensajeCandidato(error.message);
        })
        .then(function () {
            boton.disabled = false;
        });
}

function mostrarEnlaceCandidatos(mensaje, procesoId) {
    var elemento = document.getElementById('mensajeCandidato');
    if (!elemento) return;
    elemento.textContent = mensaje + ' ';

    var enlace = document.createElement('a');
    enlace.href = 'candidatos.html?proceso_id=' + encodeURIComponent(procesoId);
    enlace.textContent = 'Ver candidatos y propuestas';
    elemento.appendChild(enlace);
}

function mostrarMensajeCandidato(mensaje) {
    var elemento = document.getElementById('mensajeCandidato');
    if (elemento) elemento.textContent = mensaje;
}
