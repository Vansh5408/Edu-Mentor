class AIInsightsLayer {
    static async generateStudentInsights(learningStats) {
    
    return [
      "You are spending 20% more time on Mathematics than last week. Great job!",
      "Consider reviewing the 'Calculus' module, as your quiz scores indicate it's a weak topic.",
      "Your learning streak is 4 days. Keep it up to reach your weekly goal!"
    ];
  }

  static async generateBusinessInsights(businessStats) {
    return [
      "Revenue has grown by 15% this quarter, largely driven by Subscription renewals.",
      "User retention remains high at 92.1%, but churn in the 'Exam Prep' category has slightly increased.",
      "Consider launching a promotional campaign next month to boost new enrollments."
    ];
  }
}

module.exports = AIInsightsLayer;
