// ================= Menu Manager =================
const MenuManager = (() => {
  let menus = Storage.load("menus");

  const saveMenus = () => Storage.save("menus", menus);

  const addMenu = (menu) => {
    menus.push(menu);
    saveMenus();
    renderMenus();
  };

  const updateMenu = (index, newMenu) => {
    menus[index] = newMenu;
    saveMenus();
    renderMenus();
  };

  const deleteMenu = (index) => {
    menus.splice(index, 1);
    saveMenus();
    renderMenus();
  };

  const renderMenus = () => {
    const container = document.querySelector(".menu-list");
    if (!container) return;
    container.innerHTML = "";
    menus.forEach((menu, idx) => {
      const div = document.createElement("div");
      div.className = "menu-item card";
      div.innerHTML = `
        <div>${menu.name}</div>
        <div class="small muted">${menu.category || ""}</div>
        <div>
          <button class="btn" onclick="MenuManager.edit(${idx})">Edit</button>
          <button class="btn danger" onclick="MenuManager.delete(${idx})">Delete</button>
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
// Import Menus CSV
document.getElementById("importMenuCSV").addEventListener("click", () => {
  const file = document.getElementById("menuCSV").files[0];
  if (!file) return alert("Select a CSV file!");
  const reader = new FileReader();
  reader.onload = e => {
    const lines = e.target.result.trim().split("\n");
    lines.forEach(line => {
      const [name, category] = line.split(",");
      MenuManager.add({ name, category });
    });
  };
  reader.readAsText(file);
});

// Export Menus CSV
document.getElementById("exportMenuCSV").addEventListener("click", () => {
  const menus = Storage.load("menus");
  let csv = "name,category\n" + menus.map(m => `${m.name},${m.category}`).join("\n");
  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "menu_items.csv";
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
// ================= Drag & Drop Menu =================
function enableDragAndDrop() {
  const list = document.querySelector(".menu-list");
  let dragSrcEl = null;

  function handleDragStart(e) {
    dragSrcEl = this;
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/html', this.innerHTML);
    this.classList.add('dragging');
  }

  function handleDragOver(e) {
    if (e.preventDefault) e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    return false;
  }

  function handleDragEnter() {
    this.classList.add('over');
  }

  function handleDragLeave() {
    this.classList.remove('over');
  }

  function handleDrop(e) {
    if (e.stopPropagation) e.stopPropagation();
    if (dragSrcEl !== this) {
      // Swap innerHTML
      const temp = this.innerHTML;
      this.innerHTML = dragSrcEl.innerHTML;
      dragSrcEl.innerHTML = temp;

      // Update storage order
      const menus = Storage.load("menus");
      const draggedIndex = Array.from(list.children).indexOf(dragSrcEl);
      const droppedIndex = Array.from(list.children).indexOf(this);
      const [movedItem] = menus.splice(draggedIndex, 1);
      menus.splice(droppedIndex, 0, movedItem);
      Storage.save("menus", menus);
    }
    return false;
  }

  function handleDragEnd() {
    this.classList.remove('dragging');
    list.querySelectorAll(".menu-item").forEach(item => item.classList.remove('over'));
  }

  list.querySelectorAll(".menu-item").forEach(item => {
    item.setAttribute('draggable', 'true');
    item.addEventListener('dragstart', handleDragStart, false);
    item.addEventListener('dragenter', handleDragEnter, false);
    item.addEventListener('dragover', handleDragOver, false);
    item.addEventListener('dragleave', handleDragLeave, false);
    item.addEventListener('drop', handleDrop, false);
    item.addEventListener('dragend', handleDragEnd, false);
  });
}

// Call drag & drop after rendering menus
const originalRender = MenuManager.render;
MenuManager.render = () => {
  originalRender();
  enableDragAndDrop();
};

  return {
    add: addMenu,
    edit: (idx) => {
      const name = prompt("Enter new menu name", menus[idx].name);
      if (name) updateMenu(idx, { ...menus[idx], name });
    },
    delete: deleteMenu,
    render: renderMenus,
  };
})();
