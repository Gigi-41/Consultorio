// File: Backend/ingresar_terapeuta.js

document.addEventListener("DOMContentLoaded", function () {
    const registroForm = document.getElementById("registroTerapeutaForm");
    const tableBody = document.querySelector("#terapeutas-table tbody");
    const messageContainer = document.getElementById("message-container");

    function showMessage(msg, type = "success") {
        messageContainer.innerHTML = `<div class="alert alert-${type} alert-dismissible fade show" role="alert">
            ${msg}
            <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
        </div>`;
    }

    function cargarTerapeutas() {
        const terapeutas = db.getTerapeutas();
        tableBody.innerHTML = "";
        terapeutas.forEach(t => {
            const row = document.createElement("tr");
            row.innerHTML = `
                <td>${t.nombre}</td>
                <td>${t.apellido}</td>
                <td>${t.correo}</td>
                <td>${t.especialidad}</td>
                <td>
                    <button class="btn btn-sm btn-danger" onclick="eliminarTerapeuta(${t.id_terapeuta})">
                        <i class="bi bi-trash"></i>
                    </button>
                </td>
            `;
            tableBody.appendChild(row);
        });
    }

    window.eliminarTerapeuta = function (id) {
        if (confirm("¿Seguro que desea eliminar a este terapeuta?")) {
            const data = JSON.parse(localStorage.getItem('consultorio_db'));
            data.terapeutas = data.terapeutas.filter(t => t.id_terapeuta != id);
            localStorage.setItem('consultorio_db', JSON.stringify(data));
            cargarTerapeutas();
        }
    };

    cargarTerapeutas();

    registroForm.addEventListener("submit", function (e) {
        e.preventDefault();

        if (!registroForm.checkValidity()) {
            e.stopPropagation();
            registroForm.classList.add("was-validated");
            return;
        }

        const formData = new FormData(registroForm);
        const data = Object.fromEntries(formData.entries());
        data.estado = 'activo';

        try {
            db.saveTerapeuta(data);
            showMessage("Terapeuta registrado exitosamente.");
            registroForm.reset();
            registroForm.classList.remove("was-validated");
            cargarTerapeutas();
        } catch (error) {
            showMessage("Error: " + error.message, "danger");
        }
    });
});
