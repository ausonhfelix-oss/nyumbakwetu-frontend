// script.js - NyumbaKwetu (Complete)
var API_URL = "https://nyumbakwetu-backend.vercel.app/api";

var locationInput = document.getElementById("location");
var houseTypeSelect = document.getElementById("houseType");
var priceSelect = document.getElementById("price");
var roomsSelect = document.getElementById("rooms");
var searchButton = document.querySelector(".search-button");
var propertyList = document.getElementById("orodhaYaNyumba") || document.querySelector(".property-list");


// ==========================================
// 0. SAFISHA AINA / LENGO LA NYUMBA
// ==========================================
function safishaAina(aina) {
  var val = (aina || "").toString().toLowerCase().trim();
  if (val.indexOf("apartment") !== -1 || val === "flat") return "apartments";
  if (val.indexOf("single") !== -1 || val.indexOf("chumba kimoja") !== -1) return "single";
  if (val.indexOf("hostel") !== -1 || val.indexOf("bweni") !== -1) return "hostel";
  if (val.indexOf("biashara") !== -1 || val.indexOf("fremu") !== -1 || val.indexOf("duka") !== -1 || val.indexOf("ofisi") !== -1) return "biashara";
  if (val.indexOf("viwanja") !== -1 || val.indexOf("kiwanja") !== -1 || val.indexOf("shamba") !== -1) return "viwanja";
  if (val.indexOf("kupanga") !== -1 || val.indexOf("kupangisha") !== -1 || val.indexOf("rent") !== -1) return "kupanga";
  if (val.indexOf("kuuza") !== -1 || val.indexOf("mauzo") !== -1 || val.indexOf("sale") !== -1) return "kuuza";
  return val;
}


// ==========================================
// 1. ONYESHA NYUMBA (NA SLIDESHOW)
// ==========================================
function onyeshaNyumba(nyumba) {
  if (!propertyList) return;

  var cards = propertyList.querySelectorAll(".property-card");
  for (var i = 0; i < cards.length; i++) {
    cards[i].remove();
  }

  if (!nyumba || nyumba.length === 0) {
    propertyList.innerHTML = '<p style="text-align:center;padding:40px;color:#888;width:100%;">Hakuna nyumba bado. Weka nyumba yako!</p>';
    return;
  }

  for (var j = 0; j < nyumba.length; j++) {
    var n = nyumba[j];
    var id = n["_id"] || n.id || ("nyumba-" + j);

    // Chukua picha zote
    var pichaZote = (n.picha && n.picha.length > 0) ? n.picha : ["Images/house1.jpg"];

    var lengo = safishaAina(n.lengo || "kupanga");
    var aina = safishaAina(n.aina || lengo);

    var tag = "KUPANGA";
    var tagClass = "property-tag";
    if (lengo === "kuuza") {
      tag = "KUUZA";
      tagClass = "property-tag sale";
    }

    var beiRaw = Number(n.bei || 0);
    var bei = "TZS " + beiRaw.toLocaleString();
    if (lengo !== "kuuza") {
      bei = bei + " / mwezi";
    }

    var parking = "";
    if (n.parking === "Ndio" || n.parking === "ndio" || n.parking === true) {
      parking = '<span><i class="fa-solid fa-car"></i> Parking</span>';
    }

    var badgeDalali = "";
    if (n.mmilikiAina === "dalali") {
      badgeDalali = '<span style="background:#f59e0b; color:#fff; padding:4px 8px; border-radius:4px; font-size:11px; margin-left:5px;">DALALI</span>';
    }

    var card = document.createElement("article");
    card.className = "property-card";
    card.id = id;
    card.setAttribute("data-type", aina);
    card.setAttribute("data-lengo", lengo);
    card.setAttribute("data-tag", tag.toLowerCase());
    card.setAttribute("data-price", beiRaw);
    card.setAttribute("data-rooms", n.vyumba || 0);
    card.setAttribute("data-location", (n.mkoa || "") + " " + (n.eneo || ""));

    card.onclick = (function(cardId) {
      return function() {
        window.location.href = "property-details.html?id=" + cardId;
      };
    })(id);

    // SLIDESHOW HTML
    var imagesJson = JSON.stringify(pichaZote).replace(/'/g, "&#39;");

    var slideshowHtml =
      '<div class="slideshow" data-current="0" data-images=\'' + imagesJson + '\'>' +
        '<img src="' + pichaZote[0] + '" class="slide-main" alt="' + (n.jina || "Nyumba") + '">' +
        '<div class="slide-counter">1 / ' + pichaZote.length + '</div>' +
        (pichaZote.length > 1 ?
          '<button class="slide-prev" onclick="event.stopPropagation(); badilishaPicha(this, -1)">&#9668;</button>' +
          '<button class="slide-next" onclick="event.stopPropagation(); badilishaPicha(this, 1)">&#9658;</button>'
          : '') +
        '<div class="slide-dots">' +
          pichaZote.map(function(p, i) {
            return '<span class="dot' + (i === 0 ? ' active' : '') + '" ' +
                   'onclick="event.stopPropagation(); nendaPicha(this, ' + i + ')"></span>';
          }).join('') +
        '</div>' +
      '</div>';

    var html = '';
    html += '<div class="property-image">';
    html += slideshowHtml;
    html += '<span class="' + tagClass + '">' + tag + '</span>';
    html += '<button class="favorite-btn" data-id="' + id + '" onclick="event.stopPropagation();">';
    html += '<i class="fa-regular fa-heart"></i>';
    html += '</button>';
    html += '</div>';

    html += '<div class="property-info">';
    html += '<h3>' + (n.jina || "Nyumba") + badgeDalali + '</h3>';
    html += '<p class="property-location">';
    html += '<i class="fa-solid fa-location-dot"></i> ' + (n.eneo || "") + ', ' + (n.mkoa || "");
    html += '</p>';
    html += '<strong class="property-price">' + bei + '</strong>';
    html += '<div class="property-details">';
    html += '<span><i class="fa-solid fa-bed"></i> ' + (n.vyumba || 0) + ' Vyumba</span>';
    html += '<span><i class="fa-solid fa-bath"></i> ' + (n.bafu || 0) + ' Bafu</span>';
    html += parking;
    html += '</div>';
    html += '</div>';

    card.innerHTML = html;
    propertyList.appendChild(card);
  }

  anzishaFavorites();
  filterProperties();
}


// ==========================================
// 2. CHUKUA NYUMBA KUTOKA API
// ==========================================
async function chukuaNyumba() {
  try {
    var response = await fetch(API_URL + "/properties");
    var data = await response.json();

    if (!data.nyumba || data.nyumba.length === 0) {
      if (propertyList) {
        propertyList.innerHTML = '<p style="text-align:center;padding:40px;color:#888;width:100%;">Hakuna nyumba bado. Weka nyumba yako!</p>';
      }
      return;
    }

    console.log("Nyumba zimepakiwa:", data.nyumba.length);
    onyeshaNyumba(data.nyumba);
  } catch (error) {
    console.error("Error:", error);
    if (propertyList) {
      propertyList.innerHTML = '<p style="color:red;padding:40px;">Imeshindikana kupata nyumba.</p>';
    }
  }
}


// ==========================================
// 3. FILTER PROPERTIES
// ==========================================
function filterProperties() {
  var location = (locationInput ? locationInput.value : "").toLowerCase().trim();
  var houseType = houseTypeSelect ? houseTypeSelect.value.toLowerCase().trim() : "";
  var maxPrice = priceSelect && priceSelect.value ? parseInt(priceSelect.value) : null;
  var rooms = roomsSelect && roomsSelect.value ? parseInt(roomsSelect.value) : null;

  var cards = document.querySelectorAll(".property-card");
  var zilizoonekana = 0;

  for (var i = 0; i < cards.length; i++) {
    var card = cards[i];
    var cardLocation = (card.getAttribute("data-location") || "").toLowerCase();
    var cardType = safishaAina(card.getAttribute("data-type") || "");
    var cardLengo = safishaAina(card.getAttribute("data-lengo") || "");
    var cardTag = safishaAina(card.getAttribute("data-tag") || "");
    var cardPrice = parseInt(card.getAttribute("data-price") || "0");
    var cardRooms = parseInt(card.getAttribute("data-rooms") || "0");

    var matchLocation = !location || cardLocation.indexOf(location) !== -1;

    var matchType = true;
    if (houseType) {
      if (houseType === "kupanga" || houseType === "kuuza") {
        matchType = (cardLengo === houseType) || (cardTag === houseType) || (cardType === houseType);
      } else {
        matchType = (cardType === houseType) || (cardLengo === houseType);
      }
    }

    var matchPrice = !maxPrice || cardPrice <= maxPrice;
    var matchRooms = !rooms || cardRooms >= rooms;

    if (matchLocation && matchType && matchPrice && matchRooms) {
      card.style.display = "";
      zilizoonekana++;
    } else {
      card.style.display = "none";
    }
  }

  var noResults = document.getElementById("noResultsMessage");
  if (zilizoonekana === 0 && cards.length > 0) {
    if (!noResults) {
      noResults = document.createElement("p");
      noResults.id = "noResultsMessage";
      noResults.style.cssText = "text-align:center;padding:30px;color:#888;width:100%;";
      noResults.textContent = "Hakuna nyumba inayolingana na kichujio hiki.";
      propertyList.appendChild(noResults);
    }
  } else if (noResults) {
    noResults.remove();
  }
}


// ==========================================
// 4. FAVORITES
// ==========================================
function pataFavorites() {
  var saved = localStorage.getItem("nyumbaFavorites");
  return saved ? JSON.parse(saved) : [];
}

function hifadhiFavorites(favorites) {
  localStorage.setItem("nyumbaFavorites", JSON.stringify(favorites));
}

function sasishaMoyo(button, isFavorited) {
  var icon = button.querySelector("i");
  if (!icon) return;
  if (isFavorited) {
    icon.classList.remove("fa-regular");
    icon.classList.add("fa-solid");
    button.classList.add("active");
  } else {
    icon.classList.remove("fa-solid");
    icon.classList.add("fa-regular");
    button.classList.remove("active");
  }
}

function bonyezaMoyo(event) {
  event.stopPropagation();
  event.preventDefault();
  var button = event.currentTarget;
  var id = button.getAttribute("data-id");
  if (!id) return;

  var favorites = pataFavorites();
  var index = favorites.indexOf(id);

  if (index === -1) {
    favorites.push(id);
    sasishaMoyo(button, true);
  } else {
    favorites.splice(index, 1);
    sasishaMoyo(button, false);
  }
  hifadhiFavorites(favorites);
}

function anzishaFavorites() {
  var favorites = pataFavorites();
  var buttons = document.querySelectorAll(".favorite-btn");
  for (var i = 0; i < buttons.length; i++) {
    var button = buttons[i];
    var id = button.getAttribute("data-id");
    var isFavorited = favorites.indexOf(id) !== -1;
    sasishaMoyo(button, isFavorited);
    button.addEventListener("click", bonyezaMoyo);
  }
}


// ==========================================
// 5. SLIDESHOW FUNCTIONS
// ==========================================
window.badilishaPicha = function(btn, direction) {
  var slideshow = btn.closest(".slideshow");
  if (!slideshow) return;
  var images = JSON.parse(slideshow.dataset.images);
  var current = parseInt(slideshow.dataset.current) || 0;

  var next = current + direction;
  if (next < 0) next = images.length - 1;
  if (next >= images.length) next = 0;

  slideshow.dataset.current = next;
  slideshow.querySelector(".slide-main").src = images[next];
  slideshow.querySelector(".slide-counter").textContent = (next + 1) + " / " + images.length;

  var dots = slideshow.querySelectorAll(".dot");
  dots.forEach(function(dot, i) {
    dot.classList.toggle("active", i === next);
  });
};

window.nendaPicha = function(dot, index) {
  var slideshow = dot.closest(".slideshow");
  if (!slideshow) return;
  var images = JSON.parse(slideshow.dataset.images);

  slideshow.dataset.current = index;
  slideshow.querySelector(".slide-main").src = images[index];
  slideshow.querySelector(".slide-counter").textContent = (index + 1) + " / " + images.length;

  var dots = slideshow.querySelectorAll(".dot");
  dots.forEach(function(d, i) {
    d.classList.toggle("active", i === index);
  });
};


// ==========================================
// 6. SEARCH & FILTER LISTENERS
// ==========================================
if (searchButton) {
  searchButton.addEventListener("click", function() {
    if (sehemuMaudhui) sehemuMaudhui.style.display = "none";
    if (sehemuNyumba) sehemuNyumba.style.display = "block";
    filterProperties();
    if (sehemuNyumba) sehemuNyumba.scrollIntoView({ behavior: "smooth" });
  });
}
if (locationInput) locationInput.addEventListener("input", filterProperties);
if (houseTypeSelect) houseTypeSelect.addEventListener("change", filterProperties);
if (priceSelect) priceSelect.addEventListener("change", filterProperties);
if (roomsSelect) roomsSelect.addEventListener("change", filterProperties);


// ==========================================
// 7. NAVIGATION: Akaunti (Header)
// ==========================================
document.addEventListener("DOMContentLoaded", function () {
  var headerAkaunti = document.getElementById("headerAkaunti");

  if (headerAkaunti) {
    headerAkaunti.addEventListener("click", function () {
      var mtumiajiStr = localStorage.getItem("mtumiaji");
      if (!mtumiajiStr) {
        window.location.href = "login.html";
        return;
      }
      var mtumiaji = JSON.parse(mtumiajiStr);
      if (mtumiaji.aina === "admin") {
        window.location.href = "admin-dashboard.html";
      } else if (mtumiaji.aina === "landlord") {
        window.location.href = "landlord-dashboard.html";
      } else {
        window.location.href = "tenant-dashboard.html";
      }
    });
  }
});


// ==========================================
// 8. NAVIGATION: Tafuta (Mobile)
// ==========================================
var navTafuta = document.getElementById("navTafuta");
if (navTafuta) {
  navTafuta.addEventListener("click", function (e) {
    e.preventDefault();
    var searchBox = document.querySelector(".search-box");
    if (searchBox) {
      searchBox.scrollIntoView({ behavior: "smooth" });
      if (locationInput) locationInput.focus();
    }
  });
}


// ==========================================
// 9. NAVIGATION: Zilizohifadhiwa (Mobile)
// ==========================================
var navZilizohifadhiwa = document.getElementById("navZilizohifadhiwa");
if (navZilizohifadhiwa) {
  navZilizohifadhiwa.addEventListener("click", function (e) {
    e.preventDefault();
    var mtumiajiStr = localStorage.getItem("mtumiaji");
    if (!mtumiajiStr) {
      window.location.href = "login.html";
      return;
    }
    window.location.href = "tenant-dashboard.html#zilizohifadhiwa";
  });
}


// ==========================================
// 10. NAVIGATION: Akaunti (Mobile)
// ==========================================
var navAkaunti = document.getElementById("navAkaunti");
if (navAkaunti) {
  navAkaunti.addEventListener("click", function (e) {
    e.preventDefault();
    var mtumiajiStr = localStorage.getItem("mtumiaji");
    if (!mtumiajiStr) {
      window.location.href = "login.html";
      return;
    }
    var mtumiaji = JSON.parse(mtumiajiStr);
    if (mtumiaji.aina === "admin") {
      window.location.href = "admin-dashboard.html";
    } else if (mtumiaji.aina === "landlord") {
      window.location.href = "landlord-dashboard.html";
    } else {
      window.location.href = "tenant-dashboard.html";
    }
  });
}


// ==========================================
// 11. NAVIGATION: Weka Nyumba (Mobile)
// ==========================================
var navWekaNyumba = document.querySelector(".mobile-bottom-nav .add-button");
if (navWekaNyumba) {
  navWekaNyumba.addEventListener("click", function (e) {
    var mtumiajiStr = localStorage.getItem("mtumiaji");
    if (!mtumiajiStr) {
      e.preventDefault();
      alert("Tafadhali ingia kwanza kuweka nyumba!");
      window.location.href = "login.html";
      return;
    }
    var mtumiaji = JSON.parse(mtumiajiStr);
    if (mtumiaji.aina === "tenant") {
      e.preventDefault();
      alert("Wewe ni Mpangaji. Samahani jisajili kama mpangishaji.");
      window.location.href = "login.html";
      return;
    }
  });
}


// ==========================================
// 12. MENU ZA JUU, AINA ZA NYUMBA NA MIJI (LIVE FILTER)
// ==========================================
var sehemuNyumba = document.getElementById("sehemuNyumba");
var kichwaNyumba = document.getElementById("kichwaNyumba");
var sehemuMaudhui = document.getElementById("sehemuMaudhui");
var kichwaMaudhui = document.getElementById("kichwaMaudhui");
var maudhuiYaNdani = document.getElementById("maudhuiYaNdani");

function wekaActiveNav(link) {
  var links = document.querySelectorAll(".desktop-nav a");
  links.forEach(function (a) { a.classList.remove("active"); });
  if (link) link.classList.add("active");
}

function onyeshaMaudhui(title, htmlContent) {
  if (sehemuNyumba) sehemuNyumba.style.display = "none";
  if (sehemuMaudhui) {
    sehemuMaudhui.style.display = "block";
    if (kichwaMaudhui) kichwaMaudhui.textContent = title;
    if (maudhuiYaNdani) maudhuiYaNdani.innerHTML = htmlContent;
    sehemuMaudhui.scrollIntoView({ behavior: "smooth" });
  }
}

function onyeshaKundiLaNyumba(filterValue, link) {
  if (sehemuMaudhui) sehemuMaudhui.style.display = "none";
  if (sehemuNyumba) sehemuNyumba.style.display = "block";

  // Reset vichujio vingine ili nyumba zote za kundi hilo zionekane
  if (locationInput) locationInput.value = "";
  if (priceSelect) priceSelect.value = "";
  if (roomsSelect) roomsSelect.value = "";
  if (houseTypeSelect) houseTypeSelect.value = filterValue || "";

  filterProperties();

  if (kichwaNyumba) {
    if (filterValue === "kupanga") kichwaNyumba.textContent = "NYUMBA ZA KUPANGA";
    else if (filterValue === "kuuza") kichwaNyumba.textContent = "NYUMBA ZA KUUZA";
    else if (filterValue === "apartments") kichwaNyumba.textContent = "APARTMENTS";
    else if (filterValue === "single") kichwaNyumba.textContent = "SINGLE ROOMS";
    else if (filterValue === "hostel") kichwaNyumba.textContent = "HOSTEL";
    else if (filterValue === "biashara") kichwaNyumba.textContent = "MAJENGO YA BIASHARA";
    else if (filterValue === "viwanja") kichwaNyumba.textContent = "VIWANJA";
    else kichwaNyumba.textContent = "NYUMBA ZINAZOPENDWA";
  }

  wekaActiveNav(link);
  if (sehemuNyumba) sehemuNyumba.scrollIntoView({ behavior: "smooth" });
}

document.addEventListener("DOMContentLoaded", function () {

  // 1. Menu za juu (Desktop Nav)
  var navLinks = document.querySelectorAll(".desktop-nav a");
  navLinks.forEach(function (link) {
    link.addEventListener("click", function (e) {
      e.preventDefault();
      var filter = this.getAttribute("data-filter");

      if (filter === "nyumbani" || !filter) {
        if (locationInput) locationInput.value = "";
        if (houseTypeSelect) houseTypeSelect.value = "";
        if (priceSelect) priceSelect.value = "";
        if (roomsSelect) roomsSelect.value = "";
        if (sehemuMaudhui) sehemuMaudhui.style.display = "none";
        if (sehemuNyumba) sehemuNyumba.style.display = "block";
        if (kichwaNyumba) kichwaNyumba.textContent = "NYUMBA ZINAZOPENDWA";
        filterProperties();
        wekaActiveNav(this);
        window.scrollTo({ top: 0, behavior: "smooth" });
      } 
      else if (filter === "kupanga" || filter === "kuuza") {
        onyeshaKundiLaNyumba(filter, this);
      } 
      else if (filter === "mawakala") {
        wekaActiveNav(this);
        onyeshaMaudhui(
          "MAWAKALA WETU",
          '<div style="display:flex;flex-wrap:wrap;gap:20px;">' +
            '<div style="flex:1;min-width:250px;background:#f8fafc;padding:20px;border-radius:12px;border:1px solid #e2e8f0;">' +
              '<h3 style="margin-bottom:8px;color:#1a5c2e;"><i class="fa-solid fa-user-tie"></i> Mawakala wa Kuaminika</h3>' +
              '<p>Ukiwa na nyumba ya kupanga au ya kuuza, wasiliana na mawakala wetu waliohakikiwa katika mikoa mbalimbali. Nyumba zilizowekwa na mawakala zina alama ya <strong>DALALI</strong> kwenye kadi zao.</p>' +
            '</div>' +
            '<div style="flex:1;min-width:250px;background:#f8fafc;padding:20px;border-radius:12px;border:1px solid #e2e8f0;">' +
              '<h3 style="margin-bottom:8px;color:#1a5c2e;"><i class="fa-solid fa-handshake"></i> Jiunge kama Dalali</h3>' +
              '<p>Kama wewe ni dalali au wakala wa nyumba, jisajili kwenye akaunti yako na uanze kuweka nyumba zako ili kufikia wateja wengi zaidi kote Tanzania.</p>' +
            '</div>' +
          '</div>'
        );
      } 
      else if (filter === "kuhusu") {
        wekaActiveNav(this);
        onyeshaMaudhui(
          "KUHUSU SISI",
          '<p><strong>NyumbaKwetu</strong> ni jukwaa la kisasa la kutafuta nyumba za kupanga, nyumba za kuuza, apartments, hostel, majengo ya biashara na viwanja Tanzania.</p>' +
          '<p>Dhamira yetu ni kuunganisha wamiliki wa nyumba, mawakala na wapangaji au wanunuzi kwa njia rahisi, salama na ya kuaminika. Nyumba bora, maisha bora.</p>'
        );
      } 
      else if (filter === "wasiliana") {
        wekaActiveNav(this);
        onyeshaMaudhui(
          "WASILIANA NASI",
          '<p><i class="fa-solid fa-phone" style="color:#1a5c2e;"></i> <strong>Simu:</strong> +255 700 000 000</p>' +
          '<p><i class="fa-brands fa-whatsapp" style="color:#1a5c2e;"></i> <strong>WhatsApp:</strong> +255 700 000 000</p>' +
          '<p><i class="fa-solid fa-envelope" style="color:#1a5c2e;"></i> <strong>Barua pepe:</strong> info@nyumbakwetu.co.tz</p>' +
          '<p><i class="fa-solid fa-location-dot" style="color:#1a5c2e;"></i> <strong>Ofisi:</strong> Dodoma, Tanzania</p>'
        );
      } 
      else {
        onyeshaKundiLaNyumba(filter, this);
      }
    });
  });

  // 2. AINA ZA NYUMBA (Kadi 7)
  var typeCards = document.querySelectorAll(".type-card");
  typeCards.forEach(function (card) {
    var filter = card.getAttribute("data-filter");
    card.style.cursor = "pointer";
    card.addEventListener("click", function () {
      if (filter === "kupanga" || filter === "kuuza") {
        var navLink = document.querySelector('.desktop-nav a[data-filter="' + filter + '"]');
        onyeshaKundiLaNyumba(filter, navLink);
      } else {
        onyeshaKundiLaNyumba(filter, null);
      }
    });
  });

  // 3. ONA ZOTE (AINA ZA NYUMBA & NYUMBA ZINAZOPENDWA)
  var onaZoteAina = document.getElementById("onaZoteAina");
  var viewAllProperties = document.getElementById("viewAllProperties");

  function rudishaNyumbaZote(e) {
    if (e) e.preventDefault();
    if (locationInput) locationInput.value = "";
    if (houseTypeSelect) houseTypeSelect.value = "";
    if (priceSelect) priceSelect.value = "";
    if (roomsSelect) roomsSelect.value = "";
    if (sehemuMaudhui) sehemuMaudhui.style.display = "none";
    if (sehemuNyumba) sehemuNyumba.style.display = "block";
    if (kichwaNyumba) kichwaNyumba.textContent = "NYUMBA ZOTE";
    filterProperties();
    wekaActiveNav(null);
    if (sehemuNyumba) sehemuNyumba.scrollIntoView({ behavior: "smooth" });
  }

  if (onaZoteAina) onaZoteAina.addEventListener("click", rudishaNyumbaZote);
  if (viewAllProperties) viewAllProperties.addEventListener("click", rudishaNyumbaZote);

  // 4. MIJI MAARUFU
  var citySpans = document.querySelectorAll(".popular-cities span");
  citySpans.forEach(function (span) {
    span.style.cursor = "pointer";
    span.addEventListener("click", function () {
      if (locationInput) locationInput.value = this.textContent.trim();
      if (sehemuMaudhui) sehemuMaudhui.style.display = "none";
      if (sehemuNyumba) sehemuNyumba.style.display = "block";
      filterProperties();
      if (sehemuNyumba) sehemuNyumba.scrollIntoView({ behavior: "smooth" });
    });
  });

  // Pakia nyumba kwanza
  chukuaNyumba();
});


// ==========================================
// 13. APPLICATION CACHE (SERVICE WORKER)
// ==========================================
if ('serviceWorker' in navigator) {
  window.addEventListener('load', function() {
    navigator.serviceWorker.register('/service-worker.js')
      .then(function(registration) {
        console.log('Service Worker imesajiliwa vizuri');
      })
      .catch(function(error) {
        console.log('Service Worker imeshindikana:', error);
      });
  });
}