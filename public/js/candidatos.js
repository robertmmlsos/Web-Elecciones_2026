var API_CANDIDATOS = '/api';
var procesoActual = null;

document.addEventListener('DOMContentLoaded', function () {
    var parametros = new URLSearchParams(window.location.search);
    procesoActual = parametros.get('proceso_id');

    if (!procesoActual || !/^\d+$/.test(procesoActual)) {
        mostrarError('No se indicó un proceso electoral válido.');
        return;
    }

    document.getElementById('nuevaCandidatura').href =
        'procesos.html?proceso_id=' + encodeURIComponent(procesoActual);

    cargarProcesoYcandidatos();
});

function pedirDatos(url, opciones, mensajeError) {
    return fetch(url, opciones).then(function (respuesta) {
        return respuesta.json().then(function (datos) {
            if (!respuesta.ok) throw new Error(datos.mensaje || mensajeError);
            return datos;
        });
    });
}

function cargarProcesoYcandidatos() {
    var contenedor = document.getElementById('listaCandidatos');
    var estado = document.getElementById('estadoCandidatos');
    contenedor.innerHTML = '<p>Cargando candidatos y propuestas...</p>';

    return Promise.all([
        pedirDatos(API_CANDIDATOS + '/procesos/' + procesoActual, null, 'No se pudo consultar el proceso.'),
        pedirDatos(API_CANDIDATOS + '/candidatos', null, 'No se pudieron consultar los candidatos.')
    ]).then(function (datos) {
        var proceso = datos[0];
        var candidatos = datos[1].filter(function (candidato) {
            return Number(candidato.proceso_id) === Number(procesoActual);
        });

        document.getElementById('nombreProceso').textContent = proceso.nombre;
        document.getElementById('detalleProceso').textContent =
            proceso.objetivo + ' | Periodo: ' + proceso.periodo +
            ' | Fecha: ' + String(proceso.fecha).slice(0, 10);
        contenedor.innerHTML = '';
        estado.textContent = candidatos.length + ' de 5 candidaturas registradas.';

        if (candidatos.length === 0) {
            contenedor.className = 'grid-candidatos lista-vacia';
            contenedor.textContent = 'Todavía no hay candidatos para este proceso.';
            return;
        }

        contenedor.className = 'grid-candidatos';
        var tarjetas = candidatos.map(function (candidato) {
            return cargarTarjeta(candidato, contenedor);
        });
        return Promise.all(tarjetas);
    }).catch(function (error) {
        mostrarError(error.message);
    });
}

function cargarTarjeta(candidato, contenedor) {
    var tarjeta = document.createElement('article');
    tarjeta.className = 'tarjeta-candidato';

    var imagen = document.createElement('img');
    imagen.className = 'foto-candidato';
    imagen.src = candidato.foto || '/images/candidato-default.svg';
    imagen.alt = 'Fotografía de ' + candidato.nombres + ' ' + candidato.apellidos;
    imagen.onerror = function () {
        imagen.onerror = null;
        imagen.src = '/images/candidato-default.svg';
    };

    var contenido = document.createElement('div');
    contenido.className = 'contenido-candidato';
    var nombre = document.createElement('h3');
    nombre.textContent = candidato.nombres + ' ' + candidato.apellidos;
    var dni = document.createElement('p');
    dni.className = 'dato-candidato';
    dni.textContent = 'DNI vinculado: ' + candidato.dni;
    var identidad = document.createElement('p');
    identidad.className = Number(candidato.identidad_coincide) === 1
        ? 'estado-identidad verificada'
        : 'estado-identidad revisar';
    identidad.textContent = Number(candidato.identidad_coincide) === 1
        ? 'Identidad verificada'
        : 'Revisar identidad asociada';
    var slogan = document.createElement('blockquote');
    slogan.className = 'slogan-candidato';
    slogan.textContent = candidato.slogan || 'Sin eslogan registrado';
    var tituloPropuestas = document.createElement('h4');
    tituloPropuestas.textContent = 'Propuestas';
    var propuestas = document.createElement('ul');
    propuestas.className = 'propuestas-candidato';

    var acciones = document.createElement('div');
    acciones.className = 'acciones-candidato';
    var editar = document.createElement('a');
    editar.className = 'btn-secundario';
    editar.href = 'procesos.html?candidato_id=' + encodeURIComponent(candidato.id);
    editar.textContent = 'Editar';
    var eliminar = document.createElement('button');
    eliminar.type = 'button';
    eliminar.className = 'btn-eliminar-candidato';
    eliminar.textContent = 'Eliminar';
    eliminar.addEventListener('click', function () {
        eliminarCandidato(candidato, eliminar);
    });
    acciones.append(editar, eliminar);

    contenido.append(nombre, dni, identidad, slogan, tituloPropuestas, propuestas, acciones);
    tarjeta.append(imagen, contenido);
    contenedor.appendChild(tarjeta);

    return pedirDatos(
        API_CANDIDATOS + '/propuestas/candidato/' + candidato.id,
        null,
        'No se pudieron consultar las propuestas.'
    ).then(function (lista) {
        if (lista.length === 0) {
            var vacio = document.createElement('li');
            vacio.textContent = 'No hay propuestas registradas.';
            propuestas.appendChild(vacio);
        }
        lista.forEach(function (propuesta) {
            var elemento = document.createElement('li');
            elemento.textContent = propuesta.descripcion;
            propuestas.appendChild(elemento);
        });
    });
}

function eliminarCandidato(candidato, boton) {
    if (!window.confirm('¿Está seguro de eliminar esta candidatura?')) return;
    boton.disabled = true;

    pedirDatos(API_CANDIDATOS + '/candidatos/' + candidato.id, { method: 'DELETE' }, 'No se pudo eliminar el candidato.')
        .then(function (resultado) {
            document.getElementById('estadoCandidatos').textContent = resultado.mensaje;
            return cargarProcesoYcandidatos();
        })
        .catch(function (error) {
            document.getElementById('estadoCandidatos').textContent = error.message;
            boton.disabled = false;
        });
}

function mostrarError(mensaje) {
    var estado = document.getElementById('estadoCandidatos');
    var lista = document.getElementById('listaCandidatos');
    if (estado) estado.textContent = mensaje;
    if (lista) {
        lista.innerHTML = '';
        lista.textContent = mensaje;
    }
}
