class Cita {
    constructor(id, fechaCita, horaCita, nombre, apellidos, dni, telefono, fechaNacimiento, observaciones) {
        this.id = id; 
        this.fechaCita = fechaCita;
        this.horaCita = horaCita;
        this.nombre = nombre;
        this.apellidos = apellidos;
        this.dni = dni;
        this.telefono = telefono;
        this.fechaNacimiento = fechaNacimiento;
        this.observaciones = observaciones;
    }
}

// ----- Gestión de cookies -----

const NOMBRE_COOKIE_CITAS = "citasDavanteDent";

function setCookie(nombre, valor, dias) {
    const fecha = new Date();
    fecha.setTime(fecha.getTime() + (dias * 24 * 60 * 60 * 1000));
    const expiracion = "expires=" + fecha.toUTCString();
    document.cookie = `${nombre}=${encodeURIComponent(valor)};${expiracion};path=/`;
}

function getCookie(nombre) {
    const nombreEQ = nombre + "=";
    const partes = document.cookie.split(";");
    for (let parte of partes) {
        while (parte.charAt(0) === " ") {
            parte = parte.substring(1);
        }
        if (parte.indexOf(nombreEQ) === 0) {
            return decodeURIComponent(parte.substring(nombreEQ.length, parte.length));
        }
    }
    return null;
}

function guardarCitasEnCookie(citas) {
    const json = JSON.stringify(citas);
    setCookie(NOMBRE_COOKIE_CITAS, json, 30);
}

function cargarCitasDesdeCookie() {
    const valor = getCookie(NOMBRE_COOKIE_CITAS);
    if (!valor) return [];
    try {
        const data = JSON.parse(valor);
        if (!Array.isArray(data)) return [];
        return data;
    } catch (e) {
        console.error("Error al parsear cookie de citas:", e);
        return [];
    }
}

// ----- Estado en memoria -----

let citas = []; 

// ----- Utilidades de validación -----

function limpiarErrores() {
    const errores = document.querySelectorAll(".error-message");
    errores.forEach(e => e.textContent = "");
    const campos = document.querySelectorAll(".error");
    campos.forEach(campo => campo.classList.remove("error"));
}

function marcarError(idCampo, mensaje) {
    const campo = document.getElementById(idCampo);
    const spanError = document.getElementById("error-" + idCampo);
    if (campo) {
        campo.classList.add("error");
    }
    if (spanError) {
        spanError.textContent = mensaje;
    }
}

function esTelefonoValido(valor) {
    const soloNumeros = /^[0-9]+$/;
    return soloNumeros.test(valor) && valor.length >= 9;
}

function esTextoNoVacio(valor) {
    return valor && valor.trim().length > 0;
}

function esFechaValida(valor) {
    return Boolean(valor);
}

// ----- Validación principal -----

function validarFormulario() {
    limpiarErrores();
    let esValido = true;

    const fechaCita = document.getElementById("fechaCita").value;
    const horaCita = document.getElementById("horaCita").value;
    const nombre = document.getElementById("nombre").value;
    const apellidos = document.getElementById("apellidos").value;
    const dni = document.getElementById("dni").value;
    const telefono = document.getElementById("telefono").value;
    const fechaNacimiento = document.getElementById("fechaNacimiento").value;

    if (!esFechaValida(fechaCita)) {
        marcarError("fechaCita", "La fecha de la cita es obligatoria.");
        esValido = false;
    }

    if (!horaCita) {
        marcarError("horaCita", "La hora de la cita es obligatoria.");
        esValido = false;
    }

    if (!esTextoNoVacio(nombre)) {
        marcarError("nombre", "El nombre es obligatorio.");
        esValido = false;
    }

    if (!esTextoNoVacio(apellidos)) {
        marcarError("apellidos", "Los apellidos son obligatorios.");
        esValido = false;
    }

    if (!esTextoNoVacio(dni)) {
        marcarError("dni", "El DNI es obligatorio.");
        esValido = false;
    }

    if (!esTelefonoValido(telefono)) {
        marcarError("telefono", "El teléfono debe contener solo números y al menos 9 dígitos.");
        esValido = false;
    }

    if (!esFechaValida(fechaNacimiento)) {
        marcarError("fechaNacimiento", "La fecha de nacimiento es obligatoria.");
        esValido = false;
    }

    return esValido;
}

// ----- Renderizado de tabla -----

function mostrarFilaDatoVacio() {
    const cuerpo = document.getElementById("citasBody");
    cuerpo.innerHTML = "";
    const fila = document.createElement("tr");
    const celda = document.createElement("td");
    celda.colSpan = 9;
    celda.classList.add("text-muted");
    celda.textContent = "dato vacío";
    fila.appendChild(celda);
    cuerpo.appendChild(fila);
}

function renderizarTablaCitas() {
    const cuerpo = document.getElementById("citasBody");
    cuerpo.innerHTML = "";

    if (!citas || citas.length === 0) {
        mostrarFilaDatoVacio();
        return;
    }

    citas.forEach((cita, indice) => {
        const fila = document.createElement("tr");
        fila.dataset.idCita = cita.id; 

        // Orden
        const colOrden = document.createElement("td");
        const badge = document.createElement("span");
        badge.classList.add("badge-orden");
        badge.textContent = indice + 1;
        colOrden.appendChild(badge);
        fila.appendChild(colOrden);

        // Fecha
        const colFecha = document.createElement("td");
        colFecha.textContent = cita.fechaCita;
        fila.appendChild(colFecha);

        // Hora
        const colHora = document.createElement("td");
        colHora.textContent = cita.horaCita;
        fila.appendChild(colHora);

        // Paciente
        const colPaciente = document.createElement("td");
        colPaciente.textContent = `${cita.nombre} ${cita.apellidos}`;
        fila.appendChild(colPaciente);

        // DNI
        const colDni = document.createElement("td");
        colDni.textContent = cita.dni;
        fila.appendChild(colDni);

        // Teléfono
        const colTelefono = document.createElement("td");
        colTelefono.textContent = cita.telefono;
        fila.appendChild(colTelefono);

        // Fecha nacimiento
        const colFechaNac = document.createElement("td");
        colFechaNac.textContent = cita.fechaNacimiento;
        fila.appendChild(colFechaNac);

        // Observaciones
        const colObs = document.createElement("td");
        colObs.textContent = cita.observaciones || "-";
        fila.appendChild(colObs);

        // Acciones
        const colAcciones = document.createElement("td");
        colAcciones.classList.add("col-acciones");

        const btnEditar = document.createElement("button");
        btnEditar.type = "button";
        btnEditar.textContent = "Editar";
        btnEditar.classList.add("btn", "btn-small", "btn-accion-editar");
        btnEditar.addEventListener("click", () => editarCita(cita.id));

        const btnEliminar = document.createElement("button");
        btnEliminar.type = "button";
        btnEliminar.textContent = "Eliminar";
        btnEliminar.classList.add("btn", "btn-small", "btn-accion-eliminar");
        btnEliminar.addEventListener("click", () => eliminarCita(cita.id));

        colAcciones.appendChild(btnEditar);
        colAcciones.appendChild(btnEliminar);
        fila.appendChild(colAcciones);

        cuerpo.appendChild(fila);
    });
}

// ----- Operaciones de CRUD -----

function obtenerDatosFormulario() {
    return {
        fechaCita: document.getElementById("fechaCita").value,
        horaCita: document.getElementById("horaCita").value,
        nombre: document.getElementById("nombre").value.trim(),
        apellidos: document.getElementById("apellidos").value.trim(),
        dni: document.getElementById("dni").value.trim(),
        telefono: document.getElementById("telefono").value.trim(),
        fechaNacimiento: document.getElementById("fechaNacimiento").value,
        observaciones: document.getElementById("observaciones").value.trim()
    };
}

function rellenarFormularioConCita(cita) {
    document.getElementById("fechaCita").value = cita.fechaCita;
    document.getElementById("horaCita").value = cita.horaCita;
    document.getElementById("nombre").value = cita.nombre;
    document.getElementById("apellidos").value = cita.apellidos;
    document.getElementById("dni").value = cita.dni;
    document.getElementById("telefono").value = cita.telefono;
    document.getElementById("fechaNacimiento").value = cita.fechaNacimiento;
    document.getElementById("observaciones").value = cita.observaciones || "";
}

function limpiarFormulario() {
    document.getElementById("citaForm").reset();
    document.getElementById("citaIdEdicion").value = "";
    document.getElementById("estadoEdicion").textContent = "Modo: creación de nueva cita.";
    limpiarErrores();
}

function crearNuevaCita() {
    const datos = obtenerDatosFormulario();
    const id = Date.now(); // instante de creación como identificador único

    const nuevaCita = new Cita(
        id,
        datos.fechaCita,
        datos.horaCita,
        datos.nombre,
        datos.apellidos,
        datos.dni,
        datos.telefono,
        datos.fechaNacimiento,
        datos.observaciones
    );

    citas.push(nuevaCita);
    guardarCitasEnCookie(citas);
    renderizarTablaCitas();
    limpiarFormulario();
}

function actualizarCitaExistente(idCita) {
    const datos = obtenerDatosFormulario();
    const indice = citas.findIndex(c => c.id === idCita);
    if (indice === -1) {
        console.error("No se encontró la cita a editar");
        return;
    }

    citas[indice] = {
        ...citas[indice],
        fechaCita: datos.fechaCita,
        horaCita: datos.horaCita,
        nombre: datos.nombre,
        apellidos: datos.apellidos,
        dni: datos.dni,
        telefono: datos.telefono,
        fechaNacimiento: datos.fechaNacimiento,
        observaciones: datos.observaciones
    };

    guardarCitasEnCookie(citas);
    renderizarTablaCitas();
    limpiarFormulario();
}

function editarCita(idCita) {
    // Importante: cargamos los datos desde el "modelo" (citas en memoria) que provienen de la cookie,
    // no desde la tabla HTML.
    const cita = citas.find(c => c.id === idCita);
    if (!cita) {
        console.error("No se encontró la cita en la cookie para editar");
        return;
    }
    rellenarFormularioConCita(cita);
    document.getElementById("citaIdEdicion").value = String(idCita);
    document.getElementById("estadoEdicion").textContent = "Modo: edición de cita existente.";
    limpiarErrores();
}

function eliminarCita(idCita) {
    if (!confirm("¿Desea eliminar esta cita?")) {
        return;
    }

    citas = citas.filter(c => c.id !== idCita);
    guardarCitasEnCookie(citas);
    renderizarTablaCitas();

    // Si se estaba editando la cita eliminada, limpiamos el formulario
    const idEdicion = document.getElementById("citaIdEdicion").value;
    if (idEdicion && Number(idEdicion) === idCita) {
        limpiarFormulario();
    }
}

// ----- Inicialización y eventos -----

document.addEventListener("DOMContentLoaded", () => {
    // Cargamos citas desde la cookie al iniciar
    citas = cargarCitasDesdeCookie();
    renderizarTablaCitas();

    const formulario = document.getElementById("citaForm");
    const btnCancelarEdicion = document.getElementById("btnCancelarEdicion");

    formulario.addEventListener("submit", (evento) => {
        evento.preventDefault();

        const esValido = validarFormulario();
        if (!esValido) {
            // Importante: no se pierden los datos, simplemente se marcan los errores
            return;
        }

        const idEdicion = document.getElementById("citaIdEdicion").value;
        if (idEdicion) {
            actualizarCitaExistente(Number(idEdicion));
        } else {
            crearNuevaCita();
        }
    });

    btnCancelarEdicion.addEventListener("click", () => {
        limpiarFormulario();
    });
});
