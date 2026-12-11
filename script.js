/* =========================================
   THE ROYAL FANTASY PALI
   Product Gallery + Lightbox
   ========================================= */

// GitHub repository details
const GITHUB_OWNER = "YOUR_GITHUB_USERNAME";
const GITHUB_REPO = "YOUR_REPOSITORY_NAME";
const GITHUB_BRANCH = "main";

// Product images folder
const PRODUCTS_FOLDER = "assets/products";

// Supported image formats
const IMAGE_EXTENSIONS = [
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
  ".gif"
];

const galleryGrid = document.getElementById("gallery-grid");

const lightbox = document.getElementById("lightbox");
const lightboxImage = document.getElementById("lightbox-image");
const lightboxCaption = document.getElementById("lightbox-caption");

const lightboxClose = document.getElementById("lightbox-close");
const lightboxPrev = document.getElementById("lightbox-prev");
const lightboxNext = document.getElementById("lightbox-next");

let products = [];
let currentImageIndex = 0;


// Convert filename into readable product name
function getProductName(filename) {
  return filename
    .replace(/\.[^/.]+$/, "")
    .replace(/[_-]+/g, " ")
    .trim();
}


// Check image extension
function isImageFile(filename) {
  const lowerName = filename.toLowerCase();

  return IMAGE_EXTENSIONS.some(extension =>
    lowerName.endsWith(extension)
  );
}


// Show loading message
function showLoading() {
  if (!galleryGrid) return;

  galleryGrid.textContent = "Loading products...";
}


// Show error message
function showGalleryError(message) {
  if (!galleryGrid) return;

  galleryGrid.textContent = message;
}


// Load images from GitHub
async function loadProducts() {
  if (!galleryGrid) return;

  showLoading();

  const apiURL =
    `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}/contents/${PRODUCTS_FOLDER}?ref=${GITHUB_BRANCH}`;

  try {
    const response = await fetch(apiURL);

    if (!response.ok) {
      throw new Error(`GitHub API error: ${response.status}`);
    }

    const files = await response.json();

    if (!Array.isArray(files)) {
      throw new Error("Invalid products folder response.");
    }

    products = files
      .filter(file =>
        file.type === "file" &&
        isImageFile(file.name) &&
        file.download_url
      )
      .sort((a, b) =>
        a.name.localeCompare(b.name, undefined, {
          numeric: true,
          sensitivity: "base"
        })
      )
      .map(file => ({
        name: getProductName(file.name),
        filename: file.name,
        image: file.download_url
      }));

    renderProducts();

  } catch (error) {
    console.error("Product loading failed:", error);

    showGalleryError(
      "Products load nahi ho paaye. Please try again later."
    );
  }
}


// Display all products
function renderProducts() {
  if (!galleryGrid) return;

  galleryGrid.replaceChildren();

  if (products.length === 0) {
    showGalleryError("Abhi products available nahi hain.");
    return;
  }

  products.forEach((product, index) => {
    const card = document.createElement("div");
    card.className = "product-card";

    const image = document.createElement("img");
    image.src = product.image;
    image.alt = product.name;
    image.loading = "lazy";
    image.decoding = "async";

    const name = document.createElement("h3");
    name.textContent = product.name;

    card.append(image, name);

    card.addEventListener("click", () => {
      openLightbox(index);
    });

    galleryGrid.appendChild(card);
  });
}


// Open full-screen image
function openLightbox(index) {
  if (!lightbox || products.length === 0) return;

  currentImageIndex = index;
  updateLightbox();

  lightbox.classList.add("active");
  lightbox.setAttribute("aria-hidden", "false");

  document.body.style.overflow = "hidden";
}


// Update lightbox image
function updateLightbox() {
  const product = products[currentImageIndex];

  if (!product) return;

  lightboxImage.src = product.image;
  lightboxImage.alt = product.name;

  lightboxCaption.textContent = product.name;
}


// Previous image
function showPreviousImage() {
  if (products.length === 0) return;

  currentImageIndex =
    (currentImageIndex - 1 + products.length) % products.length;

  updateLightbox();
}


// Next image
function showNextImage() {
  if (products.length === 0) return;

  currentImageIndex =
    (currentImageIndex + 1) % products.length;

  updateLightbox();
}


// Close lightbox
function closeLightbox() {
  if (!lightbox) return;

  lightbox.classList.remove("active");
  lightbox.setAttribute("aria-hidden", "true");

  document.body.style.overflow = "";

  lightboxImage.src = "";
}


// Button events
lightboxClose?.addEventListener("click", closeLightbox);
lightboxPrev?.addEventListener("click", showPreviousImage);
lightboxNext?.addEventListener("click", showNextImage);


// Close when clicking outside the image
lightbox?.addEventListener("click", event => {
  if (event.target === lightbox) {
    closeLightbox();
  }
});


// Keyboard controls
document.addEventListener("keydown", event => {
  if (!lightbox?.classList.contains("active")) return;

  if (event.key === "Escape") {
    closeLightbox();
  }

  if (event.key === "ArrowLeft") {
    showPreviousImage();
  }

  if (event.key === "ArrowRight") {
    showNextImage();
  }
});


// Mobile swipe support
let touchStartX = 0;
let touchEndX = 0;

lightboxImage?.addEventListener("touchstart", event => {
  touchStartX = event.changedTouches[0].screenX;
}, { passive: true });

lightboxImage?.addEventListener("touchend", event => {
  touchEndX = event.changedTouches[0].screenX;

  const difference = touchEndX - touchStartX;

  if (Math.abs(difference) < 50) return;

  if (difference > 0) {
    showPreviousImage();
  } else {
    showNextImage();
  }
}, { passive: true });


// =========================================
// BOOKING FORM → WHATSAPP
// =========================================

const bookingForm = document.getElementById("booking-form");

bookingForm?.addEventListener("submit", event => {
  event.preventDefault();

  if (!bookingForm.reportValidity()) return;

  const formData = new FormData(bookingForm);

  const fields = [
    ["Customer Name", "name"],
    ["Mobile Number", "mobile"],
    ["Order Category", "category"],
    ["Cake / Product Name", "cakeName"],
    ["Cake Weight", "weight"],
    ["Flavour", "flavour"],
    ["Quantity", "quantity"],
    ["Name on Cake", "cakeText"],
    ["Delivery Option", "delivery"],
    ["Required Date", "date"],
    ["Required Time", "time"],
    ["Address", "address"],
    ["Special Instructions", "instructions"]
  ];

  let message = "Hello The Royal Fantasy Pali! 🎂\n";
  message += "I would like to place an order.\n\n";

  fields.forEach(([label, key]) => {
    const value = formData.get(key);

    if (value && String(value).trim()) {
      message += `${label}: ${String(value).trim()}\n`;
    }
  });

  message += "\nPlease confirm my order and availability. Thank you!";

  const whatsappURL =
    "https://wa.me/918058826582?text=" +
    encodeURIComponent(message);

  window.open(whatsappURL, "_blank", "noopener,noreferrer");
});


// Start gallery
loadProducts();
