// File: Backend/Lista_de_espera.js

// ======================================
// 0. Confirmación y Alertas
// ======================================
function showConfirm(message, onYes) {
    document.getElementById("confirmMessage").textContent = message;
    const oldBtn = document.getElementById("confirmOk");
    const newBtn = oldBtn.cloneNode(true);
    oldBtn.replaceWith(newBtn);

    const modalEl = document.getElementById("confirmModal");
    const bsModal = new bootstrap.Modal(modalEl);
    newBtn.addEventListener("click", () => {
        bsModal.hide();
        onYes();
    });
    bsModal.show();
}

function showAlert(message) {
    document.getElementById("alertMessage").textContent = message;
    const modalEl = document.getElementById("alertModal");
    const bsModal = new bootstrap.Modal(modalEl);
    bsModal.show();
}

// ======================================
// 1. Carga y renderizado
// ======================================
let listaCompleta = [];

function cargarListaEspera() {
    mostrarSpinner();
    try {
        const data = db.getListaEspera();
        
        // Simular el cálculo de próximas citas
        listaCompleta = data.map(pac => {
            const citas = db.getCitasByListaId(pac.id_lista);
            const proximas = citas
                .filter(c => c.estado === "pendiente")
                .map(c => ({ ...c, fecha: new Date(c.fecha_hora) }))
                .filter(c => c.fecha >= new Date())
                .sort((a, b) => a.fecha - b.fecha);
            
            return {
                ...pac,
                nextCita: proximas.length ? proximas[0].fecha : null
            };
        });

        listaCompleta.sort((a, b) => {
            if (a.nextCita === null && b.nextCita === null) return Number(b.id_lista) - Number(a.id_lista);
            if (a.nextCita === null) return -1;
            if (b.nextCita === null) return 1;
            return a.nextCita - b.nextCita;
        });

        renderizarLista(listaCompleta);
    } catch (err) {
        console.error("Error al cargar la lista:", err);
    } finally {
        ocultarSpinner();
    }
}

function renderizarLista(pacientes) {
    const contenedor = document.getElementById("listaEspera");
    if (!contenedor) return;

    contenedor.innerHTML = pacientes.map(pac => {
        const estadoClases = getEstadoClasses(pac.estado_paciente);
        return `
            <div class="col-12 col-md-6 col-lg-4 mb-3">
                <div class="card h-100 shadow-sm border-0 glass-effect">
                    <div class="card-body d-flex flex-column justify-content-between">
                        <div>
                            <div class="d-flex justify-content-between align-items-start mb-2">
                                <h5 class="card-title fw-bold mb-0">
                                    <span class="clickable" onclick="abrirFichaPaciente(${pac.paciente_id})">
                                        ${pac.paciente_nombre || 'N/A'} ${pac.paciente_apellido || ''}
                                    </span>
                                </h5>
                                <span class="badge ${estadoClases}">${(pac.estado_paciente || 'PENDIENTE').toUpperCase()}</span>
                            </div>
                            <p class="card-text text-muted mb-3">
                                <i class="bi bi-person-badge-fill me-1"></i>
                                <span>Terapeuta: </span>
                                <span class="fw-semibold text-dark">${pac.terapeuta_nombre || 'No'} ${pac.terapeuta_apellido || 'Asignado'}</span>
                            </p>
                            
                            <div class="mb-3">
                                <label class="form-label small fw-bold">CAMBIAR ESTADO</label>
                                <select class="form-select form-select-sm" onchange="cambiarEstadoPaciente(${pac.paciente_id}, this.value)">
                                    <option value="activo" ${pac.estado_paciente === "activo" ? "selected" : ""}>Activo</option>
                                    <option value="intermitente" ${pac.estado_paciente === "intermitente" ? "selected" : ""}>Intermitente</option>
                                    <option value="pausa" ${pac.estado_paciente === "pausa" ? "selected" : ""}>Pausa</option>
                                    <option value="desertado" ${pac.estado_paciente === "desertado" ? "selected" : ""}>Desertado</option>
                                </select>
                            </div>
                        </div>
                        
                        <div class="d-flex justify-content-end gap-2 border-top pt-3">
                            <button class="btn btn-sm btn-outline-success" onclick="abrirModalCita(${pac.id_lista})" title="Nueva Cita">
                                <i class="bi bi-plus-lg"></i>
                            </button>
                            <button class="btn btn-sm btn-outline-primary" onclick="toggleCitas(${pac.id_lista})" title="Ver Citas">
                                <i class="bi bi-calendar3"></i>
                            </button>
                            <button class="btn btn-sm btn-outline-danger" onclick="eliminarPaciente(${pac.id_lista})" title="Eliminar">
                                <i class="bi bi-trash"></i>
                            </button>
                        </div>
                        <div class="mt-3 citas-container" id="citas-${pac.id_lista}" style="display: none;"></div>
                    </div>
                </div>
            </div>`;
    }).join("");
}

function getEstadoClasses(estado) {
    switch (estado) {
        case "activo": return "bg-success text-white";
        case "intermitente": return "bg-warning text-dark";
        case "pausa": return "bg-info text-dark";
        case "desertado": return "bg-danger text-white";
        default: return "bg-secondary text-white";
    }
}

// ======================================
// 2. Acciones del Paciente
// ======================================
function cambiarEstadoPaciente(id, nuevoEstado) {
    db.updatePaciente(id, { estado_paciente: nuevoEstado });
    cargarListaEspera();
}

function eliminarPaciente(listaId) {
    showConfirm("¿Deseas eliminar a este paciente de la lista?", () => {
        db.deleteFromLista(listaId);
        cargarListaEspera();
        showAlert("Paciente eliminado");
    });
}

let currentEditPacienteId = null;

function abrirFichaPaciente(id) {
    const pac = db.getPacienteById(id);
    if (!pac) return;

    currentEditPacienteId = id;

    document.getElementById("fichaPacienteNombre").textContent = pac.nombre;
    document.getElementById("fichaPacienteApellido").textContent = pac.apellido;
    document.getElementById("fichaPacienteCedula").textContent = pac.cedula;
    document.getElementById("fichaPacienteCorreo").textContent = pac.correo;
    document.getElementById("fichaPacienteAtencion").textContent = pac.tipo_atencion;
    document.getElementById("fichaPacienteEdad").textContent = pac.edad;
    document.getElementById("fichaPacienteDireccion").textContent = pac.direccion || "N/A";
    document.getElementById("fichaPacienteEps").textContent = pac.eps;

    // Reset editable state
    document.querySelectorAll('#modalFichaPaciente span[id^="fichaPaciente"]').forEach(el => {
        el.contentEditable = "false";
        el.classList.remove("border", "border-primary", "px-1", "bg-light");
    });
    
    document.getElementById("editPacienteBtn").classList.remove("d-none");
    document.getElementById("savePacienteBtn").classList.add("d-none");
    document.getElementById("cancelPacienteBtn").classList.add("d-none");

    const modalFicha = new bootstrap.Modal(document.getElementById("modalFichaPaciente"));
    modalFicha.show();
}

// Logic for Editing fields inline
document.addEventListener("DOMContentLoaded", () => {
    const editBtn = document.getElementById("editPacienteBtn");
    const saveBtn = document.getElementById("savePacienteBtn");
    const cancelBtn = document.getElementById("cancelPacienteBtn");

    if(editBtn) {
        editBtn.addEventListener("click", () => {
            document.querySelectorAll('#modalFichaPaciente span[id^="fichaPaciente"]').forEach(el => {
                el.contentEditable = "true";
                el.classList.add("border", "border-primary", "px-1", "bg-light");
            });
            editBtn.classList.add("d-none");
            saveBtn.classList.remove("d-none");
            cancelBtn.classList.remove("d-none");
        });
    }

    if(cancelBtn) {
        cancelBtn.addEventListener("click", () => {
            abrirFichaPaciente(currentEditPacienteId); // Reset content
        });
    }

    if(saveBtn) {
        saveBtn.addEventListener("click", () => {
            const updated = {
                nombre: document.getElementById("fichaPacienteNombre").textContent.trim(),
                apellido: document.getElementById("fichaPacienteApellido").textContent.trim(),
                cedula: document.getElementById("fichaPacienteCedula").textContent.trim(),
                correo: document.getElementById("fichaPacienteCorreo").textContent.trim(),
                tipo_atencion: document.getElementById("fichaPacienteAtencion").textContent.trim(),
                edad: document.getElementById("fichaPacienteEdad").textContent.trim(),
                direccion: document.getElementById("fichaPacienteDireccion").textContent.trim(),
                eps: document.getElementById("fichaPacienteEps").textContent.trim()
            };
            
            db.updatePaciente(currentEditPacienteId, updated);
            
            // Revert UI to normal viewing state
            document.querySelectorAll('#modalFichaPaciente span[id^="fichaPaciente"]').forEach(el => {
                el.contentEditable = "false";
                el.classList.remove("border", "border-primary", "px-1", "bg-light");
            });
            editBtn.classList.remove("d-none");
            saveBtn.classList.add("d-none");
            cancelBtn.classList.add("d-none");
            
            cargarListaEspera(); // Refresh Waitlist
            showAlert("Paciente actualizado correctamente.");
        });
    }
});

// ======================================
// 3. Gestión de Citas
// ======================================
let currentListaId = null;

function abrirModalCita(listaId) {
    currentListaId = listaId;
    const entry = db.getListaEntryById(listaId);
    if (!entry) return;

    const terapeutas = db.getTerapeutas();
    const select = document.getElementById('selectTerapeuta');
    select.innerHTML = terapeutas.map(t => `<option value="${t.id_terapeuta}" ${t.id_terapeuta == entry.terapeuta_id ? 'selected' : ''}>${t.nombre} ${t.apellido}</option>`).join('');
    
    new bootstrap.Modal(document.getElementById('citasModal')).show();
}

function agregarCita() {
    const fecha = document.getElementById("fechaCita").value;
    const terapeutaId = document.getElementById("selectTerapeuta").value;
    
    if (!fecha) return alert("Seleccione una fecha");

    const entry = db.getListaEntryById(currentListaId);
    db.saveCita({
        paciente_id: entry.paciente_id,
        terapeuta_id: parseInt(terapeutaId),
        fecha_hora: fecha,
        estado: 'pendiente'
    });

    bootstrap.Modal.getInstance(document.getElementById('citasModal')).hide();
    cargarListaEspera();
    showAlert("Cita agendada correctamente");
}

function toggleCitas(listaId) {
    const cont = document.getElementById(`citas-${listaId}`);
    if (cont.style.display === "none") {
        const citas = db.getCitasByListaId(listaId).filter(c => c.estado === "pendiente");
        cont.innerHTML = citas.length ? citas.map(c => `
            <div class="appointment-item d-flex justify-content-between align-items-center p-2 mb-2 bg-light rounded">
                <div>
                    <small class="d-block fw-bold">${new Date(c.fecha_hora).toLocaleDateString()}</small>
                    <small class="text-muted">${new Date(c.fecha_hora).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</small>
                </div>
                <div class="d-flex gap-1">
                    <button class="btn btn-xs btn-success" onclick="completarCita(${c.id_cita})"><i class="bi bi-check-lg"></i></button>
                    <button class="btn btn-xs btn-danger" onclick="eliminarCita(${c.id_cita})"><i class="bi bi-trash"></i></button>
                </div>
            </div>
        `).join("") : '<p class="text-muted small text-center">No hay citas pendientes</p>';
        cont.style.display = "block";
    } else {
        cont.style.display = "none";
    }
}

function completarCita(id) {
    db.completarCita(id);
    cargarListaEspera();
    showAlert("Cita completada y reporte generado");
}

function eliminarCita(id) {
    db.deleteCita(id);
    cargarListaEspera();
    showAlert("Cita eliminada");
}

function filtrarLista(texto) {
    texto = texto.toLowerCase().trim();
    const filtrados = listaCompleta.filter(p => {
        const full = `${p.paciente_nombre} ${p.paciente_apellido}`.toLowerCase();
        return full.includes(texto);
    });
    renderizarLista(filtrados);
}

// ======================================
// 4. Inicialización
// ======================================
document.addEventListener("DOMContentLoaded", () => {
    cargarListaEspera();
});