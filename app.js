// Démonstration locale uniquement : aucune donnée n'est envoyée ni sauvegardée.
const signupForm = document.querySelector("#signup-form");
const formMessage = document.querySelector("#form-message");

if (signupForm && formMessage) {
  signupForm.addEventListener("submit", (event) => {
    event.preventDefault();
    formMessage.hidden = false;
    formMessage.textContent =
      "Merci ! Ceci est uniquement une démonstration : aucune information n'a été transmise ou enregistrée. La connexion sécurisée à la base de données sera ajoutée dans une prochaine étape.";
    signupForm.reset();
  });
}
