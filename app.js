(() => {
  "use strict";

  const CLIENT_STORE = "les-habitues-demo-clients-v1";
  const VISIT_STORE = "les-habitues-demo-visits-v1";
  const SESSION_STORE = "les-habitues-demo-session-v1";
  const REDEMPTIONS_STORE = "les-habitues-demo-redemptions-v1";
  const SESSION_DURATION = 4 * 60 * 60 * 1000;
  const REWARD_THRESHOLD = 5;
  const DUPLICATE_COOLDOWN = 5 * 1000;
  // TEST ONLY: this endpoint is active only while the n8n editor listens for a test event.
  // Never put real customer contact details or credentials in this public static-site demo.
  const N8N_TEST_WEBHOOK_URL = "https://fidelisationrestaurant.app.n8n.cloud/webhook-test/les-habitues-site-events-20270101";

  function readStore(key, fallback) {
    try {
      const value = localStorage.getItem(key);
      return value ? JSON.parse(value) : fallback;
    } catch {
      return fallback;
    }
  }

  function writeStore(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch {
      return false;
    }
  }

  function createDemoId() {
    const bytes = new Uint8Array(8);
    if (window.crypto?.getRandomValues) {
      window.crypto.getRandomValues(bytes);
    } else {
      for (let i = 0; i < bytes.length; i += 1) bytes[i] = Math.floor(Math.random() * 256);
    }
    return "HBT-" + Array.from(bytes, byte => byte.toString(16).padStart(2, "0")).join("").toUpperCase();
  }

  function safeText(value, maxLength = 42) {
    return String(value ?? "").replace(/[<>]/g, "").trim().slice(0, maxLength);
  }

  async function sendN8nTestEvent(payload) {
    try {
      const response = await fetch(N8N_TEST_WEBHOOK_URL, {
        method: "POST",
        mode: "cors",
        credentials: "omit",
        cache: "no-store",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (!response.ok) return { ok: false };
      return { ok: true };
    } catch {
      return { ok: false };
    }
  }

  function createVisitEventId() {
    if (window.crypto?.randomUUID) return "VIS-" + window.crypto.randomUUID();
    const bytes = new Uint8Array(16);
    if (window.crypto?.getRandomValues) {
      window.crypto.getRandomValues(bytes);
    } else {
      for (let i = 0; i < bytes.length; i += 1) bytes[i] = Math.floor(Math.random() * 256);
    }
    return "VIS-" + Array.from(bytes, byte => byte.toString(16).padStart(2, "0")).join("");
  }

  // Landing page: preview the restaurant name locally.
  const restaurantCustomizer = document.querySelector("#restaurant-customizer");
  const restaurantNameInput = document.querySelector("#restaurant-name");
  const sampleRestaurantName = document.querySelector("#sample-restaurant-name");

  if (restaurantCustomizer && restaurantNameInput && sampleRestaurantName) {
    restaurantCustomizer.addEventListener("submit", event => {
      event.preventDefault();
      const enteredName = safeText(restaurantNameInput.value, 42);
      sampleRestaurantName.textContent = enteredName || "Votre restaurant";
      sampleRestaurantName.classList.remove("name-updated");
      requestAnimationFrame(() => sampleRestaurantName.classList.add("name-updated"));
    });
  }

  // Customer demo: create a local profile and its QR payload.
  const signupForm = document.querySelector("#signup-form");
  if (signupForm) {
    const formMessage = document.querySelector("#form-message");
    const generatedCard = document.querySelector("#generated-card");
    const signupPanel = document.querySelector("#signup-panel");
    const qrContainer = document.querySelector("#generated-qr");
    let latestPayload = "";

    signupForm.addEventListener("submit", event => {
      event.preventDefault();
      const firstName = safeText(document.querySelector("#first-name")?.value, 36);
      const email = safeText(document.querySelector("#email")?.value, 80).toLowerCase();
      const phone = safeText(document.querySelector("#whatsapp-phone")?.value, 16).replace(/\s+/g, "");
      const whatsappFollowupConsent = Boolean(document.querySelector("#whatsapp-followup-consent")?.checked);
      const whatsappMarketingConsent = Boolean(document.querySelector("#whatsapp-marketing-consent")?.checked);

      formMessage.hidden = true;
      if (firstName.length < 2) {
        formMessage.textContent = "Entre un prénom fictif d'au moins deux lettres.";
        formMessage.hidden = false;
        return;
      }
      if (!/^[^\s@]+@example\.com$/.test(email)) {
        formMessage.textContent = "Pour cette démonstration, utilise uniquement une adresse e-mail fictive se terminant par @example.com.";
        formMessage.hidden = false;
        return;
      }
      if (phone !== "+32000000000") {
        formMessage.textContent = "Pour cette démonstration, saisis uniquement le numéro fictif +32000000000. N'utilise pas de vrai numéro.";
        formMessage.hidden = false;
        return;
      }
      if (typeof window.QRCode !== "function") {
        formMessage.textContent = "Le générateur QR n'a pas pu être chargé. Vérifie ta connexion Internet et actualise la page.";
        formMessage.hidden = false;
        return;
      }

      // Reuse the existing demo profile when this browser already knows the same email.
      // This keeps its QR identifier stable and prevents a repeat signup from resetting visits.
      const storedClients = readStore(CLIENT_STORE, []);
      const clients = Array.isArray(storedClients) ? storedClients : [];
      const existingIndex = clients.findIndex(item =>
        String(item?.email || "").trim().toLowerCase() === email
      );
      const existingClient = existingIndex >= 0 ? clients[existingIndex] : null;
      const now = new Date().toISOString();
      const client = existingClient
        ? {
            ...existingClient,
            name: firstName,
            email,
            phone,
            // Existing profiles change consent only through the dedicated consent_update panel.
            whatsappFollowupConsent: Boolean(existingClient.whatsappFollowupConsent),
            whatsappMarketingConsent: Boolean(existingClient.whatsappMarketingConsent),
            updatedAt: now
          }
        : {
            id: createDemoId(),
            name: firstName,
            email,
            phone,
            whatsappFollowupConsent,
            whatsappMarketingConsent,
            createdAt: now
          };
      if (existingIndex >= 0) {
        clients[existingIndex] = client;
      } else {
        clients.push(client);
      }
      const saved = writeStore(CLIENT_STORE, clients.slice(-50));

      // The QR contains only a demo identifier and a fictional first name. Never put phone numbers or consent details in a QR.
      latestPayload = JSON.stringify({
        app: "les-habitues-demo",
        version: 1,
        id: client.id,
        name: client.name
      });

      qrContainer.replaceChildren();
      new window.QRCode(qrContainer, {
        text: latestPayload,
        width: 220,
        height: 220,
        colorDark: "#25231f",
        colorLight: "#fffaf0",
        correctLevel: window.QRCode.CorrectLevel.M
      });

      document.querySelector("#generated-name").textContent = firstName;
      document.querySelector("#generated-id").textContent = "IDENTIFIANT " + client.id;
      generatedCard.hidden = false;
      signupPanel.hidden = true;
      document.querySelector("#copy-message").hidden = true;

      if (!saved) {
        document.querySelector("#copy-message").textContent = "Le QR est créé, mais le navigateur ne permet pas de conserver l'historique local. Tu peux quand même scanner ce code.";
        document.querySelector("#copy-message").hidden = false;
      } else {
        const syncFeedback = document.querySelector("#copy-message");
        syncFeedback.textContent = "QR créé. Transmission de l'inscription à n8n en mode test…";
        syncFeedback.hidden = false;
        sendN8nTestEvent({
          event_type: "signup",
          client_id: client.id,
          prenom: client.name,
          email: client.email,
          telephone_whatsapp: client.phone,
          // Legacy field kept temporarily so the current n8n demo remains compatible.
          consentement_whatsapp: client.whatsappFollowupConsent,
          consentement_suivi_whatsapp: client.whatsappFollowupConsent,
          consentement_marketing_whatsapp: client.whatsappMarketingConsent,
          date_consentement_suivi_whatsapp: client.whatsappFollowupConsent ? client.createdAt : "",
          date_consentement_marketing_whatsapp: client.whatsappMarketingConsent ? client.createdAt : "",
          desinscrit_suivi_whatsapp: false,
          desinscrit_marketing_whatsapp: false,
          date_retrait_suivi_whatsapp: "",
          date_retrait_marketing_whatsapp: "",
          source_consentement_whatsapp: "formulaire_inscription_demo",
          version_consentement_whatsapp: "2027-01-v1"
        }).then(result => {
          syncFeedback.textContent = result.ok
            ? (existingClient
                ? "Profil existant réutilisé. Ses visites et coupons sont conservés. Les consentements n'ont pas été modifiés ici : utilise la section « Gérer mes préférences WhatsApp » ci-dessous."
                : "Demande d'inscription transmise à n8n (mode test). Vérifie l'exécution dans l'éditeur.")
            : "QR créé localement, mais n8n n'est pas en écoute. Dans n8n, ouvre le Webhook et clique sur « Listen for test event », puis refais une inscription fictive.";
          syncFeedback.hidden = false;
        });
      }
    });

    document.querySelector("#copy-qr-payload")?.addEventListener("click", async () => {
      const feedback = document.querySelector("#copy-message");
      try {
        await navigator.clipboard.writeText(latestPayload);
        feedback.textContent = "Code copié. Tu peux le coller dans l'espace équipe pour tester sans deuxième téléphone.";
      } catch {
        feedback.textContent = "La copie automatique n'est pas disponible dans ce navigateur. Tu peux utiliser le QR affiché avec un autre téléphone.";
      }
      feedback.hidden = false;
    });

    document.querySelector("#print-card")?.addEventListener("click", () => window.print());

    document.querySelector("#new-demo-client")?.addEventListener("click", () => {
      generatedCard.hidden = true;
      signupPanel.hidden = false;
      signupForm.reset();
      document.querySelector("#first-name")?.focus();
    });
  }

  // Demo preference manager: profiles are local to this browser only.
  const preferencesLookupForm = document.querySelector("#preferences-lookup-form");
  if (preferencesLookupForm) {
    const preferencesEmail = document.querySelector("#preferences-email");
    const preferencesEditor = document.querySelector("#preferences-editor");
    const preferencesFeedback = document.querySelector("#preferences-feedback");
    const preferencesClientLabel = document.querySelector("#preferences-client-label");
    const followupCheckbox = document.querySelector("#preferences-followup-consent");
    const marketingCheckbox = document.querySelector("#preferences-marketing-consent");
    const savePreferencesButton = document.querySelector("#save-whatsapp-preferences");
    let selectedClientId = null;
    let loadedPreferences = null;

    function showPreferencesMessage(message, isError = false) {
      preferencesFeedback.textContent = message;
      preferencesFeedback.dataset.state = isError ? "error" : "success";
      preferencesFeedback.hidden = false;
    }

    function findLocalClientByEmail(email) {
      const clients = readStore(CLIENT_STORE, []);
      if (!Array.isArray(clients)) return null;
      return clients.find(client =>
        String(client?.email || "").trim().toLowerCase() === email
      ) || null;
    }

    preferencesLookupForm.addEventListener("submit", event => {
      event.preventDefault();
      preferencesFeedback.hidden = true;
      const email = safeText(preferencesEmail?.value, 80).toLowerCase();
      if (!/^[^\\s@]+@example\\.com$/.test(email)) {
        showPreferencesMessage("Saisis l'adresse fictive @example.com utilisée pour créer la carte sur cet appareil.", true);
        preferencesEditor.hidden = true;
        return;
      }

      const client = findLocalClientByEmail(email);
      if (!client) {
        selectedClientId = null;
        loadedPreferences = null;
        preferencesEditor.hidden = true;
        showPreferencesMessage("Aucun profil correspondant sur cet appareil. Cette démo ne synchronise pas les profils entre téléphones.", true);
        return;
      }

      selectedClientId = client.id;
      loadedPreferences = {
        followup: Boolean(client.whatsappFollowupConsent),
        marketing: Boolean(client.whatsappMarketingConsent)
      };
      preferencesClientLabel.textContent = "Préférences de " + safeText(client.name, 36) + " · " + safeText(client.email, 80);
      followupCheckbox.checked = loadedPreferences.followup;
      marketingCheckbox.checked = loadedPreferences.marketing;
      preferencesEditor.hidden = false;
      showPreferencesMessage("Profil local retrouvé. Tu peux modifier chaque autorisation séparément.");
    });

    savePreferencesButton?.addEventListener("click", async () => {
      if (!selectedClientId || !loadedPreferences) {
        showPreferencesMessage("Retrouve d'abord un profil sur cet appareil.", true);
        return;
      }

      const clients = readStore(CLIENT_STORE, []);
      if (!Array.isArray(clients)) {
        showPreferencesMessage("Le stockage local est indisponible.", true);
        return;
      }
      const index = clients.findIndex(client => client?.id === selectedClientId);
      if (index < 0) {
        showPreferencesMessage("Le profil local n'existe plus. Recherche-le à nouveau.", true);
        preferencesEditor.hidden = true;
        return;
      }

      const nextFollowup = Boolean(followupCheckbox.checked);
      const nextMarketing = Boolean(marketingCheckbox.checked);
      const payload = {
        event_type: "consent_update",
        client_id: selectedClientId
      };
      if (nextFollowup !== loadedPreferences.followup) {
        payload.consentement_suivi_whatsapp = nextFollowup;
      }
      if (nextMarketing !== loadedPreferences.marketing) {
        payload.consentement_marketing_whatsapp = nextMarketing;
      }

      if (!("consentement_suivi_whatsapp" in payload) && !("consentement_marketing_whatsapp" in payload)) {
        showPreferencesMessage("Aucun changement : les deux préférences sont déjà identiques.");
        return;
      }

      savePreferencesButton.disabled = true;
      savePreferencesButton.textContent = "Transmission en cours…";
      const result = await sendN8nTestEvent(payload);
      savePreferencesButton.disabled = false;
      savePreferencesButton.textContent = "Enregistrer mes préférences";

      if (!result.ok) {
        showPreferencesMessage("La demande n'a pas été transmise. Dans n8n, ouvre le Webhook de test et clique sur « Listen for test event », puis réessaie.", true);
        return;
      }

      clients[index] = {
        ...clients[index],
        whatsappFollowupConsent: nextFollowup,
        whatsappMarketingConsent: nextMarketing,
        updatedAt: new Date().toISOString()
      };
      const saved = writeStore(CLIENT_STORE, clients.slice(-50));
      loadedPreferences = {followup: nextFollowup, marketing: nextMarketing};
      showPreferencesMessage(
        saved
          ? "Demande consent_update transmise à n8n (mode test). Vérifie l'exécution dans l'éditeur pour confirmer l'écriture dans Google Sheets."
          : "Demande transmise à n8n, mais le navigateur n'a pas pu mettre à jour son profil local."
      );
    });
  }

  // Staff demo: a local, non-secure session and visit history.
  const staffLogin = document.querySelector("#staff-login");
  if (staffLogin) {
    document.body.classList.add("staff-login-screen");
    const workspace = document.querySelector("#staff-workspace");
    const workflowGrid = document.querySelector("#staff-workflow-grid");
    const loginForm = document.querySelector("#staff-login-form");
    const sessionLabel = document.querySelector("#session-label");
    const cameraStatus = document.querySelector("#camera-status");
    const video = document.querySelector("#staff-video");
    const startCameraButton = document.querySelector("#start-camera");
    const stopCameraButton = document.querySelector("#stop-camera");
    const pendingPanel = document.querySelector("#scan-pending");
    const emptyPanel = document.querySelector("#scan-empty");
    const confirmedPanel = document.querySelector("#scan-confirmed");
    const visitsList = document.querySelector("#visit-list");
    let staffSession = null;
    let pendingClient = null;
    let lastConfirmedClientId = null;
    let codeReader = null;
    let cameraControls = null;

    function getVisits() {
      const visits = readStore(VISIT_STORE, []);
      return Array.isArray(visits) ? visits : [];
    }

    function getRedemptions() {
      const redemptions = readStore(REDEMPTIONS_STORE, []);
      return Array.isArray(redemptions) ? redemptions : [];
    }

    function getClientVisitCount(clientId) {
      return getVisits().filter(visit => visit.id === clientId).length;
    }

    function getLastRedeemedVisitCount(clientId) {
      return getRedemptions()
        .filter(item => item.id === clientId)
        .reduce((highest, item) => Math.max(highest, Number(item.visitCount) || 0), 0);
    }

    function getLoyaltyState(clientId, extraVisits = 0) {
      const totalVisits = getClientVisitCount(clientId);
      const redeemedThrough = getLastRedeemedVisitCount(clientId);
      const cycleVisits = Math.max(0, totalVisits - redeemedThrough);
      const projectedCycleVisits = cycleVisits + extraVisits;
      return {
        totalVisits,
        cycleVisits,
        projectedCycleVisits,
        rewardAvailable: cycleVisits >= REWARD_THRESHOLD,
        rewardAfterNextVisit: projectedCycleVisits >= REWARD_THRESHOLD
      };
    }

    function updatePendingProgress(clientId) {
      const state = getLoyaltyState(clientId, 1);
      const shown = Math.min(state.projectedCycleVisits, REWARD_THRESHOLD);
      document.querySelector("#pending-visits").textContent = shown + " / " + REWARD_THRESHOLD + " passages après ce scan";
      document.querySelector("#pending-progress-bar").style.width = (shown / REWARD_THRESHOLD * 100) + "%";

      const note = document.querySelector("#pending-reward-note");
      if (state.rewardAvailable) {
        note.textContent = "Un avantage est déjà disponible pour ce client. Vérifie son utilisation.";
      } else if (state.rewardAfterNextVisit) {
        note.textContent = "Cette visite débloquera l'avantage de démonstration !";
      } else {
        const remaining = REWARD_THRESHOLD - state.projectedCycleVisits;
        note.textContent = "Encore " + remaining + (remaining > 1 ? " visites" : " visite") + " après celle-ci pour débloquer l'avantage.";
      }
    }

    function updateHistory() {
      const visits = getVisits().sort((a, b) => new Date(b.at) - new Date(a.at));
      const uniqueClients = new Set(visits.map(visit => visit.id));
      const rewardAvailableCount = [...uniqueClients].filter(id => getLoyaltyState(id).rewardAvailable).length;

      document.querySelector("#visit-count").textContent = visits.length + (visits.length > 1 ? " visites" : " visite");
      document.querySelector("#client-total").textContent = String(uniqueClients.size);
      document.querySelector("#visit-total").textContent = String(visits.length);
      document.querySelector("#reward-total").textContent = String(rewardAvailableCount);
      visitsList.replaceChildren();

      if (!visits.length) {
        const empty = document.createElement("p");
        empty.className = "empty-history";
        empty.textContent = "Aucune visite enregistrée pour le moment.";
        visitsList.append(empty);
        return;
      }

      visits.slice(0, 8).forEach(visit => {
        const row = document.createElement("div");
        row.className = "visit-row";
        const name = document.createElement("strong");
        name.textContent = visit.name;
        const id = document.createElement("span");
        id.textContent = visit.id;
        const date = document.createElement("time");
        date.dateTime = visit.at;
        date.textContent = new Intl.DateTimeFormat("fr-FR", { dateStyle: "short", timeStyle: "short" }).format(new Date(visit.at));
        row.append(name, id, date);
        visitsList.append(row);
      });
    }

    function showWorkspace(session) {
      staffSession = session;
      document.body.classList.remove("staff-login-screen");
      document.body.classList.add("staff-active");
      staffLogin.hidden = true;
      workspace.hidden = false;
      sessionLabel.innerHTML = '<span class="session-dot"></span> Service démo · ' + safeText(session.name, 36);
      document.querySelector("#staff-welcome").textContent = "Session de démonstration ouverte pour " + safeText(session.name, 36) + ".";
      updateHistory();
    }

    function restoreSession() {
      const session = readStore(SESSION_STORE, null);
      if (session && typeof session.expiresAt === "number" && session.expiresAt > Date.now()) {
        showWorkspace(session);
      } else if (session) {
        localStorage.removeItem(SESSION_STORE);
      }
    }

    loginForm?.addEventListener("submit", event => {
      event.preventDefault();
      const name = safeText(document.querySelector("#staff-name")?.value, 36);
      if (name.length < 2) return;
      const session = { name, expiresAt: Date.now() + SESSION_DURATION };
      if (!writeStore(SESSION_STORE, session)) {
        showMessage("Le stockage local est indisponible dans ce navigateur. La session de démonstration ne peut pas être gardée.", true);
        return;
      }
      showWorkspace(session);
    });

    function stopCamera() {
      try {
        cameraControls?.stop();
      } catch {
        // Camera may already be stopped.
      }
      cameraControls = null;
      if (video) {
        try { video.pause(); } catch {}
        video.srcObject = null;
      }
      startCameraButton.disabled = false;
      stopCameraButton.disabled = true;
      document.querySelector("#camera-placeholder").hidden = false;
    }

    function showMessage(message, isError = false) {
      cameraStatus.textContent = message;
      cameraStatus.classList.toggle("is-error", isError);
    }

    function handleQrPayload(rawValue) {
      let data;
      try {
        data = JSON.parse(rawValue);
      } catch {
        showMessage("Ce QR ne correspond pas à une carte Les Habitués de démonstration.", true);
        return;
      }

      if (
        data?.app !== "les-habitues-demo" ||
        data?.version !== 1 ||
        typeof data.id !== "string" ||
        !/^HBT-[A-F0-9]{16}$/.test(data.id) ||
        typeof data.name !== "string"
      ) {
        showMessage("QR non reconnu. Utilise un code généré depuis la page client de cette démo.", true);
        return;
      }

      pendingClient = { id: data.id, name: safeText(data.name, 36) };
      if (pendingClient.name.length < 2) {
        pendingClient = null;
        showMessage("Le nom contenu dans ce QR n'est pas valide.", true);
        return;
      }

      stopCamera();
      document.querySelector("#pending-name").textContent = pendingClient.name;
      document.querySelector("#pending-id").textContent = pendingClient.id;
      document.querySelector("#pending-avatar").textContent = pendingClient.name.charAt(0).toUpperCase();
      updatePendingProgress(pendingClient.id);
      emptyPanel.hidden = true;
      confirmedPanel.hidden = true;
      document.querySelector("#confirmed-reward").hidden = true;
      pendingPanel.hidden = false;
      workflowGrid.classList.add("is-validating");
      showMessage("QR démo reconnu. Vérifie le prénom avant de confirmer.");
      requestAnimationFrame(() => {
        workflowGrid.scrollIntoView({ behavior: "smooth", block: "start" });
        document.querySelector("#confirm-visit")?.focus({ preventScroll: true });
      });
    }

    async function startCamera() {
      if (!staffSession || staffSession.expiresAt <= Date.now()) {
        showMessage("La session de démonstration a expiré. Recharge la page pour recommencer.", true);
        return;
      }
      if (!navigator.mediaDevices?.getUserMedia) {
        showMessage("La caméra n'est pas disponible ici. Vérifie que tu utilises le site HTTPS, ou utilise le test par copier-coller.", true);
        return;
      }
      if (!window.ZXingBrowser?.BrowserQRCodeReader) {
        showMessage("Le lecteur QR n'a pas pu être chargé. Vérifie ta connexion Internet ou utilise le test par copier-coller.", true);
        return;
      }

      startCameraButton.disabled = true;
      stopCameraButton.disabled = false;
      document.querySelector("#camera-placeholder").hidden = true;
      showMessage("Demande d'accès à la caméra…");

      try {
        codeReader = new window.ZXingBrowser.BrowserQRCodeReader();
        const devices = await window.ZXingBrowser.BrowserCodeReader.listVideoInputDevices();
        const preferred = devices.find(device => /back|rear|environment|arrière|postérieure/i.test(device.label));
        const selectedDevice = preferred?.deviceId || devices[0]?.deviceId;
        cameraControls = await codeReader.decodeFromVideoDevice(selectedDevice, video, (result) => {
          if (result) handleQrPayload(result.getText());
        });
        showMessage("Caméra active. Place le QR code bien en face de l'objectif.");
      } catch (error) {
        stopCamera();
        const reason = error?.name === "NotAllowedError"
          ? "Autorisation caméra refusée. Autorise la caméra dans le navigateur puis réessaie."
          : "Impossible de démarrer la caméra sur cet appareil. Essaie le test par copier-coller.";
        showMessage(reason, true);
      }
    }

    startCameraButton?.addEventListener("click", startCamera);
    stopCameraButton?.addEventListener("click", () => {
      stopCamera();
      showMessage("Caméra arrêtée.");
    });

    document.querySelector("#manual-scan-button")?.addEventListener("click", () => {
      const raw = document.querySelector("#manual-qr-payload")?.value.trim();
      if (!raw) {
        showMessage("Colle d'abord le code de démonstration.", true);
        return;
      }
      handleQrPayload(raw);
    });

    document.querySelector("#confirm-visit")?.addEventListener("click", () => {
      if (!pendingClient || !staffSession) return;
      const visits = getVisits();
      const now = new Date();
      const recentDuplicate = visits.find(visit =>
        visit.id === pendingClient.id && (now.getTime() - new Date(visit.at).getTime()) < DUPLICATE_COOLDOWN
      );
      if (recentDuplicate) {
        showMessage("Une visite pour ce QR vient déjà d'être enregistrée. Attends quelques secondes avant de refaire un essai.", true);
        return;
      }

      const client = { ...pendingClient };
      const visitEventId = createVisitEventId();
      visits.push({
        id: client.id,
        name: client.name,
        at: now.toISOString(),
        staff: staffSession.name,
        eventId: visitEventId
      });
      if (!writeStore(VISIT_STORE, visits.slice(-200))) {
        showMessage("Le navigateur n'a pas pu enregistrer cette visite dans son stockage local.", true);
        return;
      }

      sendN8nTestEvent({
        event_type: "visit",
        client_id: client.id,
        event_id: visitEventId
      }).then(result => {
        showMessage(result.ok
          ? "Visite enregistrée localement. Événement transmis à n8n en mode test."
          : "Visite enregistrée localement, mais n8n n'est pas en écoute. Ouvre le Webhook dans n8n et clique sur « Listen for test event » pour synchroniser une prochaine visite fictive.",
          !result.ok
        );
      });

      const state = getLoyaltyState(client.id);
      lastConfirmedClientId = client.id;
      document.querySelector("#confirmed-copy").textContent =
        "Visite n° " + state.totalVisits + " enregistrée pour " + client.name + ". Progression : " +
        Math.min(state.cycleVisits, REWARD_THRESHOLD) + " / " + REWARD_THRESHOLD + " depuis le dernier avantage.";

      const rewardPanel = document.querySelector("#confirmed-reward");
      const rewardMessage = document.querySelector("#reward-redemption-message");
      const redeemButton = document.querySelector("#redeem-reward");
      rewardMessage.textContent = "";
      redeemButton.disabled = false;
      redeemButton.textContent = "Marquer l'avantage comme utilisé";
      rewardPanel.hidden = !state.rewardAvailable;

      pendingClient = null;
      pendingPanel.hidden = true;

      if (state.rewardAvailable) {
        confirmedPanel.hidden = false;
        showMessage("Visite enregistrée. Un avantage est disponible : vérifie son utilisation.");
        updateHistory();
        requestAnimationFrame(() => {
          workflowGrid.scrollIntoView({ behavior: "smooth", block: "start" });
          document.querySelector("#scan-next")?.focus({ preventScroll: true });
        });
        return;
      }

      // For ordinary visits, return directly to the scanner action.
      confirmedPanel.hidden = true;
      emptyPanel.hidden = false;
      workflowGrid.classList.remove("is-validating");
      lastConfirmedClientId = null;
      showMessage("Visite enregistrée pour " + client.name + ". Prêt pour le prochain client.");
      updateHistory();
      requestAnimationFrame(() => {
        startCameraButton.scrollIntoView({ behavior: "smooth", block: "center" });
        startCameraButton.focus({ preventScroll: true });
      });
    });

    document.querySelector("#redeem-reward")?.addEventListener("click", () => {
      if (!lastConfirmedClientId) {
        showMessage("Aucun client confirmé n'est actuellement sélectionné.", true);
        return;
      }

      const state = getLoyaltyState(lastConfirmedClientId);
      if (!state.rewardAvailable) {
        showMessage("Aucun avantage n'est actuellement disponible pour ce client.", true);
        return;
      }

      const redemptions = getRedemptions();
      redemptions.push({
        id: lastConfirmedClientId,
        visitCount: state.totalVisits,
        at: new Date().toISOString()
      });
      if (!writeStore(REDEMPTIONS_STORE, redemptions.slice(-200))) {
        showMessage("Le navigateur n'a pas pu enregistrer l'utilisation de l'avantage.", true);
        return;
      }

      const button = document.querySelector("#redeem-reward");
      button.disabled = true;
      button.textContent = "Avantage utilisé ✓";
      document.querySelector("#reward-redemption-message").textContent =
        "Utilisation marquée dans cette démo. Les 5 prochaines visites prépareront le prochain avantage.";
      showMessage("Avantage de démonstration marqué comme utilisé.");
      updateHistory();
    });

    document.querySelector("#cancel-pending")?.addEventListener("click", () => {
      pendingClient = null;
      pendingPanel.hidden = true;
      emptyPanel.hidden = false;
      workflowGrid.classList.remove("is-validating");
      showMessage("Scan annulé. Aucun passage n'a été ajouté.");
      requestAnimationFrame(() => {
        startCameraButton.scrollIntoView({ behavior: "smooth", block: "center" });
        startCameraButton.focus({ preventScroll: true });
      });
    });

    document.querySelector("#scan-next")?.addEventListener("click", () => {
      confirmedPanel.hidden = true;
      emptyPanel.hidden = false;
      workflowGrid.classList.remove("is-validating");
      lastConfirmedClientId = null;
      showMessage("Prêt. Appuie sur « Scanner un nouveau client » pour lancer la caméra.");
      requestAnimationFrame(() => {
        startCameraButton.scrollIntoView({ behavior: "smooth", block: "center" });
        startCameraButton.focus({ preventScroll: true });
      });
    });

    document.querySelector("#staff-logout")?.addEventListener("click", () => {
      stopCamera();
      localStorage.removeItem(SESSION_STORE);
      staffSession = null;
      pendingClient = null;
      workspace.hidden = true;
      document.body.classList.remove("staff-active");
      document.body.classList.add("staff-login-screen");
      staffLogin.hidden = false;
      sessionLabel.innerHTML = '<span class="session-dot"></span> Pas encore de session';
      showMessage("Service de démonstration terminé.");
      loginForm.reset();
    });

    document.querySelector("#clear-visits")?.addEventListener("click", () => {
      if (!window.confirm("Effacer l'historique local de cette démonstration ?")) return;
      localStorage.removeItem(VISIT_STORE);
      localStorage.removeItem(REDEMPTIONS_STORE);
      updateHistory();
      showMessage("Historique local effacé.");
    });

    window.addEventListener("pagehide", stopCamera);
    restoreSession();
  }
})();
