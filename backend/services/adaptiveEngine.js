const QuestionBank = require('../models/QuestionBank');
const DifficultyRule = require('../models/DifficultyRule');

class AdaptiveEngine {
    recalculateSkill(currentSkill, isCorrect, rule, consecutiveCorrect, consecutiveWrong) {
    let newSkill = currentSkill;
    
    if (isCorrect) {
      consecutiveCorrect += 1;
      consecutiveWrong = 0;
      if (consecutiveCorrect >= (rule?.logic?.consecutiveCorrectToIncrease || 2)) {
        newSkill += (rule?.logic?.increaseDelta || 0.5);
        consecutiveCorrect = 0; 
      }
    } else {
      consecutiveWrong += 1;
      consecutiveCorrect = 0;
      if (consecutiveWrong >= (rule?.logic?.consecutiveWrongToDecrease || 1)) {
        newSkill -= (rule?.logic?.decreaseDelta || 0.5);
        consecutiveWrong = 0; 
      }
    }

    
    if (newSkill > 3) newSkill = 3;
    if (newSkill < -3) newSkill = -3;

    return { newSkill, consecutiveCorrect, consecutiveWrong };
  }

    async getNextQuestion(skillEstimate, blueprintId, previouslyAsked) {
    
    let targetDifficulty = 'medium';
    if (skillEstimate >= 1.5) targetDifficulty = 'expert';
    else if (skillEstimate >= 0.5) targetDifficulty = 'hard';
    else if (skillEstimate <= -0.5) targetDifficulty = 'easy';

    
    
    const query = {
      _id: { $nin: previouslyAsked },
      'metadata.difficulty': targetDifficulty,
      status: 'published'
    };

    
    
    let nextQuestion = await QuestionBank.findOne(query);
    
    
    if (!nextQuestion) {
        nextQuestion = await QuestionBank.findOne({
           _id: { $nin: previouslyAsked },
           status: 'published'
        });
    }

    return nextQuestion;
  }
}

module.exports = new AdaptiveEngine();
