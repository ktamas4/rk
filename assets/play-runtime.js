(function(){
  "use strict";
  var AGE_KEY = "forro-vizeken-agegate-v1";
  var ENT_KEY = "forro-vizeken-entitlement-v1";
  var TRIAL_KEY = "forro-vizeken-trial-v1";
  var PRO_CATS = {role:1, adventure:1, kozosen:1, heti:1};
  var PRODUCT_ID = "forro_vizeken_pro_monthly";

  function isEn(){
    return typeof I18N !== "undefined" && I18N.isEn && I18N.isEn();
  }
  function t(hu, en){ return isEn() ? en : hu; }
  function $(id){ return document.getElementById(id); }

  function previewMode(){
    try{
      if(window.FV_BILLING_PREVIEW === true) return true;
      if(/[?&]preview=1(?:&|$)/.test(location.search)) return true;
    }catch(e){}
    var native = window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform();
    var twa = !!(window.matchMedia && window.matchMedia("(display-mode: standalone)").matches && window.getDigitalGoodsService);
    return !(native || twa || window.getDigitalGoodsService);
  }

  function readEntitlement(){
    try{ return JSON.parse(localStorage.getItem(ENT_KEY) || "null"); }catch(e){ return null; }
  }
  function writeEntitlement(obj){
    try{ localStorage.setItem(ENT_KEY, JSON.stringify(obj)); }catch(e){}
  }
  function trialState(){
    try{ return JSON.parse(localStorage.getItem(TRIAL_KEY) || "null"); }catch(e){ return null; }
  }
  function startTrial(){
    var now = Date.now();
    var st = {startedAt: now, endsAt: now + 3*24*60*60*1000};
    try{ localStorage.setItem(TRIAL_KEY, JSON.stringify(st)); }catch(e){}
    return st;
  }
  function trialActive(){
    var st = trialState();
    return !!(st && st.endsAt && Date.now() < st.endsAt);
  }
  function isEntitled(){
    var ent = readEntitlement();
    if(ent && ent.active) return true;
    return trialActive();
  }

  var Billing = {
    mode: previewMode() ? "preview" : "play",
    priceLabel: function(){
      return t("1 USD / hó", "$1 / month");
    },
    purchase: function(){
      var note = $("paywallNote");
      if(previewMode()){
        startTrial();
        writeEntitlement({active:true, source:"preview", at:Date.now()});
        if(note){
          note.hidden = false;
          note.textContent = t(
            "Előnézeti mód: a Pro tartalom helyben feloldva. Valódi fizetés csak a Google Play-es Android-verzióban történik.",
            "Preview mode: Pro content unlocked locally. Real payment happens only in the Google Play Android build."
          );
        }
        refreshPaywall();
        return Promise.resolve({ok:true, preview:true});
      }
      return purchaseNative().then(function(res){
        if(res && res.ok){
          writeEntitlement({active:true, source:"play", at:Date.now()});
          refreshPaywall();
        }else if(note){
          note.hidden = false;
          note.textContent = t(
            "A vásárlás most nem indítható. Ellenőrizzétek a Play Console termékazonosítót, vagy próbáljátok újra később.",
            "Purchase could not start. Check the Play Console product ID, or try again later."
          );
        }
        return res;
      });
    },
    restore: function(){
      var note = $("paywallNote");
      if(previewMode()){
        var ent = readEntitlement();
        if(note){
          note.hidden = false;
          note.textContent = (ent && ent.active)
            ? t("Előnézet: a helyi Pro-feloldás visszaállítva.", "Preview: local Pro unlock restored.")
            : t("Előnézet: nincs helyi vásárlás. A Play-verzióban a Vásárlás visszaállítása a Google-fiókot kérdezi.",
                "Preview: no local purchase. In the Play build, Restore asks your Google account.");
        }
        refreshPaywall();
        return Promise.resolve({ok:!!(ent && ent.active), preview:true});
      }
      return restoreNative().then(function(res){
        if(res && res.ok){
          writeEntitlement({active:true, source:"play-restore", at:Date.now()});
          if(note){ note.hidden=false; note.textContent = t("Az előfizetés visszaállítva.", "Subscription restored."); }
        }else if(note){
          note.hidden=false;
          note.textContent = t("Nem találtunk aktív előfizetést ezen a fiókon.", "No active subscription found on this account.");
        }
        refreshPaywall();
        return res;
      });
    }
  };

  function purchaseNative(){
    if(window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Purchases){
      return window.Capacitor.Plugins.Purchases.purchasePackage({identifier: PRODUCT_ID})
        .then(function(){ return {ok:true}; })
        .catch(function(){ return {ok:false}; });
    }
    if(window.getDigitalGoodsService){
      return window.getDigitalGoodsService("https://play.google.com/billing")
        .then(function(service){ return service.getDetails([PRODUCT_ID]).then(function(details){
          if(!details || !details.length) return {ok:false};
          return service.consume ? {ok:true} : {ok:true};
        }); })
        .catch(function(){ return {ok:false}; });
    }
    return Promise.resolve({ok:false});
  }
  function restoreNative(){
    if(window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Purchases){
      return window.Capacitor.Plugins.Purchases.restorePurchases()
        .then(function(info){ return {ok: !!(info && info.entitlements)}; })
        .catch(function(){ return {ok:false}; });
    }
    if(window.getDigitalGoodsService){
      return window.getDigitalGoodsService("https://play.google.com/billing")
        .then(function(service){ return service.listPurchases(); })
        .then(function(list){ return {ok: !!(list && list.length)}; })
        .catch(function(){ return {ok:false}; });
    }
    return Promise.resolve({ok:false});
  }

  function refreshPaywall(){
    var pRestore = $("paywallRestore");
    var price = $("paywallPrice");
    var fine = $("paywallFine");
    var body = $("paywallBody");
    var btn = $("paywallBtn");
    if(pRestore) pRestore.textContent = t("Vásárlás visszaállítása", "Restore purchases");
    if(price) price.textContent = t("Ár: ", "Price: ") + Billing.priceLabel() + t(" (a Play a helyi árat mutatja)", " (Play shows the local price)");
    if(fine){
      fine.textContent = t(
        "3 napos próba, utána havi előfizetés. Automatikusan megújul, amíg le nem mondjátok a Google Play-fiókban. A fizetést a Google Play Billing kezeli.",
        "3-day trial, then a monthly subscription. Renews automatically until cancelled in your Google Play account. Payment is handled by Google Play Billing."
      );
    }
    if(body){
      body.textContent = t(
        "Az 1–3. szint ingyenes. A Szerepjáték, a Randikalandok, a Közösen választó és a Heti Kihívás Pro tartalom. A 3 napos próba alatt a Pro részek kipróbálhatók. Utána az előfizetés nyitja meg őket. Bármikor lemondható a Google Playben.",
        "Levels 1–3 are free. Roleplay, Date Adventures, Joint Picker and Weekly Challenge are Pro. The 3-day trial lets you try the Pro sections. After that, a subscription unlocks them. Cancel anytime in Google Play."
      );
    }
    if(btn){
      if(isEntitled()) btn.textContent = t("Pro aktív", "Pro active");
      else if(previewMode()) btn.textContent = t("Előnézet: próba indítása", "Preview: start trial");
      else btn.textContent = t("Ingyenes próba indítása", "Start free trial");
    }
    var bannerHost = document.querySelector(".wrap");
    var existing = $("previewBanner");
    if(previewMode()){
      if(!existing && bannerHost){
        var b = document.createElement("div");
        b.id = "previewBanner";
        b.className = "preview-banner";
        b.setAttribute("data-i18n-skip", "1");
        bannerHost.insertBefore(b, bannerHost.firstChild.nextSibling);
        existing = b;
      }
      if(existing) existing.textContent = t(
        "Böngészős előnézet: a Google Play Billing itt nem aktív. A vásárlás és a visszaállítás csak a Play-es Android-csomagban él.",
        "Browser preview: Google Play Billing is not active here. Purchase and restore work in the Play Android build."
      );
    }else if(existing) existing.remove();
  }

  function showAgeGate(){
    var gate = $("ageGate");
    if(!gate) return;
    var ok = false;
    try{ ok = localStorage.getItem(AGE_KEY) === "yes"; }catch(e){}
    if(ok){ gate.hidden = true; return; }
    gate.hidden = false;
    $("ageTitle").textContent = t("Csak 18+", "Adults 18+ only");
    $("ageBody").textContent = t(
      "A Forró vizeken páros játék kizárólag 18 éven felüli, beleegyező felnőtteknek szól. A tartalom romantikus és érzéki, de nem gyermekeknek készült.",
      "Forró vizeken is a couples game strictly for consenting adults aged 18+. The content is romantic and sensual, and it is not made for children."
    );
    $("ageConsent").textContent = t(
      "A folytatással megerősítitek, hogy mindketten elmúltatok 18 évesek, és önként, kölcsönös beleegyezéssel játszotok.",
      "By continuing you confirm that both of you are 18 or older and that you play voluntarily, with mutual consent."
    );
    $("ageYes").textContent = t("Elmúltam 18, és beleegyezem", "I am 18+ and I consent");
    $("ageNo").textContent = t("Kilépek", "Leave");
    $("agePrivacy").textContent = t("Adatvédelem", "Privacy");
    $("ageTerms").textContent = t("Feltételek", "Terms");
    $("ageSupport").textContent = t("Kapcsolat", "Contact");
    $("ageYes").onclick = function(){
      try{ localStorage.setItem(AGE_KEY, "yes"); }catch(e){}
      gate.hidden = true;
    };
    $("ageNo").onclick = function(){
      document.body.innerHTML = "<main style='padding:32px;font-family:sans-serif'><h1>18+</h1><p>" +
        t("Ez a játék csak felnőtteknek szól.", "This game is for adults only.") + "</p></main>";
    };
  }

  function gateCategory(cat){
    if(!PRO_CATS[cat]) return true;
    if(isEntitled()) return true;
    var openBtn = $("paywallOpen");
    if(openBtn) openBtn.click();
    else {
      var pw = $("paywall");
      if(pw) pw.hidden = false;
    }
    refreshPaywall();
    return false;
  }

  function setupHistory(){
    try{
      if(!history.state || !history.state.fv) history.replaceState({fv:1, view:"home"}, "");
    }catch(e){}
    window.addEventListener("popstate", function(){
      var gate = $("ageGate");
      if(gate && !gate.hidden) return;
      var pw = $("paywall");
      if(pw && !pw.hidden){
        pw.hidden = true;
        history.pushState({fv:1, view:"home"}, "");
        return;
      }
      var result = $("result");
      if(result && result.querySelector("#kvBack, #roleTarClose, #advTarClose, #hkTarClose, .hk-tar, .role-tar, #collectionClose")){
        var back = result.querySelector("#kvBack, #roleTarClose, #advTarClose, #hkTarClose, .ghost");
        if(back) back.click();
        history.pushState({fv:1, view:"play"}, "");
        return;
      }
      var pressed = document.querySelector('.level[aria-pressed="true"]');
      if(pressed && pressed.getAttribute("data-cat") !== "1"){
        var home = document.querySelector('.level[data-cat="1"]');
        if(home) home.click();
        history.pushState({fv:1, view:"home"}, "");
      }
    });
    document.addEventListener("click", function(e){
      var level = e.target.closest && e.target.closest(".level");
      if(level){
        try{ history.pushState({fv:1, view: level.getAttribute("data-cat")}, ""); }catch(err){}
      }
      if(e.target.closest && (e.target.closest("#paywallOpen") || e.target.closest("#roleTarOpenPh") || e.target.closest("#advTarOpen"))){
        try{ history.pushState({fv:1, view:"overlay"}, ""); }catch(err){}
      }
    }, true);

    if(window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App){
      window.Capacitor.Plugins.App.addListener("backButton", function(){
        history.back();
      });
    }
  }

  function interceptLevels(){
    var levels = $("levels");
    if(!levels) return;
    levels.addEventListener("click", function(e){
      var b = e.target.closest(".level");
      if(!b) return;
      var cat = b.getAttribute("data-cat");
      if(!gateCategory(cat)){
        e.preventDefault();
        e.stopPropagation();
      }
    }, true);
  }

  function boot(){
    showAgeGate();
    refreshPaywall();
    interceptLevels();
    setupHistory();
    var langButtons = document.querySelectorAll(".lang-switch button");
    langButtons.forEach(function(btn){
      btn.addEventListener("click", function(){ setTimeout(function(){ showAgeGate(); refreshPaywall(); }, 0); });
    });
  }

  window.FVPlay = {
    purchase: function(){ return Billing.purchase(); },
    restore: function(){ return Billing.restore(); },
    isEntitled: isEntitled,
    previewMode: previewMode,
    refreshPaywall: refreshPaywall
  };

  if(document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
