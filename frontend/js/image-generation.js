// Image Generation - DALL-E, Midjourney, Stable Diffusion
// ฟีเจอร์ที่ OneChat มี

class ImageGeneration {
    constructor() {
        this.models = [
            {
                id: 'dalle-3',
                name: 'DALL-E 3',
                provider: 'OpenAI',
                icon: 'fas fa-image',
                color: '#10a37f',
                description: 'Most advanced image generation',
                cost: 2,
                quality: 'high',
                styles: ['realistic', 'artistic', 'cartoon', 'abstract']
            },
            {
                id: 'midjourney',
                name: 'Midjourney',
                provider: 'Midjourney',
                icon: 'fas fa-palette',
                color: '#8b5cf6',
                description: 'Artistic and creative images',
                cost: 2,
                quality: 'high',
                styles: ['artistic', 'fantasy', 'concept-art', 'photorealistic']
            },
            {
                id: 'stable-diffusion-3',
                name: 'Stable Diffusion 3',
                provider: 'Stability AI',
                icon: 'fas fa-magic',
                color: '#2ed573',
                description: 'Open-source image generation',
                cost: 1,
                quality: 'high',
                styles: ['realistic', 'artistic', 'anime', '3d']
            },
            {
                id: 'flux',
                name: 'Flux',
                provider: 'Black Forest Labs',
                icon: 'fas fa-sparkles',
                color: '#ff6b9d',
                description: 'Fast and high-quality generation',
                cost: 1.5,
                quality: 'high',
                styles: ['realistic', 'artistic', 'photography']
            },
            {
                id: 'imagen-3',
                name: 'Imagen 3',
                provider: 'Google',
                icon: 'fab fa-google',
                color: '#4285f4',
                description: 'Google\'s image generation',
                cost: 1.5,
                quality: 'high',
                styles: ['realistic', 'artistic', 'photography']
            }
        ];

        this.currentModel = this.models[0];
        this.generatedImages = [];
        this.init();
    }

    init() {
        this.createImageGenerator();
        this.loadSavedModel();
    }

    createImageGenerator() {
        // Add image generation button to chat interface
        const chatInputArea = document.querySelector('.chat-input-area') ||
                             document.querySelector('.message-input-container') ||
                             document.querySelector('.input-area');

        if (!chatInputArea) return;

        // Create image generation button
        const imgGenBtn = document.createElement('button');
        imgGenBtn.className = 'image-gen-btn';
        imgGenBtn.id = 'imageGenBtn';
        imgGenBtn.innerHTML = '<i class="fas fa-image"></i>';
        imgGenBtn.title = 'Generate Image';
        imgGenBtn.onclick = () => this.toggleImageModal();

        // Style the button
        imgGenBtn.style.cssText = `
            width: 40px;
            height: 40px;
            border-radius: 50%;
            background: linear-gradient(135deg, #8b5cf6, #4a90e2);
            color: white;
            border: none;
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 1.2rem;
            transition: all 0.3s ease;
            box-shadow: 0 4px 12px rgba(139, 92, 246, 0.3);
        `;

        imgGenBtn.onmouseenter = () => {
            imgGenBtn.style.transform = 'scale(1.1)';
            imgGenBtn.style.boxShadow = '0 6px 20px rgba(139, 92, 246, 0.5)';
        };

        imgGenBtn.onmouseleave = () => {
            imgGenBtn.style.transform = 'scale(1)';
            imgGenBtn.style.boxShadow = '0 4px 12px rgba(139, 92, 246, 0.3)';
        };

        // Insert before send button or at the end
        const sendBtn = chatInputArea.querySelector('button[type="submit"]') ||
                       chatInputArea.querySelector('.send-btn');
        
        if (sendBtn && sendBtn.parentElement) {
            sendBtn.parentElement.insertBefore(imgGenBtn, sendBtn);
        } else {
            chatInputArea.appendChild(imgGenBtn);
        }

        this.createImageModal();
    }

    createImageModal() {
        const modal = document.createElement('div');
        modal.className = 'modal';
        modal.id = 'imageGenerationModal';
        modal.innerHTML = `
            <div class="modal-content large">
                <div class="modal-header">
                    <div class="modal-header-left">
                        <i class="fas fa-image modal-header-icon"></i>
                        <h3>Image Generation</h3>
                    </div>
                    <button class="close-btn" onclick="window.ImageGeneration?.toggleImageModal()">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="modal-body">
                    <div class="image-gen-controls">
                        <div class="model-selector-section">
                            <label>Select Model:</label>
                            <div class="image-model-selector">
                                ${this.models.map(model => `
                                    <button class="image-model-btn ${model.id === this.currentModel.id ? 'active' : ''}"
                                            onclick="window.ImageGeneration?.selectImageModel('${model.id}')"
                                            style="border-color: ${model.color}">
                                        <i class="${model.icon}" style="color: ${model.color}"></i>
                                        <span>${model.name}</span>
                                        <span class="cost-badge">${model.cost} credit</span>
                                    </button>
                                `).join('')}
                            </div>
                        </div>
                        
                        <div class="prompt-section">
                            <label for="imagePrompt">Describe the image you want to generate:</label>
                            <textarea id="imagePrompt" 
                                      placeholder="e.g., A futuristic cityscape at sunset with flying cars and neon lights..."
                                      rows="4"></textarea>
                        </div>

                        <div class="style-section">
                            <label>Style:</label>
                            <div class="style-selector" id="styleSelector">
                                ${this.currentModel.styles.map(style => `
                                    <button class="style-btn" data-style="${style}">${style}</button>
                                `).join('')}
                            </div>
                        </div>

                        <div class="size-section">
                            <label>Image Size:</label>
                            <select id="imageSize">
                                <option value="1024x1024">Square (1024x1024)</option>
                                <option value="1024x1792">Portrait (1024x1792)</option>
                                <option value="1792x1024">Landscape (1792x1024)</option>
                            </select>
                        </div>

                        <button class="generate-btn" onclick="window.ImageGeneration?.generateImage()">
                            <i class="fas fa-magic"></i>
                            Generate Image (${this.currentModel.cost} credits)
                        </button>
                    </div>

                    <div class="generated-images-section">
                        <h4>Generated Images</h4>
                        <div class="generated-images-grid" id="generatedImagesGrid">
                            ${this.generatedImages.length === 0 ? 
                                '<p class="empty-state">No images generated yet. Create your first image!</p>' :
                                this.generatedImages.map(img => this.createImageCard(img)).join('')
                            }
                        </div>
                    </div>
                </div>
            </div>
        `;

        document.body.appendChild(modal);
    }

    createImageCard(image) {
        return `
            <div class="generated-image-card">
                <div class="image-preview">
                    <img src="${image.url}" alt="${image.prompt}" onerror="this.src='data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22400%22 height=%22400%22%3E%3Crect fill=%22%23ddd%22 width=%22400%22 height=%22400%22/%3E%3Ctext fill=%22%23999%22 font-family=%22sans-serif%22 font-size=%2218%22 dy=%2210.5%22 font-weight=%22bold%22 x=%2250%25%22 y=%2250%25%22 text-anchor=%22middle%22%3EImage%3C/text%3E%3C/svg%3E'">
                    <div class="image-overlay">
                        <button class="download-btn" onclick="window.ImageGeneration?.downloadImage('${image.id}')">
                            <i class="fas fa-download"></i>
                        </button>
                        <button class="share-btn" onclick="window.ImageGeneration?.shareImage('${image.id}')">
                            <i class="fas fa-share"></i>
                        </button>
                    </div>
                </div>
                <div class="image-info">
                    <p class="image-prompt">${image.prompt}</p>
                    <div class="image-meta">
                        <span class="image-model">${image.model}</span>
                        <span class="image-date">${new Date(image.createdAt).toLocaleDateString()}</span>
                    </div>
                </div>
            </div>
        `;
    }

    toggleImageModal() {
        const modal = document.getElementById('imageGenerationModal');
        if (!modal) return;

        if (modal.style.display === 'flex' || modal.style.display === '') {
            modal.style.display = 'none';
        } else {
            modal.style.display = 'flex';
        }
    }

    selectImageModel(modelId) {
        const model = this.models.find(m => m.id === modelId);
        if (!model) return;

        this.currentModel = model;
        this.saveModel();
        this.updateModelSelector();
        this.updateStyleSelector();

        if (typeof showNotification === 'function') {
            showNotification(`เปลี่ยนเป็น ${model.name} แล้ว`, 'success');
        }
    }

    updateModelSelector() {
        const buttons = document.querySelectorAll('.image-model-btn');
        buttons.forEach(btn => {
            const modelId = btn.onclick.toString().match(/'([^']+)'/)?.[1];
            if (modelId === this.currentModel.id) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });
    }

    updateStyleSelector() {
        const styleSelector = document.getElementById('styleSelector');
        if (!styleSelector) return;

        styleSelector.innerHTML = this.currentModel.styles.map(style => `
            <button class="style-btn" data-style="${style}">${style}</button>
        `).join('');
    }

    generateImage() {
        const promptInput = document.getElementById('imagePrompt');
        const sizeSelect = document.getElementById('imageSize');
        
        if (!promptInput || !promptInput.value.trim()) {
            if (typeof showNotification === 'function') {
                showNotification('กรุณากรอกคำอธิบายภาพ', 'error');
            }
            return;
        }

        const prompt = promptInput.value.trim();
        const size = sizeSelect?.value || '1024x1024';
        const selectedStyle = document.querySelector('.style-btn.active')?.dataset.style || 'realistic';

        // Show loading
        if (typeof showLoading === 'function') {
            showLoading('กำลังสร้างภาพ...');
        }

        // Simulate API call (in real app, call backend API)
        setTimeout(() => {
            const image = {
                id: Date.now().toString(),
                prompt: prompt,
                model: this.currentModel.name,
                size: size,
                style: selectedStyle,
                url: `https://via.placeholder.com/${size.replace('x', 'x')}/4a90e2/ffffff?text=${encodeURIComponent(prompt.substring(0, 20))}`,
                createdAt: new Date().toISOString()
            };

            this.generatedImages.unshift(image);
            this.saveGeneratedImages();
            this.updateImageGrid();
            
            if (typeof hideLoading === 'function') {
                hideLoading();
            }

            if (typeof showNotification === 'function') {
                showNotification('สร้างภาพสำเร็จแล้ว!', 'success');
            }

            // Deduct credits (in real app, handle via backend)
            if (typeof window.CreditSystem !== 'undefined') {
                window.CreditSystem.deductCredits(this.currentModel.cost, 'image-generation');
            }
        }, 2000);
    }

    updateImageGrid() {
        const grid = document.getElementById('generatedImagesGrid');
        if (!grid) return;

        if (this.generatedImages.length === 0) {
            grid.innerHTML = '<p class="empty-state">No images generated yet. Create your first image!</p>';
        } else {
            grid.innerHTML = this.generatedImages.map(img => this.createImageCard(img)).join('');
        }
    }

    downloadImage(imageId) {
        const image = this.generatedImages.find(img => img.id === imageId);
        if (!image) return;

        // Create download link
        const link = document.createElement('a');
        link.href = image.url;
        link.download = `image-${imageId}.png`;
        link.click();

        if (typeof showNotification === 'function') {
            showNotification('กำลังดาวน์โหลดภาพ...', 'info');
        }
    }

    shareImage(imageId) {
        const image = this.generatedImages.find(img => img.id === imageId);
        if (!image) return;

        if (navigator.share) {
            navigator.share({
                title: 'Generated Image',
                text: image.prompt,
                url: image.url
            });
        } else {
            // Fallback: copy to clipboard
            navigator.clipboard.writeText(image.url);
            if (typeof showNotification === 'function') {
                showNotification('คัดลอกลิงก์ภาพแล้ว', 'success');
            }
        }
    }

    saveModel() {
        localStorage.setItem('selectedImageModel', JSON.stringify(this.currentModel));
    }

    loadSavedModel() {
        const saved = localStorage.getItem('selectedImageModel');
        if (saved) {
            try {
                const model = JSON.parse(saved);
                const foundModel = this.models.find(m => m.id === model.id);
                if (foundModel) {
                    this.currentModel = foundModel;
                }
            } catch (e) {
                console.error('Error loading saved image model:', e);
            }
        }
    }

    saveGeneratedImages() {
        localStorage.setItem('generatedImages', JSON.stringify(this.generatedImages));
    }

    loadGeneratedImages() {
        const saved = localStorage.getItem('generatedImages');
        if (saved) {
            try {
                this.generatedImages = JSON.parse(saved);
                this.updateImageGrid();
            } catch (e) {
                console.error('Error loading generated images:', e);
            }
        }
    }
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        window.ImageGeneration = new ImageGeneration();
        window.ImageGeneration.loadGeneratedImages();
    });
} else {
    window.ImageGeneration = new ImageGeneration();
    window.ImageGeneration.loadGeneratedImages();
}

