const API_SUFRAGIO = '/api';
let trabajadorValidado = false;
let datosVotacion = null;
let candidatoPropioId = null;

document.addEventListener('DOMContentLoaded', () => {
    cargarProcesosDisponibles();
    document.getElementById('formValidarDNI')?.addEventListener('submit', validarTrabajador);
    document.getElementById('btnConfirmarVoto')?.addEventListener('click', confirmarVoto);
});

async function cargarProcesosDisponibles() {
    const selector = document.getElementById('proceso_id');
    if (!selector) return;
    try {
        const r = await fetch(`${API_SUFRAGIO}/procesos`);
        if (!r.ok) throw new Error('No se pudieron consultar los procesos.');
        const procesos = await r.json();
        selector.innerHTML = '<option value="">Seleccione un proceso</option>';
        procesos.filter(p => Number(p.estado) === 1).forEach(p => {
            const option = document.createElement('option');
            option.value = p.id;
            option.textContent = `${p.nombre} (${String(p.fecha).slice(0, 10)})`;
            selector.appendChild(option);
        });
    } catch (e) { mostrarMensaje('mensajeValidacion', e.message); }
}

async function validarTrabajador(evento) {
    evento.preventDefault();
    trabajadorValidado = false;
    datosVotacion = null;
    candidatoPropioId = null;
    const boton = document.getElementById('btnConfirmarVoto');
    boton.disabled = true;
    boton.style.display = 'none';
    document.getElementById('listaCandidatosVoto').innerHTML = '<p>Validando DNI...</p>';
    mostrarMensaje('mensajeVoto', '');

    const dni = document.getElementById('dni_votante').value.trim();
    const procesoId = document.getElementById('proceso_id').value;
    if (!/^\d{8}$/.test(dni)) return mostrarMensaje('mensajeValidacion', 'Ingrese un DNI válido de 8 números.');
    if (!procesoId) return mostrarMensaje('mensajeValidacion', 'Seleccione un proceso electoral.');

    try {
        const r = await fetch(`${API_SUFRAGIO}/sufragios/validar`, {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ dni, proceso_id: procesoId })
        });
        const result = await r.json();
        if (!r.ok) throw new Error(result.mensaje || 'No se pudo validar el DNI.');
        trabajadorValidado = true;
        datosVotacion = { dni, proceso_id: procesoId };
        candidatoPropioId = result.candidato_id ?? null;
        mostrarMensaje('mensajeValidacion', `Bienvenido/a ${result.trabajador.nombres} ${result.trabajador.apellidos}.`);
        mostrarMensaje('mensajeVoto', candidatoPropioId !== null
            ? 'Su candidatura está identificada. Puede votar por los demás candidatos.'
            : 'Seleccione un candidato para emitir su voto.');
        await cargarCandidatosVotacion(procesoId);
    } catch (e) {
        trabajadorValidado = false;
        document.getElementById('listaCandidatosVoto').innerHTML = '';
        mostrarMensaje('mensajeValidacion', e.message);
    }
}

async function cargarCandidatosVotacion(procesoId) {
    const contenedor = document.getElementById('listaCandidatosVoto');
    try {
        const r = await fetch(`${API_SUFRAGIO}/candidatos`);
        if (!r.ok) throw new Error('No se pudieron consultar los candidatos.');
        const todos = await r.json();
        const candidatos = todos.filter(c => Number(c.proceso_id) === Number(procesoId));
        if (!candidatos.length) {
            contenedor.textContent = 'Este proceso no tiene candidatos registrados.';
            trabajadorValidado = false;
            return;
        }
        contenedor.innerHTML = '<h3 class="subtitulo-candidatos">Candidatos participantes</h3>';
        const grid = document.createElement('div');
        grid.className = 'grid-candidatos';
        for (const c of candidatos) {
            const esPropio = candidatoPropioId !== null && Number(c.id) === Number(candidatoPropioId);
            const card = document.createElement('article');
            card.className = `tarjeta-candidato${esPropio ? ' candidato-propio' : ''}`;

            const img = document.createElement('img');
            img.className = 'foto-candidato';
            img.src = c.foto || '/images/candidato-default.svg';
            img.alt = `Fotografía de ${c.nombres} ${c.apellidos}`;
            img.onerror = () => { img.onerror = null; img.src = '/images/candidato-default.svg'; };

            const body = document.createElement('div');
            body.className = 'contenido-candidato';
            const name = document.createElement('h3');
            name.textContent = `${c.nombres} ${c.apellidos}`;
            const slogan = document.createElement('p');
            slogan.className = 'slogan-candidato';
            slogan.textContent = c.slogan || '';
            const propuestasTitle = document.createElement('strong');
            propuestasTitle.textContent = 'Propuestas';
            const ul = document.createElement('ul');
            ul.className = 'propuestas-candidato';
            body.append(name, slogan, propuestasTitle, ul);

            const pr = await fetch(`${API_SUFRAGIO}/propuestas/candidato/${c.id}`);
            if (pr.ok) {
                const propuestas = await pr.json();
                propuestas.forEach(p => {
                    const li = document.createElement('li');
                    li.textContent = p.descripcion;
                    ul.appendChild(li);
                });
            }
            if (!ul.children.length) {
                const li = document.createElement('li');
                li.textContent = 'Sin propuestas registradas.';
                ul.appendChild(li);
            }

            if (esPropio) {
                const badge = document.createElement('span');
                badge.className = 'etiqueta-propio';
                badge.textContent = 'Tu candidatura';
                body.appendChild(badge);
                const disabled = document.createElement('p');
                disabled.className = 'aviso-propio';
                disabled.textContent = 'No puedes votar por tu propia candidatura.';
                body.appendChild(disabled);
                card.append(img, body);
            } else {
                const label = document.createElement('label');
                label.className = 'seleccion-candidato';
                const radio = document.createElement('input');
                radio.type = 'radio';
                radio.name = 'candidato_id';
                radio.value = c.id;
                radio.addEventListener('change', () => {
                    const btn = document.getElementById('btnConfirmarVoto');
                    btn.disabled = false;
                    btn.style.display = 'inline-block';
                });
                label.append(radio, document.createTextNode(' Seleccionar candidato'));
                body.appendChild(label);
                card.append(img, body);
            }
            grid.appendChild(card);
        }
        contenedor.appendChild(grid);
    } catch (e) {
        contenedor.textContent = e.message;
        trabajadorValidado = false;
    }
}

async function confirmarVoto() {
    if (!trabajadorValidado || !datosVotacion) return alert('Primero debe validar su DNI.');
    const seleccionado = document.querySelector('input[name="candidato_id"]:checked');
    if (!seleccionado) return alert('Seleccione un candidato antes de confirmar.');
    if (candidatoPropioId !== null && Number(seleccionado.value) === Number(candidatoPropioId)) {
        return alert('No puede votar por su propia candidatura.');
    }
    if (!confirm('¿Está seguro de que desea confirmar su voto? Esta acción no se puede deshacer.')) return;
    const boton = document.getElementById('btnConfirmarVoto');
    boton.disabled = true;
    try {
        const r = await fetch(`${API_SUFRAGIO}/sufragios/votar`, {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ dni: datosVotacion.dni, proceso_id: datosVotacion.proceso_id, candidato_id: seleccionado.value })
        });
        const result = await r.json();
        if (!r.ok) throw new Error(result.mensaje || 'No se pudo registrar el voto.');
        mostrarMensaje('mensajeVoto', result.mensaje);
        trabajadorValidado = false;
        datosVotacion = null;
        candidatoPropioId = null;
        document.getElementById('formValidarDNI').reset();
        document.getElementById('listaCandidatosVoto').innerHTML = '<p>Voto registrado. Gracias por participar.</p>';
        mostrarMensaje('mensajeValidacion', '');
        boton.style.display = 'none';
    } catch (e) {
        mostrarMensaje('mensajeVoto', e.message);
        boton.disabled = false;
    }
}

function mostrarMensaje(id, mensaje) {
    const el = document.getElementById(id);
    if (el) el.textContent = mensaje;
}
