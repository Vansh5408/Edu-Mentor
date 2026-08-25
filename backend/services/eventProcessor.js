const EventEmitter = require('events');
const Workflow = require('../models/Workflow');
const workflowEngine = require('./workflowEngine');

class EventProcessor extends EventEmitter {
  constructor() {
    super();
    this.setupListeners();
  }

  setupListeners() {
    
    this.on('SYSTEM_EVENT', async (eventName, payload) => {
      try {
        await this.handleEvent(eventName, payload);
      } catch (err) {
        console.error(`Error handling event ${eventName}:`, err);
      }
    });
  }

    dispatch(eventName, payload) {
    this.emit('SYSTEM_EVENT', eventName, payload);
  }

  async handleEvent(eventName, payload) {
    
    const workflows = await Workflow.find({ triggerEvent: eventName, isActive: true });
    
    for (const workflow of workflows) {
      
      workflowEngine.startWorkflow(workflow._id, payload).catch(err => {
        console.error(`Failed to start workflow ${workflow._id} for event ${eventName}`, err);
      });
    }
  }
}

module.exports = new EventProcessor();
