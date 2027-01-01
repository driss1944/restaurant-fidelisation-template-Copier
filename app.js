// Personnalisation locale de la carte : aucune saisie n'est envoyée ni stockée.
const signupForm = document.querySelector("#signup-form");
const formMessage = document.querySelector("#form-message");

if (signupForm && formMessage) {
  signupForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const firstName = document.querySelector("#first-name")?.value.trim();
    if (!firstName) return;
    formMessage.hidden = false;
    formMessage.textContent =
      `Merci ${firstName} ! Cette page est encore une démonstration : aucune information n'a été transmise ou enregistrée.`;
    signupForm.reset();
  });
}

const restaurantCustomizer = document.querySelector("#restaurant-customizer");
const restaurantNameInput = document.querySelector("#restaurant-name");
const sampleRestaurantName = document.querySelector("#sample-restaurant-name");

if (restaurantCustomizer && restaurantNameInput && sampleRestaurantName) {
  restaurantCustomizer.addEventListener("submit", (event) => {
    event.preventDefault();
    const enteredName = restaurantNameInput.value.trim();
    sampleRestaurantName.textContent = enteredName || "Votre restaurant";
    sampleRestaurantName.classList.remove("name-updated");
    requestAnimationFrame(() => sampleRestaurantName.classList.add("name-updated"));
  });
}
