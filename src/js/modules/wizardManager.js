/**
 * Wizard Manager Module
 * Manages multi-tab question wizard and completion tracking
 */

class WizardManager {
    constructor() {
        this.sections = [];
        this.currentSectionIndex = 0;
        this.answers = {};
        this.callbacks = {
            onSectionChange: null,
            onQuestionAnswered: null,
            onSectionComplete: null,
            onWizardComplete: null
        };
    }

    /**
     * Initialize wizard with question templates
     */
    initialize(sections) {
        try {
            this.sections = sections.map((section, idx) => ({
                id: `section_${idx}`,
                index: idx,
                ...section,
                questions: section.questions.map((q, qIdx) => ({
                    id: `question_${idx}_${qIdx}`,
                    ...q,
                    answered: false,
                    answer: null,
                    matchedAnswer: null,
                    confidence: 0
                }))
            }));

            this.currentSectionIndex = 0;
            this.answers = {};

            console.log('Wizard initialized with', this.sections.length, 'sections');
            return true;
        } catch (error) {
            console.error('Error initializing wizard:', error);
            return false;
        }
    }

    /**
     * Get current section
     */
    getCurrentSection() {
        return this.sections[this.currentSectionIndex] || null;
    }

    /**
     * Get current section questions
     */
    getCurrentSectionQuestions() {
        const section = this.getCurrentSection();
        return section ? section.questions : [];
    }

    /**
     * Mark question as answered
     */
    markQuestionAnswered(questionId, answer, confidence = 1) {
        const section = this.getCurrentSection();
        if (!section) return false;

        const question = section.questions.find(q => q.id === questionId);
        if (!question) return false;

        question.answered = true;
        question.matchedAnswer = answer;
        question.confidence = confidence;

        // Store answer
        this.answers[questionId] = {
            answer,
            confidence,
            timestamp: new Date().toISOString()
        };

        // Trigger callback
        if (this.callbacks.onQuestionAnswered) {
            this.callbacks.onQuestionAnswered(question, section);
        }

        // Check if section is complete
        this.checkSectionCompletion();

        return true;
    }

    /**
     * Check if current section is complete
     */
    checkSectionCompletion() {
        const section = this.getCurrentSection();
        if (!section) return false;

        const allAnswered = section.questions.every(q => q.answered);

        if (allAnswered && this.callbacks.onSectionComplete) {
            this.callbacks.onSectionComplete(section);
        }

        return allAnswered;
    }

    /**
     * Move to next section
     */
    nextSection() {
        if (this.currentSectionIndex < this.sections.length - 1) {
            this.currentSectionIndex++;

            if (this.callbacks.onSectionChange) {
                this.callbacks.onSectionChange(this.getCurrentSection(), this.currentSectionIndex);
            }

            // Check if wizard is complete
            if (this.currentSectionIndex === this.sections.length) {
                if (this.callbacks.onWizardComplete) {
                    this.callbacks.onWizardComplete();
                }
            }

            return true;
        }

        return false;
    }

    /**
     * Move to previous section
     */
    previousSection() {
        if (this.currentSectionIndex > 0) {
            this.currentSectionIndex--;

            if (this.callbacks.onSectionChange) {
                this.callbacks.onSectionChange(this.getCurrentSection(), this.currentSectionIndex);
            }

            return true;
        }

        return false;
    }

    /**
     * Jump to specific section
     */
    goToSection(sectionIndex) {
        if (sectionIndex >= 0 && sectionIndex < this.sections.length) {
            this.currentSectionIndex = sectionIndex;

            if (this.callbacks.onSectionChange) {
                this.callbacks.onSectionChange(this.getCurrentSection(), this.currentSectionIndex);
            }

            return true;
        }

        return false;
    }

    /**
     * Get section completion status
     */
    getSectionCompletionStatus(sectionIndex) {
        const section = this.sections[sectionIndex];
        if (!section) return null;

        const answered = section.questions.filter(q => q.answered).length;
        const total = section.questions.length;

        return {
            section: section.title,
            completed: answered === total,
            answered,
            total,
            percentage: Math.round((answered / total) * 100)
        };
    }

    /**
     * Get overall wizard completion status
     */
    getWizardCompletionStatus() {
        let totalAnswered = 0;
        let totalQuestions = 0;

        this.sections.forEach(section => {
            totalQuestions += section.questions.length;
            totalAnswered += section.questions.filter(q => q.answered).length;
        });

        return {
            completed: totalAnswered === totalQuestions,
            answered: totalAnswered,
            total: totalQuestions,
            percentage: Math.round((totalAnswered / totalQuestions) * 100),
            sections: this.sections.map((s, idx) => this.getSectionCompletionStatus(idx))
        };
    }

    /**
     * Get all answers
     */
    getAllAnswers() {
        const result = {};

        this.sections.forEach(section => {
            result[section.id] = {
                title: section.title,
                answers: section.questions.map(q => ({
                    questionId: q.id,
                    question: q.text,
                    answer: q.matchedAnswer,
                    confidence: q.confidence,
                    timestamp: this.answers[q.id]?.timestamp
                }))
            };
        });

        return result;
    }

    /**
     * Export wizard data as JSON
     */
    exportData() {
        return {
            sections: this.sections.length,
            currentSection: this.currentSectionIndex,
            completionStatus: this.getWizardCompletionStatus(),
            answers: this.getAllAnswers(),
            exportedAt: new Date().toISOString()
        };
    }

    /**
     * Reset wizard
     */
    reset() {
        this.sections.forEach(section => {
            section.questions.forEach(q => {
                q.answered = false;
                q.answer = null;
                q.matchedAnswer = null;
                q.confidence = 0;
            });
        });

        this.currentSectionIndex = 0;
        this.answers = {};

        console.log('Wizard reset');
        return true;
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
     * Get all sections info
     */
    getAllSections() {
        return this.sections.map((s, idx) => ({
            index: idx,
            id: s.id,
            title: s.title,
            description: s.description,
            questionCount: s.questions.length,
            isComplete: s.questions.every(q => q.answered),
            isCurrent: idx === this.currentSectionIndex
        }));
    }

    /**
     * Find question by ID across all sections
     */
    findQuestion(questionId) {
        for (const section of this.sections) {
            const question = section.questions.find(q => q.id === questionId);
            if (question) {
                return { section, question };
            }
        }
        return null;
    }

    /**
     * Update question templates
     */
    updateQuestionTemplates(sections) {
        const currentAnswers = {};

        // Preserve existing answers
        this.sections.forEach(section => {
            section.questions.forEach(q => {
                if (q.answered) {
                    currentAnswers[q.text] = {
                        answer: q.matchedAnswer,
                        confidence: q.confidence
                    };
                }
            });
        });

        // Reinitialize with new templates
        this.initialize(sections);

        // Restore answers based on matching questions
        this.sections.forEach(section => {
            section.questions.forEach(q => {
                if (currentAnswers[q.text]) {
                    const stored = currentAnswers[q.text];
                    q.answered = true;
                    q.matchedAnswer = stored.answer;
                    q.confidence = stored.confidence;
                    this.answers[q.id] = {
                        answer: stored.answer,
                        confidence: stored.confidence,
                        timestamp: new Date().toISOString()
                    };
                }
            });
        });

        console.log('Question templates updated');
        return true;
    }
}

// Create global instance
const wizardManager = new WizardManager();
