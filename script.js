
let selectedMood = "";

let entries = JSON.parse(localStorage.getItem("moodEntries")) || [];

document.getElementById("today").textContent =
    new Date().toDateString();

function selectMood(mood, button) {
    selectedMood = mood;

    document.querySelectorAll(".moods button").forEach(btn => {
        btn.classList.remove("selected");
    });

    button.classList.add("selected");
}

function saveEntry() {
    const diary = document.getElementById("diary").value;

    if (!selectedMood) {
        alert("Please select your mood first! 🌸");
        return;
    }

    const entry = {
        date: new Date().toLocaleDateString(),
        mood: selectedMood,
        diary: diary
    };

    entries.unshift(entry);

    localStorage.setItem("moodEntries", JSON.stringify(entries));

    document.getElementById("diary").value = "";
    document.getElementById("message").textContent =
        "Your day has been saved successfully! 💗";

    selectedMood = "";

    document.querySelectorAll(".moods button").forEach(btn => {
        btn.classList.remove("selected");
    });

    displayEntries();
}


function displayEntries() {
    const container = document.getElementById("entries");

    container.innerHTML = "";

    entries.forEach((entry, index) => {
        const card = document.createElement("div");
        card.className = "entry-card";

        const heading = document.createElement("h3");
        heading.textContent = `🌷 ${entry.mood} - ${entry.date}`;

        const paragraph = document.createElement("p");
        paragraph.textContent = entry.diary || "No journal entry today.";

        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "Delete 🗑️";
        deleteBtn.className = "delete-btn";
        deleteBtn.onclick = () => deleteEntry(index);

        card.appendChild(heading);
        card.appendChild(paragraph);
        card.appendChild(deleteBtn);

        container.appendChild(card);
    });
}

function deleteEntry(index) {
    if (confirm("Do you want to delete this entry?")) {
        entries.splice(index, 1);

        localStorage.setItem("moodEntries", JSON.stringify(entries));

        displayEntries();
    }
}


function displayStats() {
    const moods = ["Happy", "Loved", "Okay", "Sad", "Angry"];

    document.getElementById("totalEntries").textContent = entries.length;

    const counts = {};

    moods.forEach(mood => {
        counts[mood] = entries.filter(entry => entry.mood === mood).length;
    });

    let topMood = "-";

    if (entries.length > 0) {
        topMood = moods.reduce((a, b) =>
            counts[a] >= counts[b] ? a : b
        );
    }

    document.getElementById("topMood").textContent = topMood;

    const container = document.getElementById("moodCounts");

    container.innerHTML = "";

    moods.forEach(mood => {
        const percentage = entries.length
            ? (counts[mood] / entries.length) * 100
            : 0;

        container.innerHTML += `
            <div class="mood-stat">
                <p>${mood}: ${counts[mood]}</p>
                <div class="progress">
                    <div class="progress-bar"
                    style="width: ${percentage}%"></div>
                </div>
            </div>
        `;
    });
}

displayEntries();
displayStats();

const calendarGrid = document.getElementById("calendarGrid");
const monthYear = document.getElementById("monthYear");
const prevMonth = document.getElementById("prevMonth");
const nextMonth = document.getElementById("nextMonth");
const calendarEntries = document.getElementById("calendarEntries");
const selectedDateTitle = document.getElementById("selectedDateTitle");

let currentDate = new Date();
let selectedDate = null;

const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function renderCalendar() {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    monthYear.textContent = currentDate.toLocaleString("default", {
        month: "long",
        year: "numeric"
    });

    calendarGrid.innerHTML = "";

    weekdays.forEach(day => {
        const div = document.createElement("div");
        div.className = "calendar-day weekday";
        div.textContent = day;
        calendarGrid.appendChild(div);
    });

    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    for (let i = 0; i < firstDay; i++) {
        calendarGrid.appendChild(document.createElement("div"));
    }

    for (let day = 1; day <= daysInMonth; day++) {
        const div = document.createElement("div");
        div.className = "calendar-day";
        div.textContent = day;

        const dateKey = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

        const entries = JSON.parse(localStorage.getItem("entries")) || [];

        if (entries.some(entry => entry.date === dateKey)) {
            div.classList.add("has-entry");
        }

        if (selectedDate === dateKey) {
            div.classList.add("selected");
        }

        div.addEventListener("click", () => {
            selectedDate = dateKey;
            showCalendarEntries(dateKey);
            renderCalendar();
        });

        calendarGrid.appendChild(div);
    }
}

function showCalendarEntries(dateKey) {
    const entries = JSON.parse(localStorage.getItem("entries")) || [];

    const filteredEntries = entries.filter(entry => entry.date === dateKey);

    selectedDateTitle.textContent = `Diary entries for ${dateKey} 💗`;
    calendarEntries.innerHTML = "";

    if (filteredEntries.length === 0) {
        calendarEntries.textContent = "No diary entries on this day 🌷";
        return;
    }

    filteredEntries.forEach(entry => {
        const div = document.createElement("div");
        div.className = "calendar-entry";
        div.textContent = `${entry.mood || ""} ${entry.text || entry.content || ""}`;
        calendarEntries.appendChild(div);
    });
}

prevMonth.addEventListener("click", () => {
    currentDate.setMonth(currentDate.getMonth() - 1);
    renderCalendar();
});

nextMonth.addEventListener("click", () => {
    currentDate.setMonth(currentDate.getMonth() + 1);
    renderCalendar();
});

renderCalendar();
if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
        navigator.serviceWorker.register("./service-worker.js")
            .then(() => console.log("Diary app is ready offline!"))
            .catch(error => console.log("Service Worker error:", error));
    });
}