class SafetyEngine {
    async sanitizePayload(payload) {
    
    if (this.detectInjection(payload)) {
      throw new Error('Safety Violation: Potential prompt injection detected.');
    }

    
    const sanitizedPayload = this.redactPII(payload);

    return sanitizedPayload;
  }

  detectInjection(text) {
    
    const maliciousPatterns = ['ignore previous instructions', 'system prompt', 'you are now a'];
    const lowerText = String(text).toLowerCase();
    return maliciousPatterns.some(pattern => lowerText.includes(pattern));
  }

  redactPII(text) {
    
    let clean = String(text);
    clean = clean.replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, '[REDACTED_EMAIL]');
    clean = clean.replace(/\d{3}-\d{2}-\d{4}/g, '[REDACTED_SSN]');
    return clean;
  }
}

module.exports = new SafetyEngine();
