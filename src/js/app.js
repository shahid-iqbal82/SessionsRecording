/**
 * Main Application Module
 * Orchestrates all modules and handles UI interactions
 */

class SmartSessionRecorder {
    constructor() {
        this.currentSession = null;
        this.transcript = [];
        this.lastTranscriptIndex = 0;
        this.isSetupComplete = false;
        this.sessionTime = 0;
        this.sessionTimerInterval = null;
        this.defaultQuestions = this.getDefaultQuestionTemplates();
        this.fadedQuestions = new Set(); // Track questions that have already faded out
    }

    /**
     * Initialize application
     */
    async init() {
        try {
            console.log('Initializing Smart Session Recorder...');

            // Check for saved configuration
            const savedConfig = firebaseManager.loadConfiguration();

            if (!savedConfig) {
                // Show configuration modal
                this.showConfigurationModal();
            } else {
                // Initialize with saved config
                await this.initializeWithConfig(savedConfig);
            }

            // Setup event listeners
            this.setupEventListeners();
            this.setupTranscriptListeners();

            console.log('Application initialized');
        } catch (error) {
            console.error('Error initializing application:', error);
            this.showError('Initialization error: ' + error.message);
        }
    }

    /**
     * Show configuration modal
     */
    showConfigurationModal() {
        const modal = document.getElementById('configModal');
        modal.style.display = 'flex';

        document.getElementById('saveConfigBtn').addEventListener('click', async () => {
            const config = {
                firebaseProjectId: document.getElementById('firebaseProjectId').value || '',
                usingFreeServices: true,
                freeSpeechToText: 'Web Speech API',
                freeQuestionMatching: 'Fuzzy Matching'
            };

            // Firebase is optional now
            if (config.firebaseProjectId) {
                firebaseManager.storeConfiguration(config);
            }

            await this.initializeWithConfig(config);
            modal.style.display = 'none';
        });
    }

    /**
     * Initialize application with configuration
     */
    async initializeWithConfig(config) {
        try {
            // Initialize Firebase if project ID provided
            if (config.firebaseProjectId) {
                const firebaseOk = await firebaseManager.initialize(config);
                if (!firebaseOk) {
                    this.showWarning('Firebase initialization failed. Using browser storage only.');
                }
            } else {
                this.showWarning('No Firebase configured. Using browser storage only.');
            }

            // Initialize audio recorder with Web Speech API (completely free)
            const audioOk = await audioRecorder.initialize();
            if (!audioOk) {
                this.showError('Web Speech API not available in your browser. Please use Chrome, Firefox, or Edge.');
                return;
            }

            // Initialize question matcher with free fuzzy matching (no API key needed!)
            questionMatcher.initialize();

            // Initialize wizard manager
            const questions = await this.loadQuestionTemplates();
            wizardManager.initialize(questions);

            // Render UI
            this.renderWizardUI();
            this.setupWizardListeners();

            // Set up audio recorder callbacks
            this.setupAudioRecorderCallbacks();

            // Set initial date
            document.getElementById('sessionDate').valueAsDate = new Date();

            this.isSetupComplete = true;
            this.addSystemMessage('✓ System initialized successfully - using free services!');
            console.log('Setup completed successfully with free services');
        } catch (error) {
            console.error('Error in initialization:', error);
            this.showError('Setup error: ' + error.message);
        }
    }

    /**
     * Load question templates from Firebase or use defaults
     */
    async loadQuestionTemplates() {
        try {
            // Try to load from Firebase
            if (firebaseManager.isInitialized) {
                const templates = await firebaseManager.loadQuestionTemplates();
                if (templates) {
                    return templates;
                }
            }

            // Use default templates
            return this.defaultQuestions;
        } catch (error) {
            console.warn('Error loading templates, using defaults:', error);
            return this.defaultQuestions;
        }
    }

    /**
     * Get default question templates
     */
    getDefaultQuestionTemplates() {
        return [
            {
                id: 'section_intro',
                title: 'Section 1: Introduction & Background',
                description: 'Get to know the client and their background',
                questions: [
                    { text: 'Can you tell us your name and how long have you been with us?' },
                    { text: 'What is your current living situation?' },
                    { text: 'Can you describe your family structure?' },
                    { text: 'What are your current employment status?' }
                ]
            },
            {
                id: 'section_needs',
                title: 'Section 2: Needs Assessment',
                description: 'Understand the client\'s current needs and challenges',
                questions: [
                    { text: 'What are your main concerns right now?' },
                    { text: 'Are there any health or medical issues we should know about?' },
                    { text: 'What support systems do you currently have?' },
                    { text: 'What would help you the most?' }
                ]
            },
            {
                id: 'section_goals',
                title: 'Section 3: Goals & Aspirations',
                description: 'Explore the client\'s goals and future aspirations',
                questions: [
                    { text: 'What are your short-term goals?' },
                    { text: 'What would you like to achieve in the next year?' },
                    { text: 'What are your long-term aspirations?' },
                    { text: 'How can we help you reach these goals?' }
                ]
            }
        ];
    }

    /**
     * Render wizard UI
     */
    renderWizardUI() {
        const wizardTabs = document.getElementById('wizardTabs');
        const questionsList = document.getElementById('questionsList');

        // Clear previous content
        wizardTabs.innerHTML = '';
        questionsList.innerHTML = '';

        // Render tabs
        const sections = wizardManager.getAllSections();
        sections.forEach(section => {
            const tab = document.createElement('button');
            tab.className = 'wizard-tab' + (section.isCurrent ? ' active' : '') + (section.isComplete ? ' completed' : '');
            tab.innerHTML = `
                <span class="tab-status">${section.isComplete ? '✓' : section.questionCount}</span>
                <span>${section.title.split(':')[1]?.trim() || 'Section ' + (section.index + 1)}</span>
            `;

            tab.addEventListener('click', () => {
                this.fadedQuestions.clear(); // Clear faded questions when switching sections
                wizardManager.goToSection(section.index);
                this.renderWizardUI();
            });

            wizardTabs.appendChild(tab);
        });

        // Render questions for current section
        const currentSection = wizardManager.getCurrentSection();
        if (currentSection) {
            document.getElementById('currentSectionTitle').textContent = currentSection.title;

            const status = wizardManager.getSectionCompletionStatus(currentSection.index);
            document.getElementById('sectionProgress').textContent = `${status.answered}/${status.total} questions completed`;

            currentSection.questions.forEach((question, idx) => {
                // Skip rendering if this question has already faded out
                if (this.fadedQuestions.has(question.id)) {
                    return;
                }

                const questionDiv = document.createElement('div');
                questionDiv.className = 'question-item' + (question.answered ? ' completed' : '');
                let statusText = '';
                if (question.answered) {
                    statusText = question.confidence > 0 ? ` ✓ (${Math.round(question.confidence * 100)}%)` : ' ✓';
                }
                questionDiv.innerHTML = `
                    <div class="question-compact">
                        <span class="question-number">${idx + 1}.</span>
                        <span class="question-text">${question.text}</span>
                        <span class="question-status-inline">${statusText}</span>
                    </div>
                    ${question.matchedAnswer ? `<div class="question-answer-compact">Answer: ${question.matchedAnswer}</div>` : ''}
                `;

                // Add fade-out animation after 2.5 seconds if completed
                if (question.answered) {
                    setTimeout(() => {
                        questionDiv.classList.add('fade-out');
                        // Mark question as faded so it won't be re-rendered
                        this.fadedQuestions.add(question.id);
                    }, 2500);
                }

                questionsList.appendChild(questionDiv);
            });
        }

        // Update navigation buttons
        this.updateNavigationButtons();
    }

    /**
     * Update navigation buttons state
     */
    updateNavigationButtons() {
        const prevBtn = document.getElementById('prevSection');
        const nextBtn = document.getElementById('nextSection');
        const currentIndex = wizardManager.currentSectionIndex;

        prevBtn.disabled = currentIndex === 0;
        nextBtn.disabled = currentIndex === wizardManager.sections.length - 1 || !wizardManager.checkSectionCompletion();

        prevBtn.addEventListener('click', () => {
            this.fadedQuestions.clear(); // Clear faded questions when switching sections
            wizardManager.previousSection();
            this.renderWizardUI();
        });

        nextBtn.addEventListener('click', () => {
            this.fadedQuestions.clear(); // Clear faded questions when switching sections
            wizardManager.nextSection();
            this.renderWizardUI();
        });
    }

    /**
     * Setup event listeners
     */
    setupEventListeners() {
        // Recording controls
        document.getElementById('startRecording').addEventListener('click', () => this.startRecording());
        document.getElementById('stopRecording').addEventListener('click', () => this.stopRecording());
        document.getElementById('pauseRecording').addEventListener('click', () => this.pauseRecording());
        document.getElementById('clearTranscript').addEventListener('click', () => this.clearTranscript());

        // Tabs
        const tabButtons = document.querySelectorAll('.tab-btn');
        tabButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                tabButtons.forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');

                const tabName = e.target.dataset.tab;
                document.querySelectorAll('.tab-content').forEach(content => {
                    content.classList.remove('active');
                });
                document.getElementById(tabName).classList.add('active');
            });
        });

        // Manage Questions Modal
        this.setupQuestionManagementModal();
    }

    /**
     * Setup question management modal
     */
    setupQuestionManagementModal() {
        const modal = document.getElementById('questionManagementModal');
        const manageBtn = document.getElementById('manageQuestionsBtn');
        const closeBtn = document.querySelector('.modal-close-btn');
        const cancelBtn = document.querySelector('.modal-cancel-btn');
        const saveBtn = document.getElementById('saveQuestionsBtn');

        // Open modal
        manageBtn.addEventListener('click', () => {
            this.loadQuestionsIntoEditor();
            modal.style.display = 'flex';
            modal.classList.add('show');
        });

        // Close modal - close button
        closeBtn.addEventListener('click', () => {
            this.closeQuestionModal();
        });

        // Close modal - cancel button
        cancelBtn.addEventListener('click', () => {
            this.closeQuestionModal();
        });

        // Close modal - click outside
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                this.closeQuestionModal();
            }
        });

        // Save questions
        saveBtn.addEventListener('click', () => this.saveQuestionTemplates());
    }

    /**
     * Load questions into editor
     */
    loadQuestionsIntoEditor() {
        const questionsJSON = document.getElementById('questionsJSON');
        const questions = wizardManager.sections;
        questionsJSON.value = JSON.stringify(questions, null, 2);
    }

    /**
     * Close question management modal
     */
    closeQuestionModal() {
        const modal = document.getElementById('questionManagementModal');
        modal.style.display = 'none';
        modal.classList.remove('show');
    }

    /**
     * Setup transcript listeners
     */
    setupTranscriptListeners() {
        // Handled by tab click listeners
    }

    /**
     * Setup wizard listeners
     */
    setupWizardListeners() {
        wizardManager.on('onSectionChange', (section) => {
            this.renderWizardUI();
        });

        wizardManager.on('onQuestionAnswered', (question, section) => {
            console.log('Question answered:', question.text);
            this.renderWizardUI();

            // Add system message to transcript
            this.addSystemMessage(`✓ Question marked as answered: "${question.text}"`);
        });

        wizardManager.on('onSectionComplete', (section) => {
            this.showSectionCompletionMessage(section);
        });

        wizardManager.on('onWizardComplete', () => {
            this.addSystemMessage('✓ All sections completed!');
        });
    }

    /**
     * Setup audio recorder callbacks
     */
    setupAudioRecorderCallbacks() {
        audioRecorder.on('onStart', () => {
            console.log('Recording started');
            document.getElementById('recordingStatus').textContent = 'Recording';
            document.getElementById('recordingStatus').classList.add('active');
            document.getElementById('startRecording').disabled = true;
            document.getElementById('stopRecording').disabled = false;
            document.getElementById('pauseRecording').disabled = false;
        });

        audioRecorder.on('onStop', () => {
            console.log('Recording stopped');
            document.getElementById('recordingStatus').textContent = 'Idle';
            document.getElementById('recordingStatus').classList.remove('active');
            document.getElementById('startRecording').disabled = false;
            document.getElementById('stopRecording').disabled = true;
            document.getElementById('pauseRecording').disabled = true;
        });

        audioRecorder.on('onPause', () => {
            document.getElementById('recordingStatus').textContent = 'Paused';
        });

        audioRecorder.on('onResume', () => {
            document.getElementById('recordingStatus').textContent = 'Recording';
        });

        audioRecorder.on('onTranscript', (transcript) => {
            this.handleTranscript(transcript);
        });

        audioRecorder.on('onError', (error) => {
            this.showError('Recording error: ' + error);
        });
    }

    /**
     * Start recording
     */
    async startRecording() {
        try {
            if (!this.isSetupComplete) {
                this.showError('Setup not complete. Please wait.');
                return;
            }

            // Create new session
            const sessionData = {
                keyworkerName: document.getElementById('keyworkerName').value || 'Unknown',
                clientName: document.getElementById('clientName').value || 'Unknown',
                sessionDate: document.getElementById('sessionDate').value,
                notes: document.getElementById('sessionNotes').value,
                wizardSections: wizardManager.sections.length
            };

            if (firebaseManager.isInitialized) {
                this.currentSession = await firebaseManager.saveSession(sessionData);
            }

            // Clear transcript for new session
            this.clearTranscript();

            // Reset wizard
            wizardManager.reset();
            this.renderWizardUI();

            // Start recording
            this.sessionTime = 0;
            audioRecorder.startRecording();

            // Start session timer
            this.startSessionTimer();

            this.addSystemMessage('Session started - Listening for audio...');
        } catch (error) {
            console.error('Error starting recording:', error);
            this.showError('Failed to start recording: ' + error.message);
        }
    }

    /**
     * Stop recording
     */
    async stopRecording() {
        try {
            await audioRecorder.stopRecording();
            this.stopSessionTimer();

            // Save session
            if (firebaseManager.isInitialized && this.currentSession) {
                await firebaseManager.updateSessionTranscript(this.currentSession, this.transcript);
                await firebaseManager.updateQuestionAnswers(this.currentSession, wizardManager.getAllAnswers());
            }

            this.addSystemMessage('Session ended - Saved successfully');
        } catch (error) {
            console.error('Error stopping recording:', error);
            this.showError('Error stopping recording: ' + error.message);
        }
    }

    /**
     * Pause recording
     */
    pauseRecording() {
        audioRecorder.pauseRecording();
    }

    /**
     * Handle transcript
     */
    async handleTranscript(transcript) {
        if (!transcript || transcript.trim().length === 0) {
            return;
        }

        console.log('Transcript received:', transcript);

        // Add to transcript array
        this.transcript.push({
            speaker: 'client',
            text: transcript,
            timestamp: new Date().toISOString()
        });

        // Display in transcript
        this.addTranscriptMessage('Client', transcript);

        // Try to match with current section questions
        const currentSection = wizardManager.getCurrentSection();
        if (!currentSection) return;

        const result = await questionMatcher.matchAnswerToQuestion(
            transcript,
            wizardManager.sections,
            currentSection.questions
        );

        if (result.matched && result.matchedQuestion) {
            console.log('Match found:', result.matchedQuestion.text, 'Confidence:', result.confidence);

            // Mark question as answered
            wizardManager.markQuestionAnswered(
                result.matchedQuestion.id,
                transcript,
                result.confidence
            );

            // Show confirmation
            this.addSystemMessage(
                `✓ Answer matched to: "${result.matchedQuestion.text}" (${Math.round(result.confidence * 100)}% confidence)`
            );
        }
    }

    /**
     * Add transcript message
     */
    addTranscriptMessage(speaker, text) {
        const transcriptBody = document.getElementById('transcriptBody');

        // Remove placeholder if exists
        const placeholder = transcriptBody.querySelector('.placeholder');
        if (placeholder) {
            placeholder.remove();
        }

        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${speaker.toLowerCase()}`;
        messageDiv.innerHTML = `
            <strong>${speaker}:</strong> ${this.escapeHtml(text)}
            <div class="message-time">${new Date().toLocaleTimeString()}</div>
        `;

        transcriptBody.appendChild(messageDiv);
        transcriptBody.scrollTop = transcriptBody.scrollHeight;
    }

    /**
     * Add system message
     */
    addSystemMessage(text) {
        const transcriptBody = document.getElementById('transcriptBody');

        const messageDiv = document.createElement('div');
        messageDiv.className = 'message system';
        messageDiv.innerHTML = `
            ${this.escapeHtml(text)}
            <div class="message-time">${new Date().toLocaleTimeString()}</div>
        `;

        transcriptBody.appendChild(messageDiv);
        transcriptBody.scrollTop = transcriptBody.scrollHeight;
    }

    /**
     * Clear transcript
     */
    clearTranscript() {
        const transcriptBody = document.getElementById('transcriptBody');
        transcriptBody.innerHTML = '<p class="placeholder">Waiting for audio input...</p>';
        this.transcript = [];
        this.lastTranscriptIndex = 0;
    }

    /**
     * Show section completion message
     */
    showSectionCompletionMessage(section) {
        const message = document.getElementById('sectionCompletionMessage');
        message.style.display = 'flex';

        setTimeout(() => {
            message.style.display = 'none';
            // Auto-move to next section
            if (wizardManager.currentSectionIndex < wizardManager.sections.length - 1) {
                wizardManager.nextSection();
                this.renderWizardUI();
            }
        }, 3000);
    }

    /**
     * Save question templates
     */
    async saveQuestionTemplates() {
        try {
            const textarea = document.getElementById('questionsJSON');
            const sections = JSON.parse(textarea.value);

            // Update wizard with new templates
            wizardManager.updateQuestionTemplates(sections);

            // Save to Firebase
            if (firebaseManager.isInitialized) {
                await firebaseManager.saveQuestionTemplates(sections);
            }

            // Close modal and update UI
            this.closeQuestionModal();
            this.renderWizardUI();
            this.addSystemMessage('✓ Question templates updated successfully');
        } catch (error) {
            console.error('Error saving templates:', error);
            this.showError('Invalid JSON format: ' + error.message);
        }
    }

    /**
     * Start session timer
     */
    startSessionTimer() {
        this.sessionTimerInterval = setInterval(() => {
            this.sessionTime += 1000;
            const formatted = AudioRecorder.formatTime(this.sessionTime);
            document.getElementById('sessionTime').textContent = `Session Time: ${formatted}`;
        }, 1000);
    }

    /**
     * Stop session timer
     */
    stopSessionTimer() {
        if (this.sessionTimerInterval) {
            clearInterval(this.sessionTimerInterval);
            this.sessionTimerInterval = null;
        }
    }

    /**
     * Escape HTML special characters
     */
    escapeHtml(text) {
        const map = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        };
        return text.replace(/[&<>"']/g, m => map[m]);
    }

    /**
     * Show error message
     */
    showError(message) {
        console.error(message);
        this.addSystemMessage('❌ Error: ' + message);
        alert('Error: ' + message);
    }

    /**
     * Show warning message
     */
    showWarning(message) {
        console.warn(message);
        this.addSystemMessage('⚠️ Warning: ' + message);
    }
}

// Initialize app when DOM is ready
let appInstance;

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        appInstance = new SmartSessionRecorder();
        appInstance.init();
    });
} else {
    appInstance = new SmartSessionRecorder();
    appInstance.init();
}
