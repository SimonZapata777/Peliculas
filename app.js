// ELEMENTOS DEL DOM 
const contenedor = document.getElementById('contenedorPeliculas');
const carrusel = document.getElementById('carruselRecientes');
const modalForm = document.getElementById('modalFormulario');
const modalDets = document.getElementById('modalDetalles');
const form = document.getElementById('formPelicula');
const txtContador = document.getElementById('contador');

// Elementos de Filtro
const buscador = document.getElementById('buscador');
const filtroGenero = document.getElementById('filtroGenero');

// BASE DE DATOS LOCAL 
let usuarios = JSON.parse(localStorage.getItem('usuarios')) || [];
let peliculas = JSON.parse(localStorage.getItem('peliculas')) || [];

// --- GESTIÓN DE USUARIOS Y ACCESO ---

function mostrarRegistro() {
    document.getElementById('cajaLogin').style.display = 'none';
    document.getElementById('cajaRegistro').style.display = 'block';
    document.getElementById('tabRegistro').classList.add('active');
    document.getElementById('tabLogin').classList.remove('active');
}

function mostrarLogin() {
    document.getElementById('cajaRegistro').style.display = 'none';
    document.getElementById('cajaLogin').style.display = 'block';
    document.getElementById('tabLogin').classList.add('active');
    document.getElementById('tabRegistro').classList.remove('active');
}

// FUNCIÓN PARA REGISTRAR NUEVOS USUARIOS (ESTA ERA LA QUE FALTABA)
function registrar() {
    const nombre = document.getElementById('regNombre').value;
    const email = document.getElementById('regEmail').value;
    const user = document.getElementById('regUser').value;
    const pass = document.getElementById('regPass').value;

    if (nombre === "" || email === "" || user === "" || pass === "") {
        alert("Por favor, completa todos los campos para el registro.");
        return;
    }

    const existe = usuarios.find(u => u.username === user);
    if (existe) {
        alert("El nombre de usuario ya existe. Elige otro.");
        return;
    }

    const nuevoUsuario = { nombre, email, username: user, clave: pass };
    usuarios.push(nuevoUsuario);
    localStorage.setItem('usuarios', JSON.stringify(usuarios));

    alert("¡Registro exitoso! Ya puedes iniciar sesión.");
    mostrarLogin();
}

function login() {
    const user = document.getElementById('logUser').value;
    const pass = document.getElementById('logPass').value;
    const ok = usuarios.find(u => u.username === user && u.clave === pass);
    
    if(ok) {
        sessionStorage.setItem('activa', 'true');
        sessionStorage.setItem('nombre', ok.nombre || user);
        entrar();
    } else {
        alert("Usuario o clave incorrectos.");
    }
}

function entrar() {
    document.getElementById('seccionAcceso').style.display = 'none';
    document.getElementById('contenidoApp').style.display = 'block';
    document.getElementById('saludo').innerText = `Hola, ${sessionStorage.getItem('nombre')}`;
    renderizarTodo();
}

function cerrarSesion() {
    sessionStorage.clear();
    location.reload();
}

// --- GESTIÓN DE PELÍCULAS ---

function renderizarTodo(lista = peliculas) {
    contenedor.innerHTML = '';
    txtContador.innerText = `Películas: ${lista.length}`;
    
    lista.forEach((p) => {
        const idx = peliculas.indexOf(p);
        contenedor.innerHTML += `
            <div class="movie-card">
                <img src="${p.imagen}" alt="${p.titulo}">
                <div class="movie-overlay">
                    <button class="btn-detalles" onclick="verDetalles(${idx})">DETALLES</button>
                    <button class="btn-editar" onclick="prepararEdicion(${idx})">EDITAR</button>
                    <button class="btn-eliminar" onclick="borrar(${idx})">ELIMINAR</button>
                </div>
                <div class="movie-info">
                    <h3>${p.titulo}</h3>
                    <p>★ ${p.calificacion}/10</p>
                </div>
            </div>`;
    });

    carrusel.innerHTML = '';
    [...peliculas].reverse().slice(0, 6).forEach(p => {
        carrusel.innerHTML += `
            <div class="card-reciente">
                <img src="${p.imagen}">
                <h4>${p.titulo}</h4>
            </div>`;
    });
}

form.onsubmit = (e) => {
    e.preventDefault();
    const index = parseInt(document.getElementById('editIndex').value);
    
    const data = {
        titulo: document.getElementById('titulo').value,
        genero: document.getElementById('genero').value,
        anio: document.getElementById('anio').value,
        director: document.getElementById('director').value,
        escritor: document.getElementById('escritor').value,
        calificacion: document.getElementById('calificacion').value,
        imagen: document.getElementById('imagen').value,
        descripcion: document.getElementById('descripcion').value
    };

    if(index === -1) {
        peliculas.push(data);
    } else {
        peliculas[index] = data;
    }

    localStorage.setItem('peliculas', JSON.stringify(peliculas));
    cerrarYLimpiar();
    renderizarTodo();
};

function verDetalles(i) {
    const p = peliculas[i];
    document.getElementById('detTitulo').innerText = p.titulo;
    document.getElementById('detImg').src = p.imagen;
    document.getElementById('detAnio').innerText = p.anio || "N/A";
    document.getElementById('detDirector').innerText = p.director || "No asignado";
    document.getElementById('detEscritor').innerText = p.escritor || "No asignado";
    document.getElementById('detGenero').innerText = p.genero;
    document.getElementById('detRating').innerText = `★ ${p.calificacion}/10`;
    document.getElementById('detSinopsis').innerText = p.descripcion || "Sin descripción disponible.";
    modalDets.style.display = 'flex';
}

function cerrarDetalles() {
    modalDets.style.display = 'none';
}

function prepararEdicion(i) {
    const p = peliculas[i];
    document.getElementById('modalTitulo').innerText = "Editar Película";
    document.getElementById('editIndex').value = i;
    
    document.getElementById('titulo').value = p.titulo;
    document.getElementById('genero').value = p.genero;
    document.getElementById('anio').value = p.anio;
    document.getElementById('director').value = p.director || "";
    document.getElementById('escritor').value = p.escritor || "";
    document.getElementById('calificacion').value = p.calificacion;
    document.getElementById('imagen').value = p.imagen;
    document.getElementById('descripcion').value = p.descripcion;
    
    modalForm.style.display = 'flex';
}

function borrar(i) {
    if(confirm("¿Estás seguro de eliminar esta película?")) {
        peliculas.splice(i, 1);
        localStorage.setItem('peliculas', JSON.stringify(peliculas));
        renderizarTodo();
    }
}

function filtrarPeliculas() {
    const texto = buscador.value.toLowerCase();
    const generoVal = filtroGenero.value;

    const filtradas = peliculas.filter(p => {
        const coincideTexto = p.titulo.toLowerCase().includes(texto);
        const coincideGenero = (generoVal === "Todos" || p.genero === generoVal);
        return coincideTexto && coincideGenero;
    });

    renderizarTodo(filtradas);
}

buscador.addEventListener('input', filtrarPeliculas);
filtroGenero.addEventListener('change', filtrarPeliculas);

function cerrarYLimpiar() {
    modalForm.style.display = 'none';
    form.reset();
    document.getElementById('editIndex').value = "-1";
    document.getElementById('modalTitulo').innerText = "Registrar Película";
}

// EVENTOS DE BOTONES
document.getElementById('btnAbrirFormulario').onclick = () => { cerrarYLimpiar(); modalForm.style.display = 'flex'; };
document.getElementById('btnCerrarX').onclick = cerrarYLimpiar;
document.getElementById('btnCancelar').onclick = cerrarYLimpiar;

if(sessionStorage.getItem('activa')) {
    entrar();
}