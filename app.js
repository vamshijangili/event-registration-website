"use strict";
/* =========================================
   EVENT REGISTRATION WEBSITE
   TYPESCRIPT APPLICATION
========================================= */
// =========================================
// 2. WORKSHOP DATA
// =========================================
const workshops = [
    {
        id: 1,
        title: "Java Workshop",
        date: "10 January 2027",
        duration: "2 Days",
        mode: "Online",
        fee: 999
    },
    {
        id: 2,
        title: "Python Workshop",
        date: "24 January 2027",
        duration: "2 Days",
        mode: "Online",
        fee: 1299
    },
    {
        id: 3,
        title: "Angular Workshop",
        date: "31 January 2027",
        duration: "2 Days",
        mode: "Offline",
        fee: 1499
    },
    {
        id: 4,
        title: "Data Analytics Workshop",
        date: "7 February 2027",
        duration: "3 Days",
        mode: "Online",
        fee: 1999
    }
];
// =========================================
// 3. SESSION STORAGE
// =========================================
const REGISTRATION_STORAGE_KEY = "eventRegistration.registrations";
function loadRegistrations() {
    try {
        const storedData = sessionStorage.getItem(REGISTRATION_STORAGE_KEY);
        if (!storedData) {
            return [];
        }
        const parsedData = JSON.parse(storedData);
        if (!Array.isArray(parsedData)) {
            return [];
        }
        return parsedData.filter((item) => typeof item === "object" &&
            item !== null &&
            typeof item.id === "number" &&
            typeof item.fullName === "string" &&
            typeof item.email === "string" &&
            typeof item.phone === "string" &&
            typeof item.workshopId === "number" &&
            typeof item.experienceLevel === "string" &&
            item.status === "confirmed");
    }
    catch (error) {
        console.error("Unable to load registrations:", error);
        return [];
    }
}
const registrations = loadRegistrations();
// =========================================
// 4. HTML ELEMENTS
// =========================================
const registrationForm = document.querySelector("#registrationForm");
const fullNameInput = document.querySelector("#fullName");
const emailInput = document.querySelector("#email");
const phoneInput = document.querySelector("#phone");
const workshopSelect = document.querySelector("#workshop");
const experienceSelect = document.querySelector("#experience");
const confirmationBox = document.querySelector("#confirmation");
const confirmationMessage = document.querySelector("#confirmationMessage");
const registrationCount = document.querySelector("#registrationCount");
const workshopContainer = document.querySelector(".workshop-container");
// =========================================
// 5. VALIDATION FUNCTIONS
// =========================================
function validateName(name) {
    if (name.trim().length < 3) {
        return "Full name must contain at least 3 characters.";
    }
    return "";
}
function validateEmail(email) {
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email.trim())) {
        return "Please enter a valid email address.";
    }
    return "";
}
function validatePhone(phone) {
    const phonePattern = /^[0-9]{10}$/;
    if (!phonePattern.test(phone.trim())) {
        return "Phone number must contain exactly 10 digits.";
    }
    return "";
}
function validateWorkshop(workshopId) {
    const workshop = workshops.find((item) => item.id === workshopId);
    if (!workshop) {
        return "Please select a valid workshop.";
    }
    return "";
}
// =========================================
// 6. DISPLAY STATUS MESSAGE
// =========================================
function showMessage(message, type) {
    if (!confirmationBox || !confirmationMessage) {
        console.error("Confirmation elements not found.");
        return;
    }
    confirmationBox.classList.remove("success", "error");
    confirmationBox.classList.add(type);
    confirmationMessage.textContent = message;
}
// =========================================
// 7. REGISTRATION COUNTER
// =========================================
function updateRegistrationCount() {
    if (!registrationCount) {
        return;
    }
    registrationCount.textContent =
        registrations.length.toString();
}
// =========================================
// 8. GENERATE REGISTRATION ID
// =========================================
function generateRegistrationId() {
    return registrations.reduce((highestId, registration) => Math.max(highestId, registration.id), 0) + 1;
}
// =========================================
// 9. DUPLICATE REGISTRATION CHECK
// =========================================
function isDuplicateRegistration(email, workshopId) {
    const normalizedEmail = email.trim().toLowerCase();
    const duplicates = registrations.filter((registration) => registration.email.toLowerCase() === normalizedEmail &&
        registration.workshopId === workshopId);
    return duplicates.length > 0;
}
// =========================================
// 10. AUTOMATIC WORKSHOP SELECTION
// =========================================
function selectWorkshop(workshopId) {
    if (!workshopSelect) {
        return;
    }
    workshopSelect.value = workshopId.toString();
    workshopSelect.dispatchEvent(new Event("change", { bubbles: true }));
    document.querySelector("#register")?.scrollIntoView({
        behavior: "smooth"
    });
}
// =========================================
// 11. RENDER WORKSHOP CARDS
// =========================================
function renderWorkshops() {
    if (!workshopContainer) {
        return;
    }
    workshopContainer.innerHTML = "";
    workshops.forEach((workshop) => {
        const card = document.createElement("article");
        card.className = "workshop-card";
        const title = document.createElement("h3");
        title.textContent = workshop.title;
        const date = document.createElement("p");
        date.textContent = `Date: ${workshop.date}`;
        const duration = document.createElement("p");
        duration.textContent = `Duration: ${workshop.duration}`;
        const mode = document.createElement("p");
        mode.textContent = `Mode: ${workshop.mode}`;
        const fee = document.createElement("p");
        fee.textContent =
            `Fee: ₹${workshop.fee.toLocaleString("en-IN")}`;
        const button = document.createElement("a");
        button.href = "#register";
        button.textContent = "Register Now";
        button.addEventListener("click", (event) => {
            event.preventDefault();
            selectWorkshop(workshop.id);
        });
        card.append(title, date, duration, mode, fee, button);
        workshopContainer.appendChild(card);
    });
}
// =========================================
// 12. HANDLE REGISTRATION
// =========================================
function handleRegistration(event) {
    event.preventDefault();
    if (!registrationForm ||
        !fullNameInput ||
        !emailInput ||
        !phoneInput ||
        !workshopSelect ||
        !experienceSelect) {
        console.error("Registration form elements not found.");
        return;
    }
    const fullName = fullNameInput.value.trim();
    const email = emailInput.value.trim().toLowerCase();
    const phone = phoneInput.value.trim();
    const workshopId = Number(workshopSelect.value);
    const experienceLevel = experienceSelect.value;
    // Validate inputs
    const errors = [
        validateName(fullName),
        validateEmail(email),
        validatePhone(phone),
        validateWorkshop(workshopId)
    ].filter((error) => error !== "");
    if (errors.length > 0) {
        showMessage(errors.join(" "), "error");
        return;
    }
    // Duplicate check
    if (isDuplicateRegistration(email, workshopId)) {
        showMessage("This email is already registered for the selected workshop.", "error");
        return;
    }
    const selectedWorkshop = workshops.find((workshop) => workshop.id === workshopId);
    if (!selectedWorkshop) {
        showMessage("Selected workshop was not found.", "error");
        return;
    }
    // Create registration object
    const newRegistration = {
        id: generateRegistrationId(),
        fullName,
        email,
        phone,
        workshopId,
        experienceLevel,
        status: "confirmed"
    };
    // Save safely
    try {
        sessionStorage.setItem(REGISTRATION_STORAGE_KEY, JSON.stringify([...registrations, newRegistration]));
        registrations.push(newRegistration);
    }
    catch (error) {
        console.error("Unable to save registration:", error);
        showMessage("Registration could not be saved. Please try again.", "error");
        return;
    }
    // Update count
    updateRegistrationCount();
    // Reset form
    registrationForm.reset();
    // Show confirmation after reset
    showMessage(`Registration Successful! ${fullName}, you are registered for ${selectedWorkshop.title}. Your registration ID is ${newRegistration.id}.`, "success");
}
// =========================================
// 13. RESET FORM
// =========================================
function handleReset() {
    if (!confirmationBox || !confirmationMessage) {
        return;
    }
    confirmationBox.classList.remove("success", "error");
    confirmationMessage.textContent =
        "No registration submitted yet.";
}
// =========================================
// 14. INITIALIZE APPLICATION
// =========================================
function initializeApp() {
    renderWorkshops();
    updateRegistrationCount();
    if (registrationForm) {
        registrationForm.addEventListener("submit", handleRegistration);
        registrationForm.addEventListener("reset", handleReset);
    }
    if (workshopSelect) {
        workshopSelect.addEventListener("change", () => {
            // Available for future functionality.
        });
    }
}
initializeApp();
