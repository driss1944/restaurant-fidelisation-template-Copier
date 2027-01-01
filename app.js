// Démonstration locale uniquement : aucune information n'est transmise ni conservée.
const signupForm = document.querySelector("#signup-form");
const formMessage = document.querySelector("#form-message");

if (signupForm && formMessage) {
  signupForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const firstName = document.querySelector("#first-name")?.value.trim();
    if (!firstName) return;

    formMessage.hidden = false;
    formMessage.textContent =
      `Merci ${firstName} ! La maquette fonctionne, mais le formulaire n'est pas encore relié à un service : aucune donnée n'a été envoyée ou enregistrée.`;

    signupForm.reset();
  });
}
