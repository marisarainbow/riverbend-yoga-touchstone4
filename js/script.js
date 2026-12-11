/* ==========================================================
   Riverbend Yoga Studio - JavaScript
   Touchstone 4: Interactivity and Client-Side Data

   1. Class Finder (services.html): filter classes by goal and
      save a favorite class.
   2. Form validation (events.html): check the Request a Spot
      form and show messages next to each field.
   3. Browser storage (localStorage): remember the chosen goal
      and the saved class, and pre-fill the form with it.
   ========================================================== */

/* ---------- Data ---------- */

// Array of class objects. Each id matches an option value in the events.html form.
const yogaClasses = [
  {
    id: "gentle",
    name: "Gentle Yoga",
    description: "A slow, supportive class with simple poses, chair options, and plenty of rest. Great for beginners and older adults.",
    schedule: "Monday and Wednesday, 9:00 a.m. and 6:00 p.m.",
    goals: ["new", "relax", "gentle"]
  },
  {
    id: "beginner-basics",
    name: "Beginner Basics",
    description: "A step-by-step introduction to basic poses, breathing, and how to use props. A perfect very first class.",
    schedule: "Saturday, 10:00 a.m.",
    goals: ["new", "gentle"]
  },
  {
    id: "vinyasa",
    name: "Vinyasa Flow",
    description: "A steady class that links breath and movement. Early morning and after work times fit busy professionals.",
    schedule: "Tuesday and Thursday, 6:30 a.m. and 5:30 p.m.",
    goals: ["energy", "busy"]
  },
  {
    id: "restorative",
    name: "Restorative Yoga",
    description: "A deeply relaxing class using bolsters and blankets to hold supported poses. Helpful for stress relief and better sleep.",
    schedule: "Friday, 12:00 p.m.",
    goals: ["relax", "gentle"]
  }
];

// Array of goal objects used to build the filter buttons.
const classGoals = [
  { id: "all", label: "Show all classes" },
  { id: "new", label: "I'm new to yoga" },
  { id: "gentle", label: "Gentle and low impact" },
  { id: "relax", label: "Relax and de-stress" },
  { id: "energy", label: "Build energy and strength" },
  { id: "busy", label: "Early or after-work times" }
];

// Keys used for localStorage.
const storageKeys = {
  goal: "riverbendClassGoal",
  savedClass: "riverbendSavedClass"
};

// Error messages for the Request a Spot form, kept in one object.
const errorMessages = {
  nameMissing: "Please enter your full name.",
  nameShort: "Your name needs at least 2 characters.",
  emailMissing: "Please enter your email address.",
  emailFormat: "Please enter a valid email, like name@example.com.",
  phoneFormat: "Please use the format 555-555-5555.",
  phoneNeeded: "Please add a phone number so we can call or text you.",
  interestMissing: "Please choose a class or event.",
  levelMissing: "Please choose your experience level.",
  contactMissing: "Please choose how you would like us to contact you."
};

// Becomes true after the first submit attempt, so some checks only run after that.
let formWasSubmitted = false;

/* ---------- Storage helpers ---------- */

function saveToStorage(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch (error) {
    // Storage can be turned off in some browsers. The page still works without it.
  }
}

function loadFromStorage(key) {
  try {
    return localStorage.getItem(key);
  } catch (error) {
    return null;
  }
}

function findClassById(classId) {
  return yogaClasses.find(function (yogaClass) {
    return yogaClass.id === classId;
  });
}

/* ==========================================================
   1. Class Finder (services.html)
   ========================================================== */

function renderGoalButtons(activeGoal) {
  const container = document.getElementById("goal-buttons");
  container.innerHTML = "";

  classGoals.forEach(function (goal) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "goal-button";
    button.textContent = goal.label;
    button.dataset.goal = goal.id;
    button.setAttribute("aria-pressed", goal.id === activeGoal ? "true" : "false");
    button.addEventListener("click", handleGoalClick);
    container.appendChild(button);
  });
}

function getClassesForGoal(goalId) {
  if (goalId === "all") {
    return yogaClasses;
  }
  return yogaClasses.filter(function (yogaClass) {
    return yogaClass.goals.includes(goalId);
  });
}

function createClassCard(yogaClass, savedClassId) {
  const isSaved = yogaClass.id === savedClassId;
  const card = document.createElement("article");
  if (isSaved) {
    card.classList.add("is-saved");
  }

  card.innerHTML =
    "<h3>" + yogaClass.name + "</h3>" +
    "<p>" + yogaClass.description + "</p>" +
    '<p class="class-schedule"><strong>When:</strong> ' + yogaClass.schedule + "</p>";

  const saveButton = document.createElement("button");
  saveButton.type = "button";
  saveButton.className = "save-button";
  saveButton.dataset.classId = yogaClass.id;
  saveButton.setAttribute("aria-pressed", isSaved ? "true" : "false");
  saveButton.textContent = isSaved ? "Saved as my class" : "Save as my class";
  saveButton.addEventListener("click", handleSaveClick);
  card.appendChild(saveButton);

  return card;
}

function renderClasses(goalId) {
  const list = document.getElementById("class-list");
  const savedClassId = loadFromStorage(storageKeys.savedClass);
  const matches = getClassesForGoal(goalId);

  list.innerHTML = "";
  matches.forEach(function (yogaClass) {
    list.appendChild(createClassCard(yogaClass, savedClassId));
  });

  updateFinderStatus(goalId, matches.length);
}

function updateFinderStatus(goalId, count) {
  const status = document.getElementById("finder-status");
  const goal = classGoals.find(function (item) {
    return item.id === goalId;
  });
  const classWord = count === 1 ? "class" : "classes";

  if (goalId === "all") {
    status.textContent = "Showing all " + count + " classes.";
  } else {
    status.textContent = "Showing " + count + " " + classWord + " for: " + goal.label + ".";
  }
}

function updateSavedClassBanner() {
  const banner = document.getElementById("saved-class");
  const savedClass = findClassById(loadFromStorage(storageKeys.savedClass));

  if (!savedClass) {
    banner.hidden = true;
    banner.innerHTML = "";
    return;
  }

  banner.hidden = false;
  banner.innerHTML =
    "<p><strong>Your saved class:</strong> " + savedClass.name + " (" + savedClass.schedule + ")</p>" +
    '<p><a href="events.html">Request a spot in ' + savedClass.name + "</a></p>";
}

function handleGoalClick(event) {
  const goalId = event.currentTarget.dataset.goal;
  saveToStorage(storageKeys.goal, goalId);
  renderGoalButtons(goalId);
  renderClasses(goalId);
}

function handleSaveClick(event) {
  const classId = event.currentTarget.dataset.classId;
  const currentGoal = loadFromStorage(storageKeys.goal) || "all";

  saveToStorage(storageKeys.savedClass, classId);
  renderClasses(currentGoal);
  updateSavedClassBanner();

  // Keep keyboard focus on the button the user just pressed.
  const sameButton = document.querySelector('.save-button[data-class-id="' + classId + '"]');
  if (sameButton) {
    sameButton.focus();
  }
}

function initClassFinder() {
  if (!document.getElementById("class-list")) {
    return;
  }

  let startingGoal = loadFromStorage(storageKeys.goal) || "all";
  if (!classGoals.some(function (goal) { return goal.id === startingGoal; })) {
    startingGoal = "all";
  }

  renderGoalButtons(startingGoal);
  renderClasses(startingGoal);
  updateSavedClassBanner();
}

/* ==========================================================
   2. Form validation (events.html)
   ========================================================== */

function showError(fieldId, message) {
  const errorElement = document.getElementById(fieldId + "-error");
  errorElement.textContent = message;

  const inputs = document.querySelectorAll('[name="' + fieldId + '"]');
  inputs.forEach(function (input) {
    input.setAttribute("aria-invalid", "true");
    input.setAttribute("aria-describedby", fieldId + "-error");
  });
}

function clearError(fieldId) {
  const errorElement = document.getElementById(fieldId + "-error");
  errorElement.textContent = "";

  const inputs = document.querySelectorAll('[name="' + fieldId + '"]');
  inputs.forEach(function (input) {
    input.removeAttribute("aria-invalid");
  });
}

function getCheckedValue(groupName) {
  const checked = document.querySelector('input[name="' + groupName + '"]:checked');
  return checked ? checked.value : "";
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

function isValidPhone(phone) {
  return /^[0-9]{3}-[0-9]{3}-[0-9]{4}$/.test(phone);
}

// Each check returns an error message, or an empty string when the field is fine.
const fieldChecks = {
  "full-name": function () {
    const name = document.getElementById("full-name").value.trim();
    if (name === "") return errorMessages.nameMissing;
    if (name.length < 2) return errorMessages.nameShort;
    return "";
  },
  "email": function () {
    const email = document.getElementById("email").value.trim();
    if (email === "") return errorMessages.emailMissing;
    if (!isValidEmail(email)) return errorMessages.emailFormat;
    return "";
  },
  "phone": function () {
    const phone = document.getElementById("phone").value.trim();
    const contactMethod = getCheckedValue("contact-method");
    const needsPhone = contactMethod === "phone" || contactMethod === "text";
    if (phone === "" && needsPhone) return errorMessages.phoneNeeded;
    if (phone !== "" && !isValidPhone(phone)) return errorMessages.phoneFormat;
    return "";
  },
  "interest": function () {
    return document.getElementById("interest").value === "" ? errorMessages.interestMissing : "";
  },
  "level": function () {
    return getCheckedValue("level") === "" ? errorMessages.levelMissing : "";
  },
  "contact-method": function () {
    return getCheckedValue("contact-method") === "" ? errorMessages.contactMissing : "";
  }
};

function validateField(fieldId) {
  const message = fieldChecks[fieldId]();
  if (message) {
    showError(fieldId, message);
    return false;
  }
  clearError(fieldId);
  return true;
}

function validateForm() {
  let firstInvalidField = null;

  Object.keys(fieldChecks).forEach(function (fieldId) {
    const isValid = validateField(fieldId);
    if (!isValid && !firstInvalidField) {
      firstInvalidField = document.querySelector('[name="' + fieldId + '"]');
    }
  });

  if (firstInvalidField) {
    firstInvalidField.focus();
    return false;
  }
  return true;
}

function updateCharCount() {
  const message = document.getElementById("message");
  const counter = document.getElementById("message-count");
  counter.textContent = message.value.length + " of " + message.maxLength + " characters used";
}

function prefillSavedClass() {
  const select = document.getElementById("interest");
  const note = document.getElementById("prefill-note");
  const savedClass = findClassById(loadFromStorage(storageKeys.savedClass));

  if (savedClass && select.value === "") {
    select.value = savedClass.id;
    note.textContent = "We filled in your saved class, " + savedClass.name + ". You can change it anytime.";
    note.hidden = false;
  }
}

function showSuccess(form) {
  const success = document.getElementById("form-success");
  const firstName = document.getElementById("full-name").value.trim().split(" ")[0];
  const select = document.getElementById("interest");
  const interestName = select.options[select.selectedIndex].text;
  const contactLabel = document.querySelector('label[for="contact-' + getCheckedValue("contact-method") + '"]').textContent.toLowerCase();

  // Remember a class they requested so it is ready next time.
  if (findClassById(select.value)) {
    saveToStorage(storageKeys.savedClass, select.value);
  }

  success.innerHTML =
    "<p><strong>Thank you, " + firstName + "!</strong> Your request for " + interestName +
    " was received. We will reach out by " + contactLabel + " soon.</p>";
  success.hidden = false;
  success.focus();

  form.reset();
  formWasSubmitted = false;
  document.getElementById("prefill-note").hidden = true;
  updateCharCount();
}

function handleFormSubmit(event) {
  event.preventDefault();
  formWasSubmitted = true;
  document.getElementById("form-success").hidden = true;

  if (validateForm()) {
    showSuccess(event.currentTarget);
  }
}

function initFormValidation() {
  const form = document.getElementById("request-form");
  if (!form) {
    return;
  }

  // JavaScript takes over validation so messages can appear next to each field.
  form.noValidate = true;
  form.addEventListener("submit", handleFormSubmit);

  // Re-check a field when the user leaves it or fixes it, without clearing anything they typed.
  ["full-name", "email", "phone"].forEach(function (fieldId) {
    const input = document.getElementById(fieldId);
    input.addEventListener("blur", function () {
      if (input.value.trim() !== "") validateField(fieldId);
    });
    input.addEventListener("input", function () {
      if (input.getAttribute("aria-invalid") === "true") validateField(fieldId);
    });
  });

  document.getElementById("interest").addEventListener("change", function () {
    validateField("interest");
    document.getElementById("prefill-note").hidden = true;
  });

  document.querySelectorAll('input[name="level"]').forEach(function (radio) {
    radio.addEventListener("change", function () { validateField("level"); });
  });

  document.querySelectorAll('input[name="contact-method"]').forEach(function (radio) {
    radio.addEventListener("change", function () {
      validateField("contact-method");
      if (formWasSubmitted) validateField("phone");
    });
  });

  document.getElementById("message").addEventListener("input", updateCharCount);

  prefillSavedClass();
  updateCharCount();
}

/* ---------- Start ---------- */
initClassFinder();
initFormValidation();
