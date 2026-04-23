/**
 * Firebase Configuration Module
 * Handles Firebase initialization and database operations
 */

class FirebaseManager {
    constructor() {
        this.db = null;
        this.isInitialized = false;
    }

    /**
     * Initialize Firebase with provided configuration
     */
    async initialize(config) {
        try {
            // Check if Firebase is available globally
            if (typeof firebase === 'undefined') {
                console.warn('Firebase SDK not loaded - continuing with localStorage only');
                this.isInitialized = false;
                return false;
            }

            // Firebase is optional now
            if (!config.firebaseProjectId) {
                console.warn('Firebase Project ID not provided - using localStorage only');
                this.isInitialized = false;
                return false;
            }

            const firebaseConfig = {
                apiKey: config.apiKey || 'AIzaSyA4YX_L_PLACEHOLDER',
                authDomain: `${config.firebaseProjectId}.firebaseapp.com`,
                projectId: config.firebaseProjectId,
                storageBucket: `${config.firebaseProjectId}.appspot.com`,
                messagingSenderId: config.messagingSenderId || '123456789',
                appId: config.appId || 'APP_ID_PLACEHOLDER'
            };

            // Initialize Firebase (if not already initialized)
            if (!firebase.apps.length) {
                firebase.initializeApp(firebaseConfig);
            }

            this.db = firebase.database();
            this.isInitialized = true;
            console.log('Firebase initialized with localStorage fallback');
            return true;
        } catch (error) {
            console.warn('Firebase initialization failed, using localStorage only:', error);
            this.isInitialized = false;
            return false;
        }
    }

    /**
     * Save session data to Firebase
     */
    async saveSession(sessionData) {
        try {
            if (!this.isInitialized) {
                console.warn('Firebase not initialized');
                return false;
            }

            const sessionId = this.generateSessionId();
            const timestamp = new Date().toISOString();

            const dataToSave = {
                ...sessionData,
                sessionId,
                timestamp,
                status: 'active'
            };

            await this.db.ref(`sessions/${sessionId}`).set(dataToSave);
            console.log('Session saved:', sessionId);
            return sessionId;
        } catch (error) {
            console.error('Error saving session:', error);
            return null;
        }
    }

    /**
     * Update session with transcript
     */
    async updateSessionTranscript(sessionId, transcript) {
        try {
            if (!this.isInitialized) return false;

            await this.db.ref(`sessions/${sessionId}/transcript`).set(transcript);
            return true;
        } catch (error) {
            console.error('Error updating transcript:', error);
            return false;
        }
    }

    /**
     * Update question answers
     */
    async updateQuestionAnswers(sessionId, answers) {
        try {
            if (!this.isInitialized) return false;

            await this.db.ref(`sessions/${sessionId}/answers`).set(answers);
            return true;
        } catch (error) {
            console.error('Error updating answers:', error);
            return false;
        }
    }

    /**
     * Save question templates
     */
    async saveQuestionTemplates(templates) {
        try {
            if (!this.isInitialized) return false;

            await this.db.ref('questionTemplates').set(templates);
            console.log('Question templates saved');
            return true;
        } catch (error) {
            console.error('Error saving question templates:', error);
            return false;
        }
    }

    /**
     * Load question templates
     */
    async loadQuestionTemplates() {
        try {
            if (!this.isInitialized) return null;

            const snapshot = await this.db.ref('questionTemplates').once('value');
            return snapshot.val();
        } catch (error) {
            console.error('Error loading question templates:', error);
            return null;
        }
    }

    /**
     * Load session data
     */
    async loadSession(sessionId) {
        try {
            if (!this.isInitialized) return null;

            const snapshot = await this.db.ref(`sessions/${sessionId}`).once('value');
            return snapshot.val();
        } catch (error) {
            console.error('Error loading session:', error);
            return null;
        }
    }

    /**
     * Generate unique session ID
     */
    generateSessionId() {
        return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }

    /**
     * Store configuration locally
     */
    storeConfiguration(config) {
        try {
            localStorage.setItem('appConfig', JSON.stringify(config));
            return true;
        } catch (error) {
            console.error('Error storing configuration:', error);
            return false;
        }
    }

    /**
     * Load configuration from local storage
     */
    loadConfiguration() {
        try {
            const config = localStorage.getItem('appConfig');
            return config ? JSON.parse(config) : null;
        } catch (error) {
            console.error('Error loading configuration:', error);
            return null;
        }
    }

    /**
     * Clear stored configuration
     */
    clearConfiguration() {
        try {
            localStorage.removeItem('appConfig');
            return true;
        } catch (error) {
            console.error('Error clearing configuration:', error);
            return false;
        }
    }
}

// Create global instance
const firebaseManager = new FirebaseManager();
