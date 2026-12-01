const API = '/api';

document.addEventListener('DOMContentLoaded', cargarResultadosInicio);

async function cargarResultadosInicio() {
  const contenedor = document.getElementById('resultadosInicio');
  if (!contenedor) return;

  try {
    const respuesta = await fetch(`${API}/procesos`);
    if (!respuesta.ok) throw new Error('No se pudieron cargar los procesos.');
    const procesos = await respuesta.json();

    if (!procesos.length) {
      contenedor.textContent = 'No hay procesos electorales registrados.';
      return;
    }

    contenedor.innerHTML = '';
    for (const proceso of procesos) {
      const seccion = document.createElement('section');
      seccion.className = 'resultado-proceso';
      const titulo = document.createElement('h3');
      titulo.textContent = `${proceso.nombre} - ${proceso.periodo}`;
      const estado = document.createElement('p');
      estado.className = 'estado-proceso';
      estado.textContent = `Estado: ${Number(proceso.estado) === 1 ? 'Habilitado' : 'Inhabilitado'}`;
      const tablaContenedor = document.createElement('div');
      tablaContenedor.className = 'tabla-scroll';
      tablaContenedor.textContent = 'Cargando resultados...';
      seccion.append(titulo, estado, tablaContenedor);
      contenedor.appendChild(seccion);

      try {
        const r = await fetch(`${API}/resultados/${proceso.id}`);
        if (!r.ok) throw new Error('No se pudieron consultar los resultados.');
        const filas = await r.json();
        if (!filas.length) {
          tablaContenedor.textContent = 'Este proceso todavía no tiene candidatos.';
          continue;
        }
        const tabla = document.createElement('table');
        tabla.innerHTML = '<thead><tr><th>Candidato</th><th>Eslogan</th><th>Total de votos</th></tr></thead><tbody></tbody>';
        const tbody = tabla.querySelector('tbody');
        filas.forEach(item => {
          const tr = document.createElement('tr');
          [item.nombres + ' ' + item.apellidos, item.slogan, item.total_votos].forEach(valor => {
            const td = document.createElement('td');
            td.textContent = valor ?? '';
            tr.appendChild(td);
          });
          tbody.appendChild(tr);
        });
        tablaContenedor.innerHTML = '';
        tablaContenedor.appendChild(tabla);
      } catch (error) {
        tablaContenedor.textContent = error.message;
      }
    }
  } catch (error) {
    contenedor.textContent = error.message;
  }
}
