const fs = require('fs');
const path = require('path');

const replacements = {
  
  '../utils/errors': '../utils/AppError',
  '../models/User': '../models/Student/Student', 
  '../models/Course': '../models/Course/Course',
  '../models/Lesson': '../models/Lesson/Lesson',
  '../models/Course/courseModel': '../models/Course/Course',
  '../models/Lesson/lessonModel': '../models/Lesson/Lesson',
  '../models/iam/User': '../models/Student/Student',
  '../models/core/User': '../models/Student/Student',
  '../models/core/Tenant': '../models/Tenant',
  '../models/Payment/PaymentTransaction': '../models/Payment/paymentModel',
  
  '../controllers/aiopsController': '../controllers/aiopsController', 
  '../middlewares/auth': '../middlewares/authMiddleware',
  '../../middlewares/auth': '../../middlewares/authMiddleware',
  '../../middleware/authMiddleware': '../../middlewares/authMiddleware',
  '../../middlewares/validateMiddleware': '../../middlewares/validationMiddleware',
  '../../middlewares/roleGuard': '../../middlewares/roleMiddleware',
  '../controllers/privacyController': '../controllers/privacyController',
  '../controllers/securityController': '../controllers/securityController',
  '../middlewares/authMiddleware': '../middlewares/authMiddleware',
  '../middlewares/permissionMiddleware': '../middlewares/permissionMiddleware'
};

function fixImports(dir) {
  if (!fs.existsSync(dir)) return;
  const files = fs.readdirSync(dir);
  for (const f of files) {
    const full = path.join(dir, f);
    if (fs.statSync(full).isDirectory()) {
      fixImports(full);
    } else if (full.endsWith('.js')) {
      let content = fs.readFileSync(full, 'utf8');
      let changed = false;
      
      for (const [bad, good] of Object.entries(replacements)) {
        
        const regex1 = new RegExp(`require\\(['"]${bad}['"]\\)`, 'g');
        if (regex1.test(content)) {
          content = content.replace(regex1, `require('${good}')`);
          changed = true;
        }
      }
      
      
      if (full.endsWith('index.js') && content.includes('./workflowRoutes')) {
         content = content.replace('./workflowRoutes', '../workflowRoutes');
         changed = true;
      }
      
      if (changed) {
        fs.writeFileSync(full, content, 'utf8');
        console.log('Fixed imports in', full);
      }
    }
  }
}

fixImports(path.join(__dirname, 'controllers'));
fixImports(path.join(__dirname, 'services'));
fixImports(path.join(__dirname, 'routes'));
