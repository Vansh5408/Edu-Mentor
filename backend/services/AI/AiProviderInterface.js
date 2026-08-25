class AiProviderInterface {
    async generateResponse(messages, options = {}) {
    throw new Error('generateResponse() must be implemented');
  }

    async *generateStream(messages, options = {}) {
    throw new Error('generateStream() must be implemented');
  }
}

module.exports = AiProviderInterface;
