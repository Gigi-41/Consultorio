// File: Backend/ingresar_pacientes.js

document.addEventListener("DOMContentLoaded", function () {
    const registroForm = document.getElementById("registroForm");
    const terapeutasDropdown = document.getElementById("terapeutasDropdown");
    const messageContainer = document.getElementById("message-container");

    function showMessage(msg, type = "success") {
        messageContainer.innerHTML = `<div class="alert alert-${type} alert-dismissible fade show" role="alert">
            ${msg}
            <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
        </div>`;
    }

    // Cargar terapeutas desde storage
    function cargarTerapeutas() {
        try {
            const terapeutas = db.getTerapeutas();
            terapeutasDropdown.innerHTML = '<option value="">Seleccione un terapeuta</option>';
            terapeutas.forEach(t => {
                const option = document.createElement("option");
                option.value = t.id_terapeuta;
                option.textContent = `${t.nombre} ${t.apellido} - ${t.especialidad}`;
                terapeutasDropdown.appendChild(option);
            });
        } catch (error) {
            console.error("Error al cargar terapeutas:", error);
            showMessage("Error al cargar terapeutas", "danger");
        }
    }

    cargarTerapeutas();

    registroForm.addEventListener("submit", function (e) {
        e.preventDefault();

        if (!registroForm.checkValidity()) {
            e.stopPropagation();
            registroForm.classList.add("was-validated");
            return;
        }

        const formData = new FormData(registroForm);
        const pacienteData = Object.fromEntries(formData.entries());
        pacienteData.terapeuta_id = parseInt(pacienteData.terapeuta_id);
        pacienteData.estado_paciente = 'activo';

        try {
            db.savePaciente(pacienteData);
            showMessage("Paciente registrado exitosamente. Ha sido agregado a la lista de espera.");
            registroForm.reset();
            registroForm.classList.remove("was-validated");
        } catch (error) {
            console.error("Error al registrar paciente:", error);
            showMessage("Error al registrar paciente: " + error.message, "danger");
        }
    });
});