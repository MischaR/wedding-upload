/* Guest pages: EN/ES/DE copy, gallery picker, video shortcut.
   <body data-brand="rit"> (invite links) layers Rohleder IT copy over the wedding strings. */
(function () {
  var BRAND = (document.body && document.body.getAttribute("data-brand")) || "wedding";

  var RIT = {
    en: {
      docTitle: "Upload — Rohleder IT",
      title: "Upload photos & videos",
      lead: "Add your photos and videos to the shared album. No account needed.",
      record: "Record a video",
      or: "Or",
      hint: "Large videos are fine. Keep this page open until all uploads show as saved.",
      pwLabel: "Password",
      pwPrompt: "This upload link is protected. Enter the password you received.",
      album: "Album",
      expires: "Valid until",
      inactive: "This upload link is no longer active."
    },
    es: {
      docTitle: "Subir archivos — Rohleder IT",
      title: "Subir fotos y videos",
      lead: "Agregue sus fotos y videos al álbum compartido. No necesita una cuenta.",
      record: "Grabar un video",
      or: "O",
      hint: "También puede subir videos grandes. Deje esta página abierta hasta que todo aparezca como guardado.",
      pwLabel: "Contraseña",
      pwPrompt: "Este enlace está protegido. Ingrese la contraseña que recibió.",
      album: "Álbum",
      expires: "Válido hasta el",
      inactive: "Este enlace ya no está activo."
    },
    de: {
      docTitle: "Hochladen — Rohleder IT",
      title: "Fotos & Videos hochladen",
      lead: "Füge deine Fotos und Videos zum geteilten Album hinzu. Kein Konto nötig.",
      record: "Video aufnehmen",
      or: "Oder",
      hint: "Auch große Videos funktionieren. Lass diese Seite offen, bis alles als gespeichert angezeigt wird.",
      pwLabel: "Passwort",
      pwPrompt: "Dieser Upload-Link ist geschützt. Gib das Passwort ein, das du bekommen hast.",
      album: "Album",
      expires: "Gültig bis",
      inactive: "Dieser Upload-Link ist nicht mehr aktiv."
    }
  };

  var STRINGS = {
    en: {
      htmlLang: "en",
      kicker: "We're getting married",
      names: "Angie & Mischa",
      meta: "December 19 2026 · Bogotá, Colombia",
      lead: "Tell us about funny, exciting events that happened during the wedding or just leave us a message!",
      copy: "Please also upload all of your photos and videos here.",
      drop: "Drop photos or videos here",
      pick: "Choose photos & videos",
      record: "Leave a video message",
      hint: "No account needed. Choose files from your phone, or record a short video.",
      thanks: "We would be very happy about every memory you share.",
      uploaded: "Uploaded",
      of: "files",
      clear: "Clear finished",
      pwPrompt: "This link is protected. Enter the password to continue.",
      pwUnlock: "Continue",
      pwEmpty: "Please enter the password.",
      pwBad: "That password is not correct.",
      pwNetwork: "Could not check the password. Please try again.",
      pwOk: "Thank you. You can upload now.",
      queued: "Waiting",
      sending: "Sending",
      checking: "Checking",
      uploading: "Uploading",
      done: "Saved",
      duplicate: "Already uploaded",
      error: "Could not upload"
    },
    es: {
      htmlLang: "es-CO",
      kicker: "Nos casamos",
      names: "Angie & Mischa",
      meta: "19 de diciembre de 2026 · Bogotá, Colombia",
      lead: "Compártenos los momentos divertidos y emocionantes que viviste en la boda, o simplemente déjanos un mensaje.",
      copy: "Sube también aquí todas las fotos y videos.",
      drop: "Arrastra tus fotos o videos aquí",
      pick: "Elige fotos y videos",
      record: "Dejar un mensaje en video",
      hint: "No necesitas una cuenta. Elige los archivos de tu celular o graba un video corto.",
      thanks: "Nos haría muy felices que nos compartan cada recuerdo.",
      uploaded: "Subidos",
      of: "archivos",
      clear: "Quitar los finalizados",
      pwPrompt: "Este enlace está protegido. Ingrese la contraseña para continuar.",
      pwUnlock: "Continuar",
      pwEmpty: "Ingrese la contraseña.",
      pwBad: "La contraseña no es correcta.",
      pwNetwork: "No se pudo verificar la contraseña. Inténtelo de nuevo.",
      pwOk: "Gracias. Ya puede subir los archivos.",
      queued: "En espera",
      sending: "Enviando",
      checking: "Verificando",
      uploading: "Subiendo",
      done: "Guardado",
      duplicate: "Ya se había subido",
      error: "No se pudo subir"
    },
    de: {
      htmlLang: "de",
      kicker: "Wir heiraten",
      names: "Angie & Mischa",
      meta: "19. Dezember 2026 · Bogotá, Kolumbien",
      lead: "Erzählt uns von lustigen, aufregenden Momenten während der Hochzeit oder hinterlasst uns einfach eine Nachricht!",
      copy: "Ladet auch alle eure Fotos und Videos hier hoch.",
      drop: "Fotos oder Videos hier ablegen",
      pick: "Fotos & Videos auswählen",
      record: "Videonachricht hinterlassen",
      hint: "Kein Konto nötig. Wählt Dateien vom Handy, oder nehmt ein kurzes Video auf.",
      thanks: "Wir würden uns über jede Erinnerung sehr freuen.",
      uploaded: "Hochgeladen",
      of: "Dateien",
      clear: "Fertige ausblenden",
      pwPrompt: "Dieser Link ist geschützt. Bitte das Passwort eingeben.",
      pwUnlock: "Weiter",
      pwEmpty: "Bitte das Passwort eingeben.",
      pwBad: "Dieses Passwort stimmt nicht.",
      pwNetwork: "Das Passwort konnte nicht geprüft werden. Bitte nochmal versuchen.",
      pwOk: "Danke. Du kannst jetzt hochladen.",
      queued: "Wartet",
      sending: "Wird gesendet",
      checking: "Wird geprüft",
      uploading: "Wird hochgeladen",
      done: "Gespeichert",
      duplicate: "Schon vorhanden",
      error: "Upload fehlgeschlagen"
    }
  };

  var current = "en";
  var langListeners = [];

  function detectLang() {
    try {
      var saved = localStorage.getItem("wedding_drop_lang");
      if (saved && STRINGS[saved]) return saved;
    } catch (e) {}
    var nav = (navigator.language || navigator.userLanguage || "en").toLowerCase();
    if (nav.indexOf("de") === 0) return "de";
    if (nav.indexOf("es") === 0) return "es";
    return "en";
  }

  function t(key) {
    if (BRAND === "rit") {
      var o = RIT[current][key] || RIT.en[key];
      if (o) return o;
    }
    return STRINGS[current][key] || STRINGS.en[key] || key;
  }

  function applyCopy() {
    document.documentElement.lang = t("htmlLang");
    document.documentElement.classList.toggle("dark", BRAND === "rit");
    if (BRAND === "rit") document.title = t("docTitle");
    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      el.textContent = t(el.getAttribute("data-i18n"));
    });
    document.querySelectorAll(".lang-bar button").forEach(function (btn) {
      btn.setAttribute("aria-pressed", btn.getAttribute("data-lang") === current ? "true" : "false");
    });
    refreshSummary();
    translateStatuses();
    langListeners.forEach(function (fn) { try { fn(current); } catch (e) {} });
  }

  function setLang(lang) {
    if (!STRINGS[lang]) return;
    current = lang;
    try { localStorage.setItem("wedding_drop_lang", lang); } catch (e) {}
    applyCopy();
  }

  function prepareInputs() {
    var fi = document.getElementById("fileInput");
    if (fi) {
      fi.removeAttribute("capture");
      fi.setAttribute("accept", "image/*,video/*");
      fi.setAttribute("multiple", "multiple");
    }
    var record = document.getElementById("btnRecordVideo");
    var recInput = document.getElementById("videoMessageInput");
    if (record && recInput) {
      record.onclick = function (e) {
        if (e) e.stopPropagation();
        try { recInput.value = ""; } catch (err) {}
        recInput.click();
      };
      recInput.addEventListener("change", function () {
        var files = Array.from(recInput.files || []);
        files.forEach(function (file) {
          if (typeof addItem === "function") addItem(file);
        });
        if (typeof render === "function") render();
        if (typeof runQueue === "function") runQueue();
        setTimeout(function () { try { recInput.value = ""; } catch (e) {} }, 500);
      });
    }
    var pick = document.getElementById("btnMobilePick");
    if (pick && fi) {
      pick.onclick = function (e) {
        if (e) e.stopPropagation();
        try { fi.value = ""; } catch (err) {}
        fi.click();
      };
    }
  }

  function translateStatuses() {
    document.querySelectorAll(".upload-item__status").forEach(function (el) {
      var raw = (el.textContent || "").trim().toLowerCase();
      if (STRINGS[current][raw]) el.textContent = t(raw);
    });
    document.querySelectorAll(".upload-item__msg").forEach(function (el) {
      var raw = (el.textContent || "").toLowerCase();
      if (raw.indexOf("sending") === 0) el.textContent = t("sending") + "…";
      else if (raw.indexOf("uploading") === 0) el.textContent = t("uploading") + "…";
      else if (raw.indexOf("waiting for server") === 0) el.textContent = t("checking") + "…";
      else if (raw.indexOf("processing") === 0) el.textContent = t("checking") + "…";
    });
  }

  function refreshSummary() {
    var panel = document.getElementById("uploadPanel");
    var done = document.getElementById("countDone");
    var dup = document.getElementById("countDup");
    var items = document.getElementById("items");
    var label = document.getElementById("uploadedLabel");
    if (!panel || !items) return;
    var hasItems = items.children.length > 0;
    panel.classList.toggle("is-empty", !hasItems);
    if (label && done) {
      var n = parseInt(done.textContent || "0", 10) + parseInt((dup && dup.textContent) || "0", 10);
      label.textContent = t("uploaded") + ": " + n + " " + t("of");
    }
  }

  function watchUploads() {
    var items = document.getElementById("items");
    if (!items) return;
    var obs = new MutationObserver(function () {
      translateStatuses();
      refreshSummary();
    });
    obs.observe(items, { childList: true, subtree: true, characterData: true });
    ["countDone", "countDup", "countQueued", "countUploading", "countErr"].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) obs.observe(el, { childList: true, characterData: true });
    });
  }

  function wireLang() {
    document.querySelectorAll(".lang-bar button").forEach(function (btn) {
      btn.addEventListener("click", function () {
        setLang(btn.getAttribute("data-lang"));
      });
    });
  }

  function boot() {
    current = detectLang();
    prepareInputs();
    wireLang();
    watchUploads();
    applyCopy();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }

  window.__wedding = {
    t: t,
    setLang: setLang,
    onLang: function (fn) { langListeners.push(fn); }
  };
})();
