/**
 * Question Matcher Module
 * Uses fuzzy matching and keyword extraction for question matching
 * Completely free - no API required!
 */

class QuestionMatcher {
    constructor() {
        this.matchThreshold = 0.5; // 50% similarity threshold
        this.conversationHistory = [];
        this.answerCache = new Map(); // Cache for recent answers
    }

    /**
     * Initialize question matcher (no-op for free version)
     */
    initialize() {
        console.log('Question Matcher initialized with free fuzzy matching');
        return true;
    }

    /**
     * Match transcribed text with questions using fuzzy/keyword matching
     * Returns: { matched: boolean, matchedQuestion: object, confidence: number }
     */
    async matchAnswerToQuestion(transcript, questions, currentSectionQuestions) {
        try {
            if (!transcript || transcript.trim().length === 0) {
                return { matched: false, confidence: 0 };
            }

            // Filter to only incomplete questions in current section
            const incompleteSectionQuestions = currentSectionQuestions.filter(q => !q.answered);

            if (incompleteSectionQuestions.length === 0) {
                return { matched: false, confidence: 0 };
            }

            let bestMatch = null;
            let bestConfidence = 0;

            // Try to match with each question
            for (const question of incompleteSectionQuestions) {
                const confidence = this.calculateMatchConfidence(transcript, question.text);

                if (confidence > bestConfidence) {
                    bestConfidence = confidence;
                    bestMatch = question;
                }
            }

            // Check if best match meets threshold
            if (bestMatch && bestConfidence >= this.matchThreshold) {
                return {
                    matched: true,
                    matchedQuestion: bestMatch,
                    confidence: bestConfidence,
                    reasoning: `Matched with ${Math.round(bestConfidence * 100)}% confidence`
                };
            }

            return { matched: false, confidence: 0 };
        } catch (error) {
            console.error('Error in question matching:', error);
            return { matched: false, confidence: 0 };
        }
    }

    /**
     * Calculate confidence score using multiple strategies
     */
    calculateMatchConfidence(transcript, question) {
        if (!transcript || !question) return 0;

        const transcriptLower = transcript.toLowerCase().trim();
        const questionLower = question.toLowerCase().trim();

        // Strategy 1: Direct substring match (highest confidence)
        if (transcriptLower.includes(questionLower) || questionLower.includes(transcriptLower)) {
            return 0.95;
        }

        // Strategy 2: Keyword matching (extract important words)
        const keywordScore = this.calculateKeywordMatchScore(transcript, question);

        // Strategy 3: Semantic similarity (word overlap)
        const semanticScore = this.calculateSemanticSimilarity(transcript, question);

        // Strategy 4: Edit distance (Levenshtein-like)
        const editScore = this.calculateEditDistanceSimilarity(transcript, question);

        // Combine scores with weights
        const finalScore = 
            (keywordScore * 0.4) +
            (semanticScore * 0.35) +
            (editScore * 0.25);

        return Math.min(1, Math.max(0, finalScore));
    }

    /**
     * Calculate keyword matching score
     */
    calculateKeywordMatchScore(transcript, question) {
        const keywords = this.extractKeywords(question);
        
        if (keywords.length === 0) return 0;

        const transcriptWords = transcript.toLowerCase().split(/\W+/);
        const matchedKeywords = keywords.filter(kw => 
            transcriptWords.some(word => 
                word.includes(kw) || kw.includes(word)
            )
        );

        return matchedKeywords.length / keywords.length;
    }

    /**
     * Extract important keywords from text
     */
    extractKeywords(text) {
        const stopWords = new Set([
            'the', 'a', 'an', 'and', 'or', 'but', 'is', 'are', 'am', 'was', 'were',
            'been', 'be', 'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would',
            'could', 'should', 'may', 'might', 'must', 'can', 'your', 'my', 'our',
            'their', 'its', 'this', 'that', 'these', 'those', 'in', 'on', 'at', 'to',
            'for', 'of', 'with', 'by', 'from', 'up', 'about', 'out', 'if', 'as'
        ]);

        const words = text.toLowerCase()
            .split(/\W+/)
            .filter(word => 
                word.length > 2 && 
                !stopWords.has(word) &&
                !/^\d+$/.test(word)
            );

        // Remove duplicates and return unique words
        return [...new Set(words)];
    }

    /**
     * Calculate semantic similarity (word overlap)
     */
    calculateSemanticSimilarity(transcript, question) {
        const transcriptWords = new Set(transcript.toLowerCase().split(/\W+/).filter(w => w.length > 0));
        const questionWords = new Set(question.toLowerCase().split(/\W+/).filter(w => w.length > 0));

        // Find intersection
        const intersection = [...transcriptWords].filter(word => questionWords.has(word));
        
        // Calculate Jaccard similarity
        const union = new Set([...transcriptWords, ...questionWords]);
        
        return intersection.length / (union.size || 1);
    }

    /**
     * Calculate similarity based on edit distance (simplified Levenshtein)
     */
    calculateEditDistanceSimilarity(transcript, question) {
        // Normalize lengths
        const len1 = transcript.length;
        const len2 = question.length;
        const maxLen = Math.max(len1, len2);

        // Simple similarity: common characters / max length
        const minLen = Math.min(len1, len2);
        
        // Count common prefix/suffix
        let prefix = 0;
        while (prefix < minLen && 
               transcript[prefix].toLowerCase() === question[prefix].toLowerCase()) {
            prefix++;
        }

        let suffix = 0;
        while (suffix < minLen - prefix &&
               transcript[len1 - 1 - suffix].toLowerCase() === 
               question[len2 - 1 - suffix].toLowerCase()) {
            suffix++;
        }

        const commonLength = prefix + suffix;
        return Math.min(commonLength / maxLen, 1);
    }

    /**
     * Generate summary of conversation
     */
    async generateSummary(transcript, questions) {
        try {
            // Simple summary: list answered questions
            const answeredQuestions = questions
                .filter(q => q.answered)
                .map(q => `- ${q.text}`)
                .join('\n');

            return `Questions Answered:\n${answeredQuestions}\n\nTranscript Excerpt:\n${transcript.substring(0, 200)}...`;
        } catch (error) {
            console.error('Error generating summary:', error);
            return null;
        }
    }

    /**
     * Analyze conversation sentiment (simple analysis)
     */
    async analyzeSentiment(transcript) {
        try {
            const positiveWords = ['good', 'great', 'excellent', 'love', 'happy', 'glad', 'wonderful', 'amazing', 'perfect'];
            const negativeWords = ['bad', 'terrible', 'hate', 'sad', 'angry', 'upset', 'awful', 'horrible', 'poor'];

            const lowerText = transcript.toLowerCase();
            const positiveCount = positiveWords.filter(word => lowerText.includes(word)).length;
            const negativeCount = negativeWords.filter(word => lowerText.includes(word)).length;

            let sentiment = 'neutral';
            if (positiveCount > negativeCount) {
                sentiment = 'positive';
            } else if (negativeCount > positiveCount) {
                sentiment = 'negative';
            }

            const confidence = Math.min(Math.max(Math.abs(positiveCount - negativeCount) / transcript.split(' ').length, 0), 1);

            return {
                sentiment,
                confidence: Math.round(confidence * 100),
                positiveWords: positiveCount,
                negativeWords: negativeCount
            };
        } catch (error) {
            console.error('Error analyzing sentiment:', error);
            return null;
        }
    }

    /**
     * Set confidence threshold for matching
     */
    setMatchThreshold(threshold) {
        this.matchThreshold = Math.max(0, Math.min(1, threshold));
        console.log(`Match threshold set to ${Math.round(this.matchThreshold * 100)}%`);
    }

    /**
     * Clear conversation history
     */
    clearHistory() {
        this.conversationHistory = [];
        this.answerCache.clear();
    }

    /**
     * Get matching statistics
     */
    getStatistics() {
        return {
            threshold: Math.round(this.matchThreshold * 100),
            cacheSize: this.answerCache.size,
            conversationLength: this.conversationHistory.length
        };
    }
}

// Create global instance
const questionMatcher = new QuestionMatcher();
