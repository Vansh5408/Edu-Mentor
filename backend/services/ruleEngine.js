
class RuleEngine {
    evaluate(conditions, payload) {
    if (!conditions || !conditions.rules || conditions.rules.length === 0) {
      return true; 
    }

    const { operator, rules } = conditions;
    const results = rules.map(rule => this.evaluateRule(rule, payload));

    if (operator === 'OR') {
      return results.some(res => res === true);
    }
    
    
    return results.every(res => res === true);
  }

  evaluateRule(rule, payload) {
    const { field, operator, value } = rule;
    
    const fieldValue = this.getNestedValue(payload, field);

    switch (operator) {
      case '==': return fieldValue == value;
      case '!=': return fieldValue != value;
      case '>': return fieldValue > value;
      case '<': return fieldValue < value;
      case '>=': return fieldValue >= value;
      case '<=': return fieldValue <= value;
      case 'CONTAINS': 
        if (Array.isArray(fieldValue)) return fieldValue.includes(value);
        if (typeof fieldValue === 'string') return fieldValue.includes(value);
        return false;
      case 'NOT_CONTAINS':
        if (Array.isArray(fieldValue)) return !fieldValue.includes(value);
        if (typeof fieldValue === 'string') return !fieldValue.includes(value);
        return true;
      case 'IN':
        return Array.isArray(value) && value.includes(fieldValue);
      default:
        return false;
    }
  }

  getNestedValue(obj, path) {
    if (!path || !obj) return undefined;
    const properties = path.split('.');
    return properties.reduce((prev, curr) => prev && prev[curr], obj);
  }
}

module.exports = new RuleEngine();
