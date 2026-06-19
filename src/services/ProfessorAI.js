/**
 * Service wrapper for Chrome Prompt API (window.LanguageModel)
 * Theme: "The Professor" (AI Advisor for UI Triage & Recovery)
 */
class ProfessorAI {
  /**
   * Check availability of the local LanguageModel API
   * @returns {Promise<'available' | 'downloadable' | 'unavailable'>}
   */
  async checkAvailability() {
    if (typeof window === 'undefined') return 'unavailable';

    // Try standard window.LanguageModel
    if ('LanguageModel' in window) {
      try {
        const availability = await window.LanguageModel.availability();
        if (availability === 'readily' || availability === 'available') {
          return 'available';
        } else if (availability === 'after-download' || availability === 'downloadable') {
          return 'downloadable';
        }
        return 'unavailable';
      } catch (error) {
        console.error('Error checking window.LanguageModel:', error);
      }
    }

    return 'unavailable';
  }

  /**
   * Helper to determine if the local AI model is fully available and ready to use
   * @returns {Promise<boolean>}
   */
  async isAvailable() {
    const status = await this.checkAvailability();
    return status === 'available';
  }

  /**
   * Execute a prompt using the Chrome Prompt API
   * @param {Object} options
   * @param {string} options.systemPrompt - The identity/instructions for the model session
   * @param {string} options.userPrompt - The task and context for this specific run
   * @param {Function} [options.onProgress] - Optional progress callback logging steps
   * @returns {Promise<string>} The response text from the local AI
   */
  async executePrompt({ systemPrompt, userPrompt, onProgress }) {
    const status = await this.checkAvailability();

    if (status !== 'available' && status !== 'downloadable') {
      throw new Error(`Local Chrome AI model is not available (Status: ${status}). Please enable the Optimization Guide On-Device Model in chrome://flags.`);
    }

    if (!('LanguageModel' in window)) {
      throw new Error('window.LanguageModel is not supported in this browser.');
    }

    let session = null;
    try {
      if (onProgress) onProgress('Creating native model session (window.LanguageModel)...');
      console.log('🤖 Creating standard Local AI Session (window.LanguageModel)...');
      
      session = await window.LanguageModel.create({
        systemPrompt: systemPrompt,
        initialPrompts: systemPrompt ? [
          { role: 'system', content: systemPrompt }
        ] : []
      });
      
      let actualUserPrompt = userPrompt;
      if (systemPrompt) {
        actualUserPrompt = `Instructions: ${systemPrompt}\n\nContext and Data:\n${userPrompt}\n\nResponse:`;
      }

      await this._logTokens(session, 'Initial session state', onProgress);
      await this._countTokens(session, actualUserPrompt, onProgress);

      if (onProgress) onProgress('Session created. Prompting model...');
      console.log('📡 Executing prompt on standard Local AI (window.LanguageModel)...');
      
      const pollInterval = setInterval(async () => {
        try {
          if (session) {
            await this._logTokens(session, 'Inference processing', onProgress);
          }
        } catch (e) {
          // Ignore if session was closed
        }
      }, 1500);

      try {
        const response = await session.prompt(actualUserPrompt);
        clearInterval(pollInterval);
        await this._logTokens(session, 'Post-inference state', onProgress);
        if (onProgress) onProgress('Prompt resolved successfully.');
        return response;
      } catch (error) {
        clearInterval(pollInterval);
        throw error;
      }
    } catch (error) {
      console.error('❌ Local AI Execution failed:', error);
      throw error;
    } finally {
      if (session) {
        session.destroy();
      }
    }
  }

  /**
   * Execute a streaming prompt using the Chrome Prompt API
   * @param {Object} options
   * @param {string} options.systemPrompt - The identity/instructions for the model session
   * @param {string} options.userPrompt - The task and context for this specific run
   * @param {Function} options.onChunk - Callback invoked with the accumulated chunk string
   * @param {Function} [options.onProgress] - Optional progress callback logging steps
   */
  async executePromptStreaming({ systemPrompt, userPrompt, onChunk, onProgress }) {
    const status = await this.checkAvailability();

    if (status !== 'available' && status !== 'downloadable') {
      throw new Error(`Local Chrome AI model is not available (Status: ${status}). Please enable the Optimization Guide On-Device Model in chrome://flags.`);
    }

    if (!('LanguageModel' in window)) {
      throw new Error('window.LanguageModel is not supported in this browser.');
    }

    let session = null;
    let pollInterval = null;
    try {
      if (onProgress) onProgress('Creating native model session (window.LanguageModel)...');
      console.log('🤖 Creating standard Local AI Session (window.LanguageModel)...');
      
      session = await window.LanguageModel.create({
        systemPrompt: systemPrompt,
        initialPrompts: systemPrompt ? [
          { role: 'system', content: systemPrompt }
        ] : []
      });

      let actualUserPrompt = userPrompt;
      if (systemPrompt) {
        actualUserPrompt = `Instructions: ${systemPrompt}\n\nContext and Data:\n${userPrompt}\n\nResponse:`;
      }

      await this._logTokens(session, 'Initial session state', onProgress);
      await this._countTokens(session, actualUserPrompt, onProgress);

      if (onProgress) onProgress('Session created. Prompting model...');
      console.log('📡 Executing streaming prompt on standard Local AI (window.LanguageModel)...');
      
      pollInterval = setInterval(async () => {
        try {
          if (session) {
            await this._logTokens(session, 'Streaming inference', onProgress);
          }
        } catch (e) {
          // Ignore
        }
      }, 1500);

      const stream = session.promptStreaming(actualUserPrompt);
      for await (const chunk of stream) {
        onChunk(chunk);
        // Also log tokens on each chunk yield for instantaneous UI updates
        await this._logTokens(session, 'Streaming inference', onProgress);
      }

      clearInterval(pollInterval);
      await this._logTokens(session, 'Post-inference state', onProgress);
      if (onProgress) onProgress('Prompt resolved successfully.');
    } catch (error) {
      if (pollInterval) clearInterval(pollInterval);
      console.error('❌ Local AI Streaming Execution failed:', error);
      throw error;
    } finally {
      if (pollInterval) clearInterval(pollInterval);
      if (session) {
        session.destroy();
      }
    }
  }

  /**
   * Internal helper to log token usage details
   */
  async _logTokens(session, stage, onProgress) {
    if (!session) return;
    try {
      const usage = typeof session.contextUsage !== 'undefined' ? session.contextUsage : session.tokensSoFar;
      const limit = typeof session.contextWindow !== 'undefined' ? session.contextWindow : session.maxTokens;
      
      if (typeof usage !== 'undefined' && typeof limit !== 'undefined') {
        const left = limit - usage;
        const logMsg = `[TOKENS] ${stage}: ${usage}/${limit} (${left} left)`;
        console.log(logMsg);
        if (onProgress) onProgress(logMsg);
      }
    } catch (err) {
      console.warn('Failed to read session token properties:', err);
    }
  }

  /**
   * Internal helper to count prompt tokens
   */
  async _countTokens(session, promptToCount, onProgress) {
    if (!session || typeof session.countPromptTokens !== 'function') return;
    try {
      const count = await session.countPromptTokens(promptToCount);
      const logMsg = `[TOKENS] Incoming prompt size: ${count} tokens`;
      console.log(logMsg);
      if (onProgress) onProgress(logMsg);
    } catch (err) {
      console.warn('Failed to count prompt tokens:', err);
    }
  }
}

export const professorAI = new ProfessorAI();
export default professorAI;
