
const dreamForm = document.getElementById("dreamForm");
const dreamModal = document.getElementById("dreamModal");
const dreamGrid = document.getElementById("dreamGrid");
const dreamFilter = document.getElementById("dreamFilter");
const mapPins = document.getElementById("mapPins");
const mapEmpty = document.getElementById("mapEmpty");
const emptyList = document.getElementById("emptyList");
const toast = document.getElementById("toast");

const backgroundMusic = document.getElementById("backgroundMusic");

let dreams = JSON.parse(localStorage.getItem("misSuenos") || "[]");

const statusNames = {
    pending: "Pendiente",
    progress: "En proceso",
    completed: "Cumplido"
};

const statusColors = {
    pending: "#e8bf62",
    progress: "#8db5df",
    completed: "#86b99b"
};

function saveDreams() {
    localStorage.setItem("misSuenos", JSON.stringify(dreams));
}

function showToast(message) {
    toast.textContent = message;
    toast.classList.add("show");

    setTimeout(() => {
        toast.classList.remove("show");
    }, 2500);
}

function openModal() {
    dreamModal.classList.add("active");
    document.getElementById("dreamTitle").focus();
}

function closeModal() {
    dreamModal.classList.remove("active");
    dreamForm.reset();
}

document.getElementById("openDreamForm").addEventListener("click", openModal);
document.getElementById("mapAddButton").addEventListener("click", openModal);
document.getElementById("closeDreamForm").addEventListener("click", closeModal);

dreamModal.addEventListener("click", event => {
    if (event.target === dreamModal) {
        closeModal();
    }
});

dreamForm.addEventListener("submit", event => {
    event.preventDefault();

    const dream = {
        id: Date.now().toString(),
        title: document.getElementById("dreamTitle").value.trim(),
        place: document.getElementById("dreamPlace").value.trim(),
        category: document.getElementById("dreamCategory").value,
        date: document.getElementById("dreamDate").value,
        description: document.getElementById("dreamDescription").value.trim(),
        status: "pending",
        memory: "",
        photo: "",
        positionX: 15 + Math.random() * 70,
        positionY: 15 + Math.random() * 65
    };

    if (!dream.title) {
        return;
    }

    dreams.push(dream);

    saveDreams();
    renderDreams();
    closeModal();

    showToast("¡Tu nuevo sueño ya está en el mapa! ✦");
});

dreamFilter.addEventListener("change", renderDreams);

function renderDreams() {
    const filter = dreamFilter.value;

    const filteredDreams = dreams.filter(dream => {
        return filter === "all" || dream.status === filter;
    });

    dreamGrid.innerHTML = "";
    mapPins.innerHTML = "";

    document.getElementById("totalDreams").textContent = dreams.length;

    document.getElementById("completedDreams").textContent =
        dreams.filter(dream => dream.status === "completed").length;

    document.getElementById("pendingDreams").textContent =
        dreams.filter(dream => dream.status !== "completed").length;

    mapEmpty.style.display = dreams.length ? "none" : "block";
    emptyList.style.display = filteredDreams.length ? "none" : "block";

    filteredDreams.forEach(dream => {
        const card = document.createElement("article");
        card.className = "dream-card";

        const safeTitle = escapeHTML(dream.title);
        const safePlace = escapeHTML(dream.place || "Lugar por descubrir");
        const safeCategory = escapeHTML(dream.category);
        const safeDescription = escapeHTML(dream.description || "Un sueño que merece un lugar en tu historia.");

        card.innerHTML = `
            <div class="dream-card-top">
                <span class="status-badge status-${dream.status}">
                    ${statusNames[dream.status]}
                </span>
                <button class="delete-dream" data-delete="${dream.id}" aria-label="Eliminar sueño">×</button>
            </div>

            <span class="dream-category">${safeCategory}</span>

            <h3>${safeTitle}</h3>

            <p class="dream-place">⌖ ${safePlace}</p>

            <p class="dream-description">${safeDescription}</p>

            ${dream.date ? `<p class="dream-date">♡ Fecha soñada: ${formatDate(dream.date)}</p>` : ""}

            <div class="dream-actions">
                <select class="status-select" data-status="${dream.id}" aria-label="Cambiar estado">
                    <option value="pending" ${dream.status === "pending" ? "selected" : ""}>Pendiente</option>
                    <option value="progress" ${dream.status === "progress" ? "selected" : ""}>En proceso</option>
                    <option value="completed" ${dream.status === "completed" ? "selected" : ""}>Cumplido</option>
                </select>

                <button class="memory-button" data-memory="${dream.id}">
                    ${dream.memory ? "Ver recuerdo" : "Guardar recuerdo"}
                </button>
            </div>
        `;

        dreamGrid.appendChild(card);

        const pin = document.createElement("button");
        pin.className = "dream-pin";
        pin.style.left = dream.positionX + "%";
        pin.style.top = dream.positionY + "%";
        pin.style.background = statusColors[dream.status];
        pin.textContent = "✦";
        pin.title = dream.title;
        pin.setAttribute("aria-label", dream.title);

        pin.addEventListener("click", () => {
            card.scrollIntoView({ behavior: "smooth", block: "center" });
            card.classList.add("highlight-card");

            setTimeout(() => {
                card.classList.remove("highlight-card");
            }, 1500);
        });

        mapPins.appendChild(pin);
    });
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

function formatDate(date) {
    const parsedDate = new Date(date + "T12:00:00");

    return parsedDate.toLocaleDateString("es-MX", {
        day: "numeric",
        month: "long",
        year: "numeric"
    });
}

dreamGrid.addEventListener("change", event => {
    const id = event.target.dataset.status;

    if (!id) return;

    const dream = dreams.find(item => item.id === id);

    if (!dream) return;

    dream.status = event.target.value;

    saveDreams();
    renderDreams();

    if (dream.status === "completed") {
        showToast("¡Un sueño más cumplido! ♡");
    }
});

dreamGrid.addEventListener("click", event => {
    const deleteId = event.target.dataset.delete;
    const memoryId = event.target.dataset.memory;

    if (deleteId) {
        const confirmed = confirm("¿Quieres eliminar este sueño de tu mapa?");

        if (!confirmed) return;

        dreams = dreams.filter(dream => dream.id !== deleteId);

        saveDreams();
        renderDreams();

        showToast("El sueño se eliminó de tu mapa.");
    }

    if (memoryId) {
        const dream = dreams.find(item => item.id === memoryId);

        if (!dream) return;

        const memory = prompt(
            "Escribe un recuerdo especial de esta experiencia:",
            dream.memory || ""
        );

        if (memory === null) return;

        dream.memory = memory.trim();

        saveDreams();
        renderDreams();

        showToast("Tu recuerdo quedó guardado. ♡");
    }
});

renderDreams();

// La música comienza cuando la persona pulsa el botón.
const musicButton = document.createElement("button");

musicButton.className = "music-button";
musicButton.textContent = "♫ Activar música";
musicButton.type = "button";
musicButton.setAttribute("aria-label", "Reproducir o pausar música");

document.body.appendChild(musicButton);

musicButton.addEventListener("click", async () => {
    if (backgroundMusic.paused) {
        try {
            await backgroundMusic.play();
            musicButton.textContent = "♫ Pausar música";
        } catch {
            showToast("No se pudo reproducir la música.");
        }
    } else {
        backgroundMusic.pause();
        musicButton.textContent = "♫ Activar música";
    }
});
