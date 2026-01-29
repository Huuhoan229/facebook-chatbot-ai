// Tab Management
function switchTab(tabName) {
  // Hide all tabs
  document.querySelectorAll('.tab-pane').forEach(pane => {
    pane.classList.remove('active');
  });
  
  // Remove active from all buttons
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.classList.remove('active');
  });
  
  // Show selected tab
  document.getElementById(tabName + '-tab').classList.add('active');
  event.target.classList.add('active');
  
  // Load data for specific tabs
  if (tabName === 'products') loadProducts();
  if (tabName === 'gifts') loadGifts();
  if (tabName === 'gallery') loadGallery();
  if (tabName === 'ai-config') loadAIConfig();
  if (tabName === 'billing') loadBilling();
  if (tabName === 'training') loadTrainingPrompt();
  if (tabName === 'settings') loadSettings();
}

// ============ TRAINING AI ============
async function loadTrainingPrompt() {
  try {
    const response = await fetch('/api/config');
    const config = await response.json();
    document.getElementById('trainingPrompt').value = config.training_prompt || '';
  } catch (error) {
    console.error('Error loading training prompt:', error);
  }
}

async function saveTrainingPrompt() {
  const prompt = document.getElementById('trainingPrompt').value;
  
  try {
    const response = await fetch('/api/config', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ training_prompt: prompt })
    });
    
    if (response.ok) {
      alert('Đã lưu training prompt!');
    }
  } catch (error) {
    console.error('Error saving training prompt:', error);
    alert('Lỗi khi lưu!');
  }
}

// ============ PRODUCTS ============
let products = [];
let gifts = [];

async function loadProducts() {
  try {
    const response = await fetch('/api/products');
    products = await response.json();
    renderProducts();
  } catch (error) {
    console.error('Error loading products:', error);
  }
}

function renderProducts() {
  const tbody = document.getElementById('productsTableBody');
  tbody.innerHTML = '';
  
  products.forEach(product => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>
        ${product.cover_image 
          ? `<img src="${product.cover_image}" style="width:50px;height:50px;object-fit:cover;border-radius:4px;">` 
          : '<div style="width:50px;height:50px;background:#e2e8f0;border-radius:4px;"></div>'}
      </td>
      <td>${product.name}</td>
      <td>${product.price.toLocaleString('vi-VN')} VNĐ</td>
      <td>
        ${product.freeship 
          ? '<span class="status-badge success">Có</span>' 
          : '<span class="status-badge">Không</span>'}
      </td>
      <td>${product.gifts || 'Không có'}</td>
      <td>
        <button onclick="editProduct(${product.id})" class="btn btn-sm btn-info">
          <i class="fas fa-edit"></i>
        </button>
        <button onclick="deleteProduct(${product.id})" class="btn btn-sm btn-danger">
          <i class="fas fa-trash"></i>
        </button>
      </td>
    `;
    tbody.appendChild(row);
  });
}

async function openProductModal(productId = null) {
  // Load gifts for checkboxes
  await loadGifts();
  
  const modal = document.getElementById('productModal');
  const form = document.getElementById('productForm');
  
  // Populate gifts checkboxes
  const giftsContainer = document.getElementById('giftsCheckboxes');
  giftsContainer.innerHTML = '';
  
  gifts.forEach(gift => {
    const label = document.createElement('label');
    label.className = 'checkbox-label';
    label.innerHTML = `
      <input type="checkbox" name="gift" value="${gift.id}">
      <span>${gift.name}</span>
    `;
    giftsContainer.appendChild(label);
  });
  
  if (productId) {
    // Edit mode
    const product = products.find(p => p.id === productId);
    document.getElementById('productModalTitle').textContent = 'Sửa Sản Phẩm';
    document.getElementById('productId').value = product.id;
    document.getElementById('productName').value = product.name;
    document.getElementById('productPrice').value = product.price;
    document.getElementById('productDescription').value = product.description || '';
    document.getElementById('productFreeship').checked = product.freeship === 1;
    
    if (product.cover_image) {
      const preview = document.getElementById('productImagePreview');
      preview.src = product.cover_image;
      preview.style.display = 'block';
    }
    
    // Check selected gifts
    if (product.gifts) {
      const selectedGifts = product.gifts.split(',');
      document.querySelectorAll('input[name="gift"]').forEach(checkbox => {
        if (selectedGifts.includes(checkbox.value)) {
          checkbox.checked = true;
        }
      });
    }
  } else {
    // Add mode
    document.getElementById('productModalTitle').textContent = 'Thêm Sản Phẩm';
    form.reset();
    document.getElementById('productId').value = '';
    document.getElementById('productImagePreview').style.display = 'none';
  }
  
  modal.style.display = 'flex';
}

function closeProductModal() {
  document.getElementById('productModal').style.display = 'none';
}

// Preview image
document.getElementById('productCoverImage')?.addEventListener('change', function(e) {
  const file = e.target.files[0];
  if (file) {
    const reader = new FileReader();
    reader.onload = function(e) {
      const preview = document.getElementById('productImagePreview');
      preview.src = e.target.result;
      preview.style.display = 'block';
    };
    reader.readAsDataURL(file);
  }
});

document.getElementById('productForm')?.addEventListener('submit', async function(e) {
  e.preventDefault();
  
  const formData = new FormData();
  const productId = document.getElementById('productId').value;
  
  formData.append('name', document.getElementById('productName').value);
  formData.append('price', document.getElementById('productPrice').value);
  formData.append('description', document.getElementById('productDescription').value);
  formData.append('freeship', document.getElementById('productFreeship').checked ? '1' : '0');
  
  // Get selected gifts
  const selectedGifts = Array.from(document.querySelectorAll('input[name="gift"]:checked'))
    .map(cb => cb.value)
    .join(',');
  formData.append('gifts', selectedGifts);
  
  // Cover image
  const coverImageFile = document.getElementById('productCoverImage').files[0];
  if (coverImageFile) {
    formData.append('cover_image', coverImageFile);
  } else if (productId) {
    const product = products.find(p => p.id == productId);
    formData.append('existing_image', product.cover_image || '');
  }
  
  try {
    const url = productId ? `/api/products/${productId}` : '/api/products';
    const method = productId ? 'PUT' : 'POST';
    
    const response = await fetch(url, {
      method: method,
      body: formData
    });
    
    if (response.ok) {
      alert('Đã lưu sản phẩm!');
      closeProductModal();
      loadProducts();
    }
  } catch (error) {
    console.error('Error saving product:', error);
    alert('Lỗi khi lưu!');
  }
});

function editProduct(id) {
  openProductModal(id);
}

async function deleteProduct(id) {
  if (!confirm('Bạn có chắc muốn xóa sản phẩm này?')) return;
  
  try {
    const response = await fetch(`/api/products/${id}`, { method: 'DELETE' });
    if (response.ok) {
      alert('Đã xóa sản phẩm!');
      loadProducts();
    }
  } catch (error) {
    console.error('Error deleting product:', error);
    alert('Lỗi khi xóa!');
  }
}

// ============ GIFTS ============
async function loadGifts() {
  try {
    const response = await fetch('/api/gifts');
    gifts = await response.json();
    renderGifts();
  } catch (error) {
    console.error('Error loading gifts:', error);
  }
}

function renderGifts() {
  const tbody = document.getElementById('giftsTableBody');
  if (!tbody) return;
  
  tbody.innerHTML = '';
  
  gifts.forEach(gift => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>
        ${gift.image 
          ? `<img src="${gift.image}" style="width:50px;height:50px;object-fit:cover;border-radius:4px;">` 
          : '<div style="width:50px;height:50px;background:#e2e8f0;border-radius:4px;"></div>'}
      </td>
      <td>${gift.name}</td>
      <td>${gift.description || 'N/A'}</td>
      <td>
        <button onclick="deleteGift(${gift.id})" class="btn btn-sm btn-danger">
          <i class="fas fa-trash"></i>
        </button>
      </td>
    `;
    tbody.appendChild(row);
  });
}

function openGiftModal() {
  document.getElementById('giftModal').style.display = 'flex';
  document.getElementById('giftForm').reset();
}

function closeGiftModal() {
  document.getElementById('giftModal').style.display = 'none';
}

document.getElementById('giftForm')?.addEventListener('submit', async function(e) {
  e.preventDefault();
  
  const formData = new FormData();
  formData.append('name', document.getElementById('giftName').value);
  formData.append('description', document.getElementById('giftDescription').value);
  
  const imageFile = document.getElementById('giftImage').files[0];
  if (imageFile) {
    formData.append('image', imageFile);
  }
  
  try {
    const response = await fetch('/api/gifts', {
      method: 'POST',
      body: formData
    });
    
    if (response.ok) {
      alert('Đã thêm quà tặng!');
      closeGiftModal();
      loadGifts();
    }
  } catch (error) {
    console.error('Error saving gift:', error);
    alert('Lỗi khi lưu!');
  }
});

async function deleteGift(id) {
  if (!confirm('Bạn có chắc muốn xóa quà tặng này?')) return;
  
  try {
    const response = await fetch(`/api/gifts/${id}`, { method: 'DELETE' });
    if (response.ok) {
      alert('Đã xóa quà tặng!');
      loadGifts();
    }
  } catch (error) {
    console.error('Error deleting gift:', error);
    alert('Lỗi khi xóa!');
  }
}

// ============ GALLERY ============
async function loadGallery() {
  try {
    // Load products for dropdown
    if (products.length === 0) await loadProducts();
    
    const response = await fetch('/api/image-gallery');
    const images = await response.json();
    renderGallery(images);
  } catch (error) {
    console.error('Error loading gallery:', error);
  }
}

function renderGallery(images) {
  const grid = document.getElementById('galleryGrid');
  grid.innerHTML = '';
  
  images.forEach(img => {
    const item = document.createElement('div');
    item.className = 'gallery-item';
    item.innerHTML = `
      <img src="${img.image_url}" alt="${img.description}">
      <div class="gallery-item-info">
        <strong>${img.product_name || 'Không rõ sản phẩm'}</strong>
        <p>${img.description}</p>
        <button onclick="deleteGalleryImage(${img.id})" class="btn btn-sm btn-danger">
          <i class="fas fa-trash"></i> Xóa
        </button>
      </div>
    `;
    grid.appendChild(item);
  });
}

async function openGalleryModal() {
  // Populate products dropdown
  const select = document.getElementById('galleryProductId');
  select.innerHTML = '<option value="">-- Chọn sản phẩm --</option>';
  
  products.forEach(product => {
    const option = document.createElement('option');
    option.value = product.id;
    option.textContent = product.name;
    select.appendChild(option);
  });
  
  document.getElementById('galleryModal').style.display = 'flex';
  document.getElementById('galleryForm').reset();
}

function closeGalleryModal() {
  document.getElementById('galleryModal').style.display = 'none';
}

document.getElementById('galleryForm')?.addEventListener('submit', async function(e) {
  e.preventDefault();
  
  const formData = new FormData();
  formData.append('product_id', document.getElementById('galleryProductId').value);
  formData.append('description', document.getElementById('galleryDescription').value);
  formData.append('image', document.getElementById('galleryImage').files[0]);
  
  try {
    const response = await fetch('/api/image-gallery', {
      method: 'POST',
      body: formData
    });
    
    if (response.ok) {
      alert('Đã thêm ảnh vào kho!');
      closeGalleryModal();
      loadGallery();
    }
  } catch (error) {
    console.error('Error saving image:', error);
    alert('Lỗi khi lưu!');
  }
});

async function deleteGalleryImage(id) {
  if (!confirm('Bạn có chắc muốn xóa ảnh này?')) return;
  
  try {
    const response = await fetch(`/api/image-gallery/${id}`, { method: 'DELETE' });
    if (response.ok) {
      alert('Đã xóa ảnh!');
      loadGallery();
    }
  } catch (error) {
    console.error('Error deleting image:', error);
    alert('Lỗi khi xóa!');
  }
}

// ============ SETTINGS ============
async function loadSettings() {
  try {
    const response = await fetch('/api/config');
    const config = await response.json();
    
    document.getElementById('botEnabled').checked = config.bot_enabled === 'true';
    document.getElementById('requireName').checked = config.required_info_name === 'true';
    document.getElementById('requirePhone').checked = config.required_info_phone === 'true';
    document.getElementById('requireAddress').checked = config.required_info_address === 'true';
  } catch (error) {
    console.error('Error loading settings:', error);
  }
}

async function saveSettings() {
  const settings = {
    bot_enabled: document.getElementById('botEnabled').checked ? 'true' : 'false',
    required_info_name: document.getElementById('requireName').checked ? 'true' : 'false',
    required_info_phone: document.getElementById('requirePhone').checked ? 'true' : 'false',
    required_info_address: document.getElementById('requireAddress').checked ? 'true' : 'false'
  };
  
  try {
    const response = await fetch('/api/config', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(settings)
    });
    
    if (response.ok) {
      alert('Đã lưu cài đặt!');
    }
  } catch (error) {
    console.error('Error saving settings:', error);
    alert('Lỗi khi lưu!');
  }
}

// ============ AI CONFIG ============
let aiConfigs = [];

async function loadAIConfig() {
  try {
    const response = await fetch('/api/ai-config');
    aiConfigs = await response.json();
    renderAIConfig();
  } catch (error) {
    console.error('Error loading AI config:', error);
  }
}

function renderAIConfig() {
  const tbody = document.getElementById('aiConfigTableBody');
  tbody.innerHTML = '';
  
  aiConfigs.forEach(config => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${config.provider}</td>
      <td>${config.model}</td>
      <td>${config.cost_per_million_tokens.toLocaleString('vi-VN')}</td>
      <td>${config.api_key ? '***' + config.api_key.slice(-4) : 'Chưa có'}</td>
      <td>
        ${config.enabled 
          ? '<span class="status-badge success">Kích hoạt</span>' 
          : '<span class="status-badge">Tắt</span>'}
      </td>
      <td>
        <button onclick="openAIConfigModal(${config.id})" class="btn btn-sm btn-info">
          <i class="fas fa-edit"></i> Cấu hình
        </button>
      </td>
    `;
    tbody.appendChild(row);
  });
}

function openAIConfigModal(configId) {
  const config = aiConfigs.find(c => c.id === configId);
  
  document.getElementById('aiConfigId').value = config.id;
  document.getElementById('aiProvider').value = config.provider;
  document.getElementById('aiModel').value = config.model;
  document.getElementById('aiApiKey').value = config.api_key || '';
  document.getElementById('aiCost').value = config.cost_per_million_tokens;
  document.getElementById('aiEnabled').checked = config.enabled === 1;
  
  document.getElementById('aiConfigModal').style.display = 'flex';
}

function closeAIConfigModal() {
  document.getElementById('aiConfigModal').style.display = 'none';
}

document.getElementById('aiConfigForm')?.addEventListener('submit', async function(e) {
  e.preventDefault();
  
  const configId = document.getElementById('aiConfigId').value;
  const data = {
    api_key: document.getElementById('aiApiKey').value,
    cost_per_million_tokens: parseFloat(document.getElementById('aiCost').value),
    enabled: document.getElementById('aiEnabled').checked ? 1 : 0
  };
  
  try {
    const response = await fetch(`/api/ai-config/${configId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    
    if (response.ok) {
      alert('Đã lưu cấu hình AI!');
      closeAIConfigModal();
      loadAIConfig();
    }
  } catch (error) {
    console.error('Error saving AI config:', error);
    alert('Lỗi khi lưu!');
  }
});

// ============ BILLING ============
async function loadBilling() {
  const startDate = document.getElementById('startDate')?.value || '';
  const endDate = document.getElementById('endDate')?.value || '';
  
  try {
    let url = '/api/token-usage';
    const params = new URLSearchParams();
    if (startDate) params.append('start_date', startDate);
    if (endDate) params.append('end_date', endDate);
    if (params.toString()) url += '?' + params.toString();
    
    const response = await fetch(url);
    const data = await response.json();
    renderBilling(data);
  } catch (error) {
    console.error('Error loading billing:', error);
  }
}

function renderBilling(data) {
  const tbody = document.getElementById('billingTableBody');
  tbody.innerHTML = '';
  
  let totalTokens = 0;
  let totalCost = 0;
  
  data.forEach(usage => {
    totalTokens += usage.tokens_used;
    totalCost += usage.cost_vnd;
    
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${new Date(usage.timestamp).toLocaleString('vi-VN')}</td>
      <td>${usage.ai_provider}</td>
      <td>${usage.ai_model}</td>
      <td>${usage.tokens_used.toLocaleString()}</td>
      <td>${usage.cost_vnd.toLocaleString('vi-VN')}</td>
    `;
    tbody.appendChild(row);
  });
  
  document.getElementById('totalTokens').textContent = totalTokens.toLocaleString();
  document.getElementById('totalCost').textContent = totalCost.toLocaleString('vi-VN') + ' VNĐ';
}

function filterBilling() {
  loadBilling();
}

// Initialize
document.addEventListener('DOMContentLoaded', function() {
  // Load initial data for first tab
  loadTrainingPrompt();
  loadSettings();
});
