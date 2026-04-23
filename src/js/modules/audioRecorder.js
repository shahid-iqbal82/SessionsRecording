/**
 * Audio Recording Module
 * Handles audio recording and Web Speech API for transcription
 * Uses browser's built-in speech recognition - completely free!
 */

class AudioRecorder {
    constructor() {
        this.mediaRecorder = null;
        this.audioContext = null;
        this.stream = null;
        this.chunks = [];
        this.isRecording = false;
        this.isPaused = false;
        this.startTime = null;
        this.pausedTime = 0;
        this.recognition = null;
        this.isListening = false;
        this.callbacks = {
            onTranscript: null,
            onError: null,
            onStart: null,
            onStop: null,
            onPause: null,
            onResume: null
        };
    }

    /**
     * Initialize audio recorder with Web Speech API
     */
    async initialize() {
        try {
            // Initialize Web Speech API
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            
            if (!SpeechRecognition) {
                console.error('Web Speech API not supported in this browser');
                if (this.callbacks.onError) {
                    this.callbacks.onError('Web Speech API not supported. Please use Chrome, Firefox, or Edge.');
                }
                return false;
            }

            this.recognition = new SpeechRecognition();
            this.setupSpeechRecognition();

            // Request microphone access
            try {
                this.stream = await navigator.mediaDevices.getUserMedia({
                    audio: {
                        echoCancellation: true,
                        noiseSuppression: true,
                        autoGainControl: true
                    }
                });

                this.audioContext = new (window.AudioContext || window.webkitAudioContext)();

                // Create MediaRecorder with appropriate mime type
                const mimeType = this.getSupportedMimeType();
                this.mediaRecorder = new MediaRecorder(this.stream, { mimeType });

                // Setup event handlers
                this.setupEventHandlers();
            } catch (micError) {
                console.warn('Microphone access not fully available, continuing with Web Speech API only');
            }

            console.log('Audio recorder initialized with Web Speech API');
            return true;
        } catch (error) {
            console.error('Error initializing audio recorder:', error);
            if (this.callbacks.onError) {
                this.callbacks.onError(`Microphone access denied: ${error.message}`);
            }
            return false;
        }
    }

    /**
     * Get supported MIME type for MediaRecorder
     */
    getSupportedMimeType() {
        const types = [
            'audio/webm;codecs=opus',
            'audio/webm',
            'audio/mp4',
            'audio/ogg;codecs=opus'
        ];

        for (const type of types) {
            if (MediaRecorder.isTypeSupported(type)) {
                return type;
            }
        }
        return '';
    }

    /**
     * Setup event handlers for MediaRecorder
     */
    setupEventHandlers() {
        this.mediaRecorder.ondataavailable = (event) => {
            if (event.data.size > 0) {
                this.chunks.push(event.data);
            }
        };

        this.mediaRecorder.onstart = () => {
            this.isRecording = true;
            this.startTime = Date.now() - this.pausedTime;
            if (this.callbacks.onStart) {
                this.callbacks.onStart();
            }
        };

        this.mediaRecorder.onstop = () => {
            this.isRecording = false;
            if (this.callbacks.onStop) {
                this.callbacks.onStop();
            }
        };

        this.mediaRecorder.onerror = (event) => {
            console.error('MediaRecorder error:', event.error);
            if (this.callbacks.onError) {
                this.callbacks.onError(`Recording error: ${event.error}`);
            }
        };
    }

    /**
     * Start recording
     */
    startRecording() {
        if (!this.recognition) {
            if (this.callbacks.onError) {
                this.callbacks.onError('Speech recognition not initialized');
            }
            return false;
        }

        this.chunks = [];
        this.pausedTime = 0;
        this.startListening();
        
        if (this.callbacks.onStart) {
            this.callbacks.onStart();
        }
        
        return true;
    }

    /**
     * Stop recording
     */
    async stopRecording() {
        this.stopListening();
        
        if (this.callbacks.onStop) {
            this.callbacks.onStop();
        }

        return true;
    }

    /**
     * Pause recording
     */
    pauseRecording() {
        if (!this.recognition || !this.isListening) {
            return false;
        }

        this.stopListening();
        this.isPaused = true;
        this.pausedTime = Date.now() - this.startTime;

        if (this.callbacks.onPause) {
            this.callbacks.onPause();
        }

        return true;
    }

    /**
     * Resume recording
     */
    resumeRecording() {
        if (!this.recognition || !this.isPaused) {
            return false;
        }

        this.startListening();
        this.isPaused = false;

        if (this.callbacks.onResume) {
            this.callbacks.onResume();
        }

        return true;
    }

    /**
     * Setup Web Speech API recognition
     */
    setupSpeechRecognition() {
        if (!this.recognition) return;

        this.recognition.continuous = true;
        this.recognition.interimResults = true;
        this.recognition.language = 'en-US';

        let finalTranscript = '';

        this.recognition.onstart = () => {
            this.isListening = true;
            console.log('Web Speech Recognition started');
        };

        this.recognition.onresult = (event) => {
            let interimTranscript = '';

            for (let i = event.resultIndex; i < event.results.length; i++) {
                const transcript = event.results[i][0].transcript;

                if (event.results[i].isFinal) {
                    finalTranscript += transcript + ' ';
                } else {
                    interimTranscript += transcript;
                }
            }

            // Call callback with final transcript when available
            if (finalTranscript.trim().length > 0) {
                if (this.callbacks.onTranscript) {
                    this.callbacks.onTranscript(finalTranscript.trim());
                }
                finalTranscript = '';
            }
        };

        this.recognition.onerror = (event) => {
            console.error('Speech recognition error:', event.error);
            if (this.callbacks.onError) {
                this.callbacks.onError(`Speech recognition error: ${event.error}`);
            }
        };

        this.recognition.onend = () => {
            this.isListening = false;
            console.log('Web Speech Recognition ended');
        };
    }

    /**
     * Start Web Speech Recognition
     */
    startListening() {
        if (this.recognition && !this.isListening) {
            try {
                this.recognition.start();
            } catch (error) {
                console.warn('Recognition already started:', error);
            }
        }
    }

    /**
     * Stop Web Speech Recognition
     */
    stopListening() {
        if (this.recognition && this.isListening) {
            try {
                this.recognition.stop();
            } catch (error) {
                console.warn('Recognition stop error:', error);
            }
        }
    }

    /**
     * Transcribe audio using Web Speech API
     */
    async transcribeAudio(audioBlob) {
        try {
            // Web Speech API requires continuous listening
            // Transcription is handled in setupSpeechRecognition
            return null;
        } catch (error) {
            console.error('Error in transcription:', error);
            return null;
        }
    }

    /**
     * Convert blob to base64
     */
    blobToBase64(blob) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result);
            reader.onerror = reject;
            reader.readAsDataURL(blob);
        });
    }

    /**
     * Get elapsed recording time
     */
    getElapsedTime() {
        if (!this.isRecording) {
            return this.pausedTime;
        }
        return Date.now() - this.startTime;
    }

    /**
     * Format time in MM:SS format
     */
    static formatTime(milliseconds) {
        const totalSeconds = Math.floor(milliseconds / 1000);
        const minutes = Math.floor(totalSeconds / 60);
        const seconds = totalSeconds % 60;
        return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    }

    /**
     * Register callback functions
     */
    on(event, callback) {
        if (event in this.callbacks) {
            this.callbacks[event] = callback;
        }
    }

    /**
     * Clean up resources
     */
    cleanup() {
        try {
            if (this.recognition && this.isListening) {
                this.stopListening();
            }
            if (this.stream) {
                this.stream.getTracks().forEach(track => track.stop());
            }
            if (this.audioContext) {
                this.audioContext.close();
            }
            this.mediaRecorder = null;
            this.stream = null;
            this.audioContext = null;
            this.recognition = null;
        } catch (error) {
            console.error('Error cleaning up audio recorder:', error);
        }
    }
}

// Create global instance
const audioRecorder = new AudioRecorder();
