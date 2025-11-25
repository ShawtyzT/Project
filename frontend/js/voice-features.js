// Voice Input/Output Features - Text-to-Speech & Speech-to-Text
// ฟีเจอร์ที่ OneChat มี

class VoiceFeatures {
    constructor() {
        this.isRecording = false;
        this.mediaRecorder = null;
        this.audioChunks = [];
        this.synthesis = window.speechSynthesis;
        this.voices = [];
        this.selectedVoice = null;
        this.init();
    }

    init() {
        this.loadVoices();
        this.createVoiceControls();
        
        // Reload voices when they become available
        if (this.synthesis.onvoiceschanged !== undefined) {
            this.synthesis.onvoiceschanged = () => this.loadVoices();
        }
    }

    loadVoices() {
        this.voices = this.synthesis.getVoices();
        
        // Prefer Thai and English voices
        const preferredVoices = this.voices.filter(v => 
            v.lang.includes('th') || v.lang.includes('en')
        );
        
        if (preferredVoices.length > 0) {
            this.selectedVoice = preferredVoices[0];
        } else if (this.voices.length > 0) {
            this.selectedVoice = this.voices[0];
        }
    }

    createVoiceControls() {
        // Add voice input button to chat interface
        const chatInputArea = document.querySelector('.chat-input-area') ||
                             document.querySelector('.message-input-container') ||
                             document.querySelector('.input-area');

        if (!chatInputArea) return;

        // Voice input button
        const voiceInputBtn = document.createElement('button');
        voiceInputBtn.className = 'voice-input-btn';
        voiceInputBtn.id = 'voiceInputBtn';
        voiceInputBtn.innerHTML = '<i class="fas fa-microphone"></i>';
        voiceInputBtn.title = 'Voice Input';
        voiceInputBtn.onclick = () => this.toggleVoiceInput();

        voiceInputBtn.style.cssText = `
            width: 40px;
            height: 40px;
            border-radius: 50%;
            background: linear-gradient(135deg, #ff4757, #ff6b9d);
            color: white;
            border: none;
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 1.2rem;
            transition: all 0.3s ease;
            box-shadow: 0 4px 12px rgba(255, 71, 87, 0.3);
        `;

        voiceInputBtn.onmouseenter = () => {
            voiceInputBtn.style.transform = 'scale(1.1)';
        };
        voiceInputBtn.onmouseleave = () => {
            voiceInputBtn.style.transform = 'scale(1)';
        };

        // Voice output button
        const voiceOutputBtn = document.createElement('button');
        voiceOutputBtn.className = 'voice-output-btn';
        voiceOutputBtn.id = 'voiceOutputBtn';
        voiceOutputBtn.innerHTML = '<i class="fas fa-volume-up"></i>';
        voiceOutputBtn.title = 'Read Aloud';
        voiceOutputBtn.onclick = () => this.toggleVoiceOutput();

        voiceOutputBtn.style.cssText = `
            width: 40px;
            height: 40px;
            border-radius: 50%;
            background: linear-gradient(135deg, #2ed573, #26de81);
            color: white;
            border: none;
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 1.2rem;
            transition: all 0.3s ease;
            box-shadow: 0 4px 12px rgba(46, 213, 115, 0.3);
            margin-left: 0.5rem;
        `;

        voiceOutputBtn.onmouseenter = () => {
            voiceOutputBtn.style.transform = 'scale(1.1)';
        };
        voiceOutputBtn.onmouseleave = () => {
            voiceOutputBtn.style.transform = 'scale(1)';
        };

        // Insert buttons
        const sendBtn = chatInputArea.querySelector('button[type="submit"]') ||
                       chatInputArea.querySelector('.send-btn');
        
        if (sendBtn && sendBtn.parentElement) {
            sendBtn.parentElement.insertBefore(voiceInputBtn, sendBtn);
            sendBtn.parentElement.insertBefore(voiceOutputBtn, sendBtn);
        } else {
            chatInputArea.appendChild(voiceInputBtn);
            chatInputArea.appendChild(voiceOutputBtn);
        }

        // Create voice settings modal
        this.createVoiceSettingsModal();
    }

    async toggleVoiceInput() {
        if (this.isRecording) {
            this.stopRecording();
        } else {
            await this.startRecording();
        }
    }

    async startRecording() {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            this.mediaRecorder = new MediaRecorder(stream);
            this.audioChunks = [];

            this.mediaRecorder.ondataavailable = (event) => {
                this.audioChunks.push(event.data);
            };

            this.mediaRecorder.onstop = () => {
                this.processAudio();
            };

            this.mediaRecorder.start();
            this.isRecording = true;
            this.updateVoiceButton(true);

            if (typeof showNotification === 'function') {
                showNotification('กำลังบันทึกเสียง...', 'info');
            }
        } catch (error) {
            console.error('Error accessing microphone:', error);
            if (typeof showNotification === 'function') {
                showNotification('ไม่สามารถเข้าถึงไมโครโฟนได้', 'error');
            }
        }
    }

    stopRecording() {
        if (this.mediaRecorder && this.isRecording) {
            this.mediaRecorder.stop();
            this.mediaRecorder.stream.getTracks().forEach(track => track.stop());
            this.isRecording = false;
            this.updateVoiceButton(false);
        }
    }

    async processAudio() {
        // In real app, send audio to speech-to-text API
        // For now, simulate with a prompt
        if (typeof showNotification === 'function') {
            showNotification('กำลังแปลงเสียงเป็นข้อความ...', 'info');
        }

        // Simulate transcription
        setTimeout(() => {
            const messageInput = document.getElementById('messageInput') ||
                               document.querySelector('textarea[placeholder*="message"]') ||
                               document.querySelector('input[type="text"]');
            
            if (messageInput && messageInput.type !== 'file') {
                try {
                    // In real app, use actual transcription result
                    const transcribedText = 'ข้อความที่แปลงจากเสียง'; // Replace with actual transcription
                    messageInput.value = transcribedText;
                    messageInput.focus();
                } catch (error) {
                    console.error('Error setting message input value:', error);
                }
            }

            if (typeof showNotification === 'function') {
                showNotification('แปลงเสียงเป็นข้อความสำเร็จ', 'success');
            }
        }, 1000);
    }

    updateVoiceButton(isRecording) {
        const btn = document.getElementById('voiceInputBtn');
        if (!btn) return;

        if (isRecording) {
            btn.style.background = 'linear-gradient(135deg, #ff4757, #ff0000)';
            btn.innerHTML = '<i class="fas fa-stop"></i>';
            btn.classList.add('recording');
            
            // Add pulsing animation
            btn.style.animation = 'pulse 1s infinite';
        } else {
            btn.style.background = 'linear-gradient(135deg, #ff4757, #ff6b9d)';
            btn.innerHTML = '<i class="fas fa-microphone"></i>';
            btn.classList.remove('recording');
            btn.style.animation = 'none';
        }
    }

    toggleVoiceOutput() {
        // Read the last message or selected text
        const messages = document.querySelectorAll('.message-content, .chat-message');
        const lastMessage = messages[messages.length - 1];
        
        if (lastMessage) {
            const text = lastMessage.textContent || lastMessage.innerText;
            this.speak(text);
        } else {
            // Read selected text
            const selectedText = window.getSelection().toString();
            if (selectedText) {
                this.speak(selectedText);
            } else {
                if (typeof showNotification === 'function') {
                    showNotification('กรุณาเลือกข้อความที่ต้องการให้อ่าน', 'info');
                }
            }
        }
    }

    speak(text) {
        if (!text || !this.synthesis) return;

        // Stop any ongoing speech
        this.synthesis.cancel();

        const utterance = new SpeechSynthesisUtterance(text);
        
        if (this.selectedVoice) {
            utterance.voice = this.selectedVoice;
        }
        
        utterance.lang = 'th-TH';
        utterance.rate = 1;
        utterance.pitch = 1;
        utterance.volume = 1;

        utterance.onstart = () => {
            const btn = document.getElementById('voiceOutputBtn');
            if (btn) {
                btn.style.background = 'linear-gradient(135deg, #2ed573, #26de81)';
                btn.innerHTML = '<i class="fas fa-volume-up"></i>';
                btn.classList.add('speaking');
            }
        };

        utterance.onend = () => {
            const btn = document.getElementById('voiceOutputBtn');
            if (btn) {
                btn.classList.remove('speaking');
            }
        };

        utterance.onerror = (error) => {
            console.error('Speech synthesis error:', error);
            if (typeof showNotification === 'function') {
                showNotification('เกิดข้อผิดพลาดในการอ่านเสียง', 'error');
            }
        };

        this.synthesis.speak(utterance);
    }

    createVoiceSettingsModal() {
        const modal = document.createElement('div');
        modal.className = 'modal';
        modal.id = 'voiceSettingsModal';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <div class="modal-header-left">
                        <i class="fas fa-cog modal-header-icon"></i>
                        <h3>Voice Settings</h3>
                    </div>
                    <button class="close-btn" onclick="this.closest('.modal').style.display='none'">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="modal-body">
                    <div class="voice-setting-group">
                        <label>Voice:</label>
                        <select id="voiceSelect" onchange="window.VoiceFeatures?.changeVoice()">
                            ${this.voices.map((voice, index) => 
                                `<option value="${index}" ${voice === this.selectedVoice ? 'selected' : ''}>
                                    ${voice.name} (${voice.lang})
                                </option>`
                            ).join('')}
                        </select>
                    </div>
                    <div class="voice-setting-group">
                        <label>Speed: <span id="speedValue">1.0</span></label>
                        <input type="range" id="voiceSpeed" min="0.5" max="2" step="0.1" value="1" 
                               oninput="window.VoiceFeatures?.updateSpeed(this.value)">
                    </div>
                    <div class="voice-setting-group">
                        <label>Pitch: <span id="pitchValue">1.0</span></label>
                        <input type="range" id="voicePitch" min="0.5" max="2" step="0.1" value="1"
                               oninput="window.VoiceFeatures?.updatePitch(this.value)">
                    </div>
                    <div class="voice-setting-group">
                        <label>Volume: <span id="volumeValue">1.0</span></label>
                        <input type="range" id="voiceVolume" min="0" max="1" step="0.1" value="1"
                               oninput="window.VoiceFeatures?.updateVolume(this.value)">
                    </div>
                    <button class="test-voice-btn" onclick="window.VoiceFeatures?.testVoice()">
                        <i class="fas fa-play"></i> Test Voice
                    </button>
                </div>
            </div>
        `;

        document.body.appendChild(modal);
    }

    changeVoice() {
        const select = document.getElementById('voiceSelect');
        if (!select) return;

        const voiceIndex = parseInt(select.value);
        this.selectedVoice = this.voices[voiceIndex];
        
        if (typeof showNotification === 'function') {
            showNotification(`เปลี่ยนเป็น ${this.selectedVoice.name} แล้ว`, 'success');
        }
    }

    updateSpeed(value) {
        const speedValue = document.getElementById('speedValue');
        if (speedValue) speedValue.textContent = value;
    }

    updatePitch(value) {
        const pitchValue = document.getElementById('pitchValue');
        if (pitchValue) pitchValue.textContent = value;
    }

    updateVolume(value) {
        const volumeValue = document.getElementById('volumeValue');
        if (volumeValue) volumeValue.textContent = value;
    }

    testVoice() {
        const testText = 'สวัสดีครับ นี่คือการทดสอบเสียง';
        this.speak(testText);
    }
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        window.VoiceFeatures = new VoiceFeatures();
    });
} else {
    window.VoiceFeatures = new VoiceFeatures();
}

