// ================= Admin Manager =================
const AdminManager = (() => {
  let hotels = Storage.load("hotels");

  const saveHotels = () => Storage.save("hotels", hotels);

  const addHotel = (hotel) => {
    hotels.push(hotel);
    saveHotels();
    renderHotels();
  };

  const updateHotel = (index, newHotel) => {
    hotels[index] = newHotel;
    saveHotels();
    renderHotels();
  };

  const deleteHotel = (index) => {
    hotels.splice(index, 1);
    saveHotels();
    renderHotels();
  };

  const toggleActive = (index) => {
    hotels[index].active = !hotels[index].active;
    saveHotels();
    renderHotels();
  };

  const renderHotels = () => {
    const container = document.querySelector(".hotel-list");
    if (!container) return;
    container.innerHTML = "";
    hotels.forEach((hotel, idx) => {
      const div = document.createElement("div");
      div.className = "hotel card";
      div.innerHTML = `
        <div class="avatar">${hotel.name.charAt(0).toUpperCase()}</div>
        <div class="info">
          <div>${hotel.name}</div>
          <div class="small muted">${hotel.location}</div>
        </div>
        <div class="actions">
          <div class="switch ${hotel.active ? "on" : ""}" onclick="AdminManager.toggle(${idx})">
            <div class="knob"></div>
          </div>
          <button class="btn" onclick="AdminManager.edit(${idx})">Edit</button>
          <button class="btn danger" onclick="AdminManager.delete(${idx})">Delete</button>
        </div>
      `;
      container.appendChild(div);
    });
  };
  // Hotel Search
document.getElementById("searchHotel").addEventListener("input", (e) => {
  const term = e.target.value.toLowerCase();
  document.querySelectorAll(".hotel").forEach(h => {
    h.style.display = h.querySelector(".info div").innerText.toLowerCase().includes(term) ? "" : "none";
  });
});

// Menu Search
document.getElementById("searchMenu").addEventListener("input", (e) => {
  const term = e.target.value.toLowerCase();
  document.querySelectorAll(".menu-item").forEach(m => {
    m.style.display = m.querySelector("div").innerText.toLowerCase().includes(term) ? "" : "none";
  });
});

// ================= CSV Import / Export =================
function parseCSV(file, callback) {
  const reader = new FileReader();
  reader.onload = e => {
    const text = e.target.result;
    const lines = text.trim().split("\n");
    const result = lines.map(line => {
      const [name, location, active] = line.split(",");
      return { name, location, active: active === "true" };
    });
    callback(result);
  };
  reader.readAsText(file);
}

// Import Hotels CSV
document.getElementById("importHotelCSV").addEventListener("click", () => {
  const file = document.getElementById("hotelCSV").files[0];
  if (!file) return alert("Select a CSV file!");
  parseCSV(file, data => {
    data.forEach(h => AdminManager.add(h));
  });
});

// Export Hotels CSV
document.getElementById("exportHotelCSV").addEventListener("click", () => {
  const hotels = Storage.load("hotels");
  let csv = "name,location,active\n" + hotels.map(h => `${h.name},${h.location},${h.active}`).join("\n");
  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "restaurants.csv";
  a.click();
  URL.revokeObjectURL(url);
});
let editHotelIndex = null;

AdminManager.edit = (idx) => {
  editHotelIndex = idx;
  const hotel = Storage.load("hotels")[idx];
  document.getElementById("editHotelName").value = hotel.name;
  document.getElementById("editHotelLocation").value = hotel.location;
  document.getElementById("hotelModalBackdrop").classList.add("show");
};

document.getElementById("cancelHotelBtn").addEventListener("click", () => {
  document.getElementById("hotelModalBackdrop").classList.remove("show");
});

document.getElementById("saveHotelBtn").addEventListener("click", () => {
  const name = document.getElementById("editHotelName").value.trim();
  const location = document.getElementById("editHotelLocation").value.trim();
  if(name && location){
    const hotels = Storage.load("hotels");
    hotels[editHotelIndex] = { ...hotels[editHotelIndex], name, location };
    Storage.save("hotels", hotels);
    AdminManager.render();
    document.getElementById("hotelModalBackdrop").classList.remove("show");
  }
});

  return {
    add: addHotel,
    edit: (idx) => {
      const name = prompt("Enter hotel name", hotels[idx].name);
      const location = prompt("Enter hotel location", hotels[idx].location);
      if (name && location) updateHotel(idx, { ...hotels[idx], name, location });
    },
    delete: deleteHotel,
    toggle: toggleActive,
    render: renderHotels,
  };
})();
