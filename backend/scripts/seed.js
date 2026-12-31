/* eslint-disable no-console */
const path = require('path');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const Student = require('../models/Student/Student');
const Teacher = require('../models/Teacher/Teacher');
const Admin = require('../models/Admin/Admin');
const ClassModel = require('../models/Class/Class');
const Subject = require('../models/Subject/Subject');
const Course = require('../models/Course/Course');
const Chapter = require('../models/Chapter/Chapter');
const Topic = require('../models/Topic/Topic');
const Lesson = require('../models/Lesson/Lesson');
const Enrollment = require('../models/Enrollment/Enrollment');
const Progress = require('../models/Progress/Progress');
const Question = require('../models/Quiz/Question');
const Quiz = require('../models/Quiz/Quiz');
const Exam = require('../models/Exam');
const Assignment = require('../models/Assignment/Assignment');

const DEMO_ACCOUNTS = {
  student: {
    fullName: 'Aarav Sharma',
    name: 'Aarav Sharma',
    email: 'student@edumentor.com',
    password: process.env.SEED_DEMO_PASSWORD || 'EduMentor@123',
    class: '10',
    schoolName: 'Delhi Public School',
    subjects: ['Mathematics', 'Science', 'English', 'Computer Science'],
    role: 'Student',
    status: 'Active',
    emailVerified: true
  },
  teacher: {
    fullName: 'Dr. Meera Iyer',
    email: 'teacher@edumentor.com',
    password: process.env.SEED_DEMO_PASSWORD || 'EduMentor@123',
    qualification: 'Ph.D. in Mathematics & Physics',
    experience: 12,
    bio: 'Senior CBSE & ICSE educator with 12+ years preparing board exam toppers.',
    subjects: ['Mathematics', 'Physics', 'Science', 'Chemistry'],
    role: 'Teacher',
    status: 'Active',
    emailVerified: true
  },
  admin: {
    fullName: 'Rohan Kulkarni',
    email: 'admin@edumentor.com',
    password: process.env.SEED_DEMO_PASSWORD || 'EduMentor@123',
    permissions: ['MANAGE_USERS', 'MANAGE_COURSES', 'MANAGE_SETTINGS', 'MANAGE_SYSTEM'],
    role: 'Admin',
    status: 'Active',
    emailVerified: true
  }
};

const mkQ = (board, classLevel, subject, chapter, difficulty, questionText, options, correctIndex, explanation, marks = 1, questionType = 'Single Correct MCQ') => ({
  board,
  classLevel: String(classLevel),
  subject,
  chapter,
  difficulty,
  questionType,
  questionText,
  options: options.map((text, idx) => ({ text, isCorrect: idx === correctIndex })),
  correctAnswer: options[correctIndex],
  explanation,
  marks,
  negativeMarks: difficulty === 'Hard' ? 0.25 : 0,
  status: 'Active',
  isActive: true
});

const QUESTION_BANK_SEED = [
  // ===================== CBSE Class 10 Mathematics: Quadratic Equations (6) =====================
  mkQ('CBSE', 10, 'Mathematics', 'Quadratic Equations', 'Easy',
    'What is the discriminant of the quadratic equation 2x² - 4x + 3 = 0?',
    ['-8', '8', '4', '-4'], 0,
    'Discriminant D = b² - 4ac = (-4)² - 4(2)(3) = 16 - 24 = -8.'),
  mkQ('CBSE', 10, 'Mathematics', 'Quadratic Equations', 'Easy',
    'Which of the following is a root of the equation x² - 5x + 6 = 0?',
    ['1', '2', '4', '-2'], 1,
    'Factorizing gives (x - 2)(x - 3) = 0, so the roots are x = 2 and x = 3.'),
  mkQ('CBSE', 10, 'Mathematics', 'Quadratic Equations', 'Medium',
    'If the equation kx² + 6x + 1 = 0 has equal real roots, what is the value of k?',
    ['3', '6', '9', '12'], 2,
    'For equal roots, D = b² - 4ac = 0 => 36 - 4k = 0 => k = 9.'),
  mkQ('CBSE', 10, 'Mathematics', 'Quadratic Equations', 'Medium',
    'The sum of a number and its reciprocal is 10/3. Which of these is the number?',
    ['2', '3', '4', '5'], 1,
    'x + 1/x = 10/3 => 3x² - 10x + 3 = 0 => (3x - 1)(x - 3) = 0, so x = 3 or 1/3.'),
  mkQ('CBSE', 10, 'Mathematics', 'Quadratic Equations', 'Hard',
    'For what positive value of p does x² - px + 16 = 0 have no real roots?',
    ['p = 8', 'p > 8', '0 < p < 8', 'p >= 16'], 2,
    'No real roots when D < 0 => p² - 64 < 0 => -8 < p < 8. For positive p, 0 < p < 8.', 2),
  mkQ('CBSE', 10, 'Mathematics', 'Quadratic Equations', 'Hard',
    'If α and β are roots of 3x² - 7x + 2 = 0, what is the value of (1/α + 1/β)?',
    ['7/2', '2/7', '7/3', '3/2'], 0,
    '1/α + 1/β = (α + β) / (αβ) = (7/3) / (2/3) = 7/2.', 2),

  // ===================== CBSE Class 10 Mathematics: Trigonometry (6) =====================
  mkQ('CBSE', 10, 'Mathematics', 'Trigonometry', 'Easy',
    'What is the value of sin 30° + cos 60°?',
    ['0', '1/2', '1', '√3'], 2,
    'sin 30° = 1/2 and cos 60° = 1/2, so their sum is 1.'),
  mkQ('CBSE', 10, 'Mathematics', 'Trigonometry', 'Easy',
    'What is the value of tan 45°?',
    ['0', '1', '√3', '1/√3'], 1,
    'Since sin 45° = cos 45° = 1/√2, tan 45° = 1.'),
  mkQ('CBSE', 10, 'Mathematics', 'Trigonometry', 'Medium',
    'If sin A = 3/5 and A is acute, what is cos A?',
    ['4/5', '3/4', '5/4', '2/5'], 0,
    'cos A = √(1 - sin²A) = √(1 - 9/25) = √(16/25) = 4/5.'),
  mkQ('CBSE', 10, 'Mathematics', 'Trigonometry', 'Medium',
    'Evaluate: sec²θ - tan²θ for any acute angle θ.',
    ['0', '1', '2', '-1'], 1,
    'By the fundamental trigonometric identity, 1 + tan²θ = sec²θ => sec²θ - tan²θ = 1.'),
  mkQ('CBSE', 10, 'Mathematics', 'Trigonometry', 'Hard',
    'If tan θ + cot θ = 2, what is the value of tan²θ + cot²θ?',
    ['0', '2', '4', '6'], 1,
    'Squaring both sides: tan²θ + cot²θ + 2(tan θ)(cot θ) = 4 => tan²θ + cot²θ = 2.', 2),
  mkQ('CBSE', 10, 'Mathematics', 'Trigonometry', 'Hard',
    'A ladder 10 m long leans against a wall making a 60° angle with the ground. How far is its foot from the wall?',
    ['5 m', '5√3 m', '10√3 m', '2.5 m'], 0,
    'Distance = 10 × cos 60° = 10 × 1/2 = 5 m.', 2),

  // ===================== CBSE Class 10 Mathematics: Arithmetic Progressions (6) =====================
  mkQ('CBSE', 10, 'Mathematics', 'Arithmetic Progressions', 'Easy',
    'What is the common difference of the AP: 5, 9, 13, 17, ...?',
    ['3', '4', '5', '9'], 1,
    'Common difference d = 9 - 5 = 4.'),
  mkQ('CBSE', 10, 'Mathematics', 'Arithmetic Progressions', 'Easy',
    'What is the 10th term of the AP: 2, 7, 12, ...?',
    ['42', '47', '52', '57'], 1,
    'a_n = a + (n - 1)d = 2 + 9(5) = 47.'),
  mkQ('CBSE', 10, 'Mathematics', 'Arithmetic Progressions', 'Medium',
    'What is the sum of the first 20 natural numbers?',
    ['190', '200', '210', '220'], 2,
    'S_n = n(n + 1)/2 = 20 × 21 / 2 = 210.'),
  mkQ('CBSE', 10, 'Mathematics', 'Arithmetic Progressions', 'Medium',
    'Which term of the AP 21, 18, 15, ... is -81?',
    ['33rd', '34th', '35th', '36th'], 2,
    '-81 = 21 + (n - 1)(-3) => -102 = -3(n - 1) => n - 1 = 34 => n = 35.'),
  mkQ('CBSE', 10, 'Mathematics', 'Arithmetic Progressions', 'Hard',
    'How many two-digit numbers are divisible by 3?',
    ['29', '30', '31', '33'], 1,
    'AP: 12, 15, ..., 99. 99 = 12 + (n - 1)(3) => 87 = 3(n - 1) => n = 30.', 2),
  mkQ('CBSE', 10, 'Mathematics', 'Arithmetic Progressions', 'Easy',
    'If the first term of an AP is 7 and common difference is 0, every term is equal to 7.',
    ['True', 'False'], 0,
    'When d = 0, a_n = a + (n - 1)(0) = a = 7 for all n.', 1, 'True / False'),

  // ===================== CBSE Class 10 Science: Chemical Reactions (6) =====================
  mkQ('CBSE', 10, 'Science', 'Chemical Reactions and Equations', 'Easy',
    'Which type of reaction is 2Mg + O₂ → 2MgO?',
    ['Decomposition', 'Combination', 'Displacement', 'Double displacement'], 1,
    'Two reactants combine to form a single product (magnesium oxide).'),
  mkQ('CBSE', 10, 'Science', 'Chemical Reactions and Equations', 'Easy',
    'Rusting of iron is an example of which process?',
    ['Reduction', 'Oxidation', 'Neutralization', 'Sublimation'], 1,
    'Iron reacts with oxygen and moisture to form hydrated iron(III) oxide.'),
  mkQ('CBSE', 10, 'Science', 'Chemical Reactions and Equations', 'Medium',
    'What happens when dilute hydrochloric acid is added to iron filings?',
    ['Hydrogen gas and iron chloride are produced', 'Chlorine gas and iron hydroxide are produced', 'No reaction takes place', 'Iron salt and water are produced'], 0,
    'Fe + 2HCl → FeCl₂ + H₂↑ (displacement reaction releasing hydrogen gas).'),
  mkQ('CBSE', 10, 'Science', 'Chemical Reactions and Equations', 'Medium',
    'The thermal decomposition of calcium carbonate produces CaO and which gas?',
    ['O₂', 'CO', 'CO₂', 'H₂'], 2,
    'CaCO₃(s) —heat→ CaO(s) + CO₂(g).'),
  mkQ('CBSE', 10, 'Science', 'Chemical Reactions and Equations', 'Hard',
    'In the reaction CuO + H₂ → Cu + H₂O, which substance acts as the oxidizing agent?',
    ['CuO', 'H₂', 'Cu', 'H₂O'], 0,
    'CuO loses oxygen (is reduced) and supplies oxygen to H₂, so CuO is the oxidizing agent.', 2),
  mkQ('CBSE', 10, 'Science', 'Chemical Reactions and Equations', 'Medium',
    'Respiration is considered an exothermic process because glucose breaks down releasing energy.',
    ['True', 'False'], 0,
    'C₆H₁₂O₆ + 6O₂ → 6CO₂ + 6H₂O + Energy (ATP), hence exothermic.', 1, 'True / False'),

  // ===================== CBSE Class 10 Science: Electricity (6) =====================
  mkQ('CBSE', 10, 'Science', 'Electricity', 'Easy',
    'What is the SI unit of electric current?',
    ['Volt', 'Ohm', 'Ampere', 'Watt'], 2,
    'Electric current is measured in Amperes (1 A = 1 C/s).'),
  mkQ('CBSE', 10, 'Science', 'Electricity', 'Easy',
    'According to Ohm’s Law, V equals:',
    ['I / R', 'I × R', 'R / I', 'I² × R'], 1,
    'At constant temperature, V = IR.'),
  mkQ('CBSE', 10, 'Science', 'Electricity', 'Medium',
    'Two resistors of 6 Ω each are connected in parallel. What is their equivalent resistance?',
    ['12 Ω', '6 Ω', '3 Ω', '1.5 Ω'], 2,
    '1/R_eq = 1/6 + 1/6 = 2/6 = 1/3 => R_eq = 3 Ω.'),
  mkQ('CBSE', 10, 'Science', 'Electricity', 'Medium',
    'A bulb rated 220 V, 100 W draws how much power when operated at 110 V?',
    ['100 W', '50 W', '25 W', '12.5 W'], 2,
    'Resistance R = V²/P = 220²/100 = 484 Ω. At 110 V, P = 110²/484 = 25 W.'),
  mkQ('CBSE', 10, 'Science', 'Electricity', 'Hard',
    'A wire of resistance R is stretched to double its original length. Its new resistance becomes:',
    ['R', '2R', '4R', 'R/4'], 2,
    'Volume stays constant so area halves. R′ = ρ(2L)/(A/2) = 4ρL/A = 4R.', 2),
  mkQ('CBSE', 10, 'Science', 'Electricity', 'Hard',
    'How much heat is produced in a 5 Ω resistor when 2 A current flows through it for 10 s?',
    ['100 J', '150 J', '200 J', '250 J'], 2,
    'By Joule’s Law, H = I²Rt = (2)² × 5 × 10 = 200 J.', 2),

  // ===================== CBSE Class 10 Science: Light (6) =====================
  mkQ('CBSE', 10, 'Science', 'Light - Reflection and Refraction', 'Easy',
    'What is the speed of light in vacuum?',
    ['3 × 10⁶ m/s', '3 × 10⁸ m/s', '3 × 10¹⁰ m/s', '1.5 × 10⁸ m/s'], 1,
    'The speed of light in vacuum is approximately 3 × 10⁸ m/s.'),
  mkQ('CBSE', 10, 'Science', 'Light - Reflection and Refraction', 'Easy',
    'Which mirror is commonly used as a rear-view mirror in vehicles?',
    ['Concave mirror', 'Plane mirror', 'Convex mirror', 'Parabolic mirror'], 2,
    'Convex mirrors always form erect, diminished images with a wider field of view.'),
  mkQ('CBSE', 10, 'Science', 'Light - Reflection and Refraction', 'Medium',
    'What is the power of a convex lens with focal length 50 cm?',
    ['+0.5 D', '+2 D', '-2 D', '+5 D'], 1,
    'P = 1/f(m) = 1/0.5 = +2 Dioptre.'),
  mkQ('CBSE', 10, 'Science', 'Light - Reflection and Refraction', 'Hard',
    'An object is placed at 2F in front of a convex lens. Where is the image formed?',
    ['At F', 'Between F and 2F', 'At 2F on the other side', 'At infinity'], 2,
    'By lens formula 1/v - 1/(-2f) = 1/f => v = +2f (real, inverted, same size).', 2),
  mkQ('CBSE', 10, 'Science', 'Light - Reflection and Refraction', 'Medium',
    'Snell’s Law states that sin i / sin r is constant for a given pair of media.',
    ['True', 'False'], 0,
    'sin i / sin r = n₂₁ (relative refractive index of medium 2 w.r.t. medium 1).', 1, 'True / False'),
  mkQ('CBSE', 10, 'Science', 'Light - Reflection and Refraction', 'Hard',
    'The refractive index of glass is 1.5. What is the speed of light inside glass?',
    ['1 × 10⁸ m/s', '2 × 10⁸ m/s', '2.5 × 10⁸ m/s', '4.5 × 10⁸ m/s'], 1,
    'v = c / n = (3 × 10⁸) / 1.5 = 2 × 10⁸ m/s.', 2),

  // ===================== ICSE Class 10 Physics: Force, Work, Power & Energy (6) =====================
  mkQ('ICSE', 10, 'Physics', 'Force, Work, Power and Energy', 'Easy',
    'What is the SI unit of moment of force (torque)?',
    ['Joule', 'Newton-metre', 'Watt', 'Pascal'], 1,
    'Torque = Force × perpendicular distance, measured in N·m.'),
  mkQ('ICSE', 10, 'Physics', 'Force, Work, Power and Energy', 'Easy',
    '1 kilowatt-hour (kWh) is equal to how many joules?',
    ['3.6 × 10³ J', '3.6 × 10⁵ J', '3.6 × 10⁶ J', '3.6 × 10⁹ J'], 2,
    '1 kWh = 1000 W × 3600 s = 3.6 × 10⁶ J.'),
  mkQ('ICSE', 10, 'Physics', 'Force, Work, Power and Energy', 'Medium',
    'A body of mass 2 kg moves at 4 m/s. What is its kinetic energy?',
    ['8 J', '16 J', '32 J', '4 J'], 1,
    'KE = ½mv² = ½ × 2 × 16 = 16 J.'),
  mkQ('ICSE', 10, 'Physics', 'Force, Work, Power and Energy', 'Medium',
    'Which class of lever always has a mechanical advantage greater than 1?',
    ['Class I', 'Class II', 'Class III', 'All levers'], 1,
    'In Class II levers, the load lies between fulcrum and effort, so effort arm > load arm.'),
  mkQ('ICSE', 10, 'Physics', 'Force, Work, Power and Energy', 'Hard',
    'A pump lifts 60 kg of water to a height of 10 m in 5 s (g = 10 m/s²). What is its power?',
    ['600 W', '1200 W', '1500 W', '3000 W'], 1,
    'Work = mgh = 60 × 10 × 10 = 6000 J. Power = W/t = 6000/5 = 1200 W.', 2),
  mkQ('ICSE', 10, 'Physics', 'Force, Work, Power and Energy', 'Hard',
    'If the velocity of a moving object is tripled, its kinetic energy becomes how many times?',
    ['3 times', '6 times', '9 times', '27 times'], 2,
    'KE ∝ v², so (3v)² = 9v² — 9 times the original KE.', 2),

  // ===================== ICSE Class 10 Physics: Current Electricity (6) =====================
  mkQ('ICSE', 10, 'Physics', 'Current Electricity', 'Easy',
    'Which device is connected in series to measure electric current?',
    ['Voltmeter', 'Ammeter', 'Galvanostat', 'Rheostat'], 1,
    'An ammeter has very low resistance and is connected in series.'),
  mkQ('ICSE', 10, 'Physics', 'Current Electricity', 'Easy',
    'What is the colour of the earth wire according to the new international convention?',
    ['Brown', 'Light Blue', 'Green or Yellow', 'Red'], 2,
    'Under the new convention: Live = Brown, Neutral = Light Blue, Earth = Green/Yellow.'),
  mkQ('ICSE', 10, 'Physics', 'Current Electricity', 'Medium',
    'In household wiring, appliances are connected in:',
    ['Series', 'Parallel', 'Series-parallel alternating', 'Star only'], 1,
    'Parallel connection gives each appliance full mains voltage and independent control.'),
  mkQ('ICSE', 10, 'Physics', 'Current Electricity', 'Medium',
    'EMF of a cell is always greater than or equal to its terminal voltage during discharge.',
    ['True', 'False'], 0,
    'V = E - Ir, so V < E when drawing current and V = E on open circuit.', 1, 'True / False'),
  mkQ('ICSE', 10, 'Physics', 'Current Electricity', 'Hard',
    'A cell of EMF 2 V and internal resistance 1 Ω is connected to a 3 Ω resistor. Find the current.',
    ['0.25 A', '0.5 A', '0.67 A', '2 A'], 1,
    'I = E / (R + r) = 2 / (3 + 1) = 0.5 A.', 2),
  mkQ('ICSE', 10, 'Physics', 'Current Electricity', 'Hard',
    'What is the equivalent resistance of 4 Ω and 12 Ω in parallel?',
    ['16 Ω', '8 Ω', '3 Ω', '2 Ω'], 2,
    'R_eq = (4 × 12) / (4 + 12) = 48 / 16 = 3 Ω.', 2),

  // ===================== ICSE Class 10 Mathematics: GST and Banking (6) =====================
  mkQ('ICSE', 10, 'Mathematics', 'GST and Banking', 'Easy',
    'For an intra-state sale with 18% GST, how is the tax split?',
    ['18% CGST', '18% IGST', '9% CGST + 9% SGST', '6% CGST + 12% SGST'], 2,
    'Intra-state GST is split equally between CGST and SGST.'),
  mkQ('ICSE', 10, 'Mathematics', 'GST and Banking', 'Easy',
    'An article marked ₹1,000 attracts 12% GST. What is the final bill amount?',
    ['₹1,012', '₹1,120', '₹1,180', '₹1,200'], 1,
    'GST = 12% of 1000 = ₹120. Total bill = ₹1,000 + ₹120 = ₹1,120.'),
  mkQ('ICSE', 10, 'Mathematics', 'GST and Banking', 'Medium',
    'Which formula gives the interest on a Recurring Deposit (RD) of ₹P/month for n months at r% p.a.?',
    ['P × n(n+1)/24 × r/100', 'P × n × r / 100', 'P(1 + r/100)^n', 'P × n(n-1)/12 × r/100'], 0,
    'Standard ICSE RD interest formula: I = P × [n(n+1)/(2×12)] × (r/100).'),
  mkQ('ICSE', 10, 'Mathematics', 'GST and Banking', 'Medium',
    'Priya deposits ₹500/month in an RD for 12 months at 8% p.a. What is the interest earned?',
    ['₹208', '₹260', '₹312', '₹480'], 1,
    'I = 500 × (12 × 13 / 24) × (8 / 100) = 500 × 6.5 × 0.08 = ₹260.'),
  mkQ('ICSE', 10, 'Mathematics', 'GST and Banking', 'Hard',
    'A dealer buys goods for ₹5,000 and sells them for ₹6,000 within the state at 18% GST. What net GST does he pay to the government?',
    ['₹90', '₹180', '₹900', '₹1,080'], 1,
    'Output GST = 18% of 6000 = ₹1,080. Input GST = 18% of 5000 = ₹900. Net = ₹180.', 2),
  mkQ('ICSE', 10, 'Mathematics', 'GST and Banking', 'Hard',
    'For an inter-state transaction, which tax applies?',
    ['CGST only', 'SGST only', 'IGST only', 'Both CGST and SGST'], 2,
    'Integrated GST (IGST) is levied on inter-state supply of goods and services.', 1),

  // ===================== ICSE Class 10 Chemistry: Periodic Table (6) =====================
  mkQ('ICSE', 10, 'Chemistry', 'Periodic Table', 'Easy',
    'Which halogen is the most electronegative element in the periodic table?',
    ['Chlorine', 'Bromine', 'Fluorine', 'Iodine'], 2,
    'Fluorine has the highest electronegativity (~4.0 on the Pauling scale).'),
  mkQ('ICSE', 10, 'Chemistry', 'Periodic Table', 'Easy',
    'How does atomic size change moving left to right across a period?',
    ['Increases', 'Decreases', 'Remains constant', 'First decreases then increases'], 1,
    'Effective nuclear charge increases across a period, pulling valence electrons closer.'),
  mkQ('ICSE', 10, 'Chemistry', 'Periodic Table', 'Medium',
    'Elements in Group 17 are known as:',
    ['Alkali metals', 'Alkaline earth metals', 'Halogens', 'Noble gases'], 2,
    'Group 17 elements (F, Cl, Br, I, At) are called halogens (salt formers).'),
  mkQ('ICSE', 10, 'Chemistry', 'Periodic Table', 'Medium',
    'Which element has the electronic configuration 2, 8, 7?',
    ['Sodium', 'Sulphur', 'Chlorine', 'Argon'], 2,
    'Total electrons = 17, which corresponds to atomic number 17 (Chlorine).'),
  mkQ('ICSE', 10, 'Chemistry', 'Periodic Table', 'Hard',
    'Why do alkali metals have the lowest ionization potential in their respective periods?',
    ['Smallest atomic size', 'Largest atomic size and single valence electron', 'Completely filled shells', 'Highest nuclear charge'], 1,
    'Their large radius and low effective nuclear pull make the lone valence electron easy to remove.', 2),
  mkQ('ICSE', 10, 'Chemistry', 'Periodic Table', 'Hard',
    'Electron affinity generally increases as you move down a group.',
    ['True', 'False'], 1,
    'Atomic size increases down a group, reducing attraction for incoming electrons, so EA generally decreases.', 1, 'True / False'),

  // ===================== CBSE Class 12 Physics: Electrostatics (6) =====================
  mkQ('CBSE', 12, 'Physics', 'Electrostatics', 'Easy',
    'What is the SI unit of electric field intensity?',
    ['N·m', 'N/C', 'J/C', 'C/m²'], 1,
    'Electric field E = F/q, so its SI unit is Newton per Coulomb (or V/m).'),
  mkQ('CBSE', 12, 'Physics', 'Electrostatics', 'Easy',
    'What is the charge on a single electron?',
    ['+1.6 × 10⁻¹⁹ C', '-1.6 × 10⁻¹⁹ C', '9.1 × 10⁻³¹ C', '0 C'], 1,
    'The elementary charge of an electron is -1.6 × 10⁻¹⁹ Coulombs.'),
  mkQ('CBSE', 12, 'Physics', 'Electrostatics', 'Medium',
    'According to Gauss’s Law, total electric flux through a closed surface enclosing charge q is:',
    ['q × ε₀', 'q / ε₀', 'ε₀ / q', '2q / ε₀'], 1,
    'Φ = ∮ E·dA = q_enclosed / ε₀.'),
  mkQ('CBSE', 12, 'Physics', 'Electrostatics', 'Medium',
    'If the distance between two point charges is doubled, the Coulomb force becomes:',
    ['Four times', 'Twice', 'Half', 'One-fourth'], 3,
    'F ∝ 1/r², so doubling r reduces force to 1/4 of its original value.'),
  mkQ('CBSE', 12, 'Physics', 'Electrostatics', 'Hard',
    'Two capacitors of 4 µF and 6 µF are connected in series. What is the net capacitance?',
    ['10 µF', '2.4 µF', '5 µF', '1.2 µF'], 1,
    'C_eq = (4 × 6)/(4 + 6) = 24/10 = 2.4 µF.', 2),
  mkQ('CBSE', 12, 'Physics', 'Electrostatics', 'Hard',
    'The electric field inside a hollow spherical conducting shell carrying charge Q is:',
    ['kQ/R²', 'Zero', 'kQ/2R²', 'Infinite'], 1,
    'No charge is enclosed inside the conductor cavity, so by Gauss’s Law E = 0.', 2),

  // ===================== CBSE Class 9 Computer Science: Python & Computing (6) =====================
  mkQ('CBSE', 9, 'Computer Science', 'Introduction to Python', 'Easy',
    'Which keyword is used to define a function in Python?',
    ['func', 'def', 'function', 'define'], 1,
    'Python uses the `def` keyword followed by the function name and parentheses.'),
  mkQ('CBSE', 9, 'Computer Science', 'Introduction to Python', 'Easy',
    'What is the output of print(2 ** 3) in Python?',
    ['6', '8', '9', '5'], 1,
    '`**` is the exponentiation operator: 2³ = 8.'),
  mkQ('CBSE', 9, 'Computer Science', 'Introduction to Python', 'Medium',
    'Which of the following data types is immutable in Python?',
    ['list', 'dict', 'set', 'tuple'], 3,
    'Tuples cannot be modified in place after creation, unlike lists, dicts, and sets.'),
  mkQ('CBSE', 9, 'Computer Science', 'Introduction to Python', 'Medium',
    'What does len("EduMentor") return?',
    ['8', '9', '10', 'Error'], 1,
    'E-d-u-M-e-n-t-o-r has 9 characters.'),
  mkQ('CBSE', 9, 'Computer Science', 'Introduction to Python', 'Hard',
    'What is the result of 7 // 2 in Python 3?',
    ['3.5', '3', '4', '1'], 1,
    '`//` performs floor division, so 7 // 2 evaluates to 3.', 2),
  mkQ('CBSE', 9, 'Computer Science', 'Introduction to Python', 'Easy',
    'In Python, indentation is optional for defining code blocks.',
    ['True', 'False'], 1,
    'Python relies strictly on indentation to define block scope.', 1, 'True / False')
];

async function upsertDemoAccounts() {
  const pwHash = await bcrypt.hash(DEMO_ACCOUNTS.student.password, 10);

  const student = await Student.findOneAndUpdate(
    { email: DEMO_ACCOUNTS.student.email },
    { $set: { ...DEMO_ACCOUNTS.student, password: pwHash } },
    { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true }
  );
  const teacher = await Teacher.findOneAndUpdate(
    { email: DEMO_ACCOUNTS.teacher.email },
    { $set: { ...DEMO_ACCOUNTS.teacher, password: pwHash } },
    { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true }
  );
  const admin = await Admin.findOneAndUpdate(
    { email: DEMO_ACCOUNTS.admin.email },
    { $set: { ...DEMO_ACCOUNTS.admin, password: pwHash } },
    { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true }
  );

  return { student, teacher, admin };
}

async function seedCurriculum(teacher, student) {
  const classDocs = {};
  for (const num of [6, 7, 8, 9, 10, 11, 12]) {
    const cls = await ClassModel.findOneAndUpdate(
      { number: num },
      { $set: { name: `Class ${num}`, number: num, description: `Curriculum for Class ${num}`, status: 'Active' } },
      { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true }
    );
    classDocs[num] = cls;
  }

  const subjectDefs = [
    { name: 'Mathematics', board: 'CBSE', classLevel: '10', classNum: 10, icon: 'calculator' },
    { name: 'Science', board: 'CBSE', classLevel: '10', classNum: 10, icon: 'flask' },
    { name: 'Physics', board: 'CBSE', classLevel: '12', classNum: 12, icon: 'atom' },
    { name: 'Computer Science', board: 'CBSE', classLevel: '9', classNum: 9, icon: 'code' },
    { name: 'Physics', board: 'ICSE', classLevel: '10', classNum: 10, icon: 'atom' },
    { name: 'Mathematics', board: 'ICSE', classLevel: '10', classNum: 10, icon: 'calculator' },
    { name: 'Chemistry', board: 'ICSE', classLevel: '10', classNum: 10, icon: 'beaker' }
  ];

  const subjectDocs = {};
  for (const s of subjectDefs) {
    const doc = await Subject.findOneAndUpdate(
      { name: s.name, board: s.board, classLevel: s.classLevel },
      {
        $set: {
          name: s.name,
          board: s.board,
          classLevel: s.classLevel,
          classRef: classDocs[s.classNum]._id,
          description: `${s.board} Class ${s.classLevel} ${s.name}`,
          icon: s.icon,
          status: 'Active'
        }
      },
      { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true }
    );
    subjectDocs[`${s.board}_${s.classLevel}_${s.name}`] = doc;
  }

  const courseDefs = [
    {
      title: 'CBSE Class 10 Mathematics Mastery',
      description: 'Complete NCERT-aligned Class 10 Mathematics with Quadratic Equations, Trigonometry, and Arithmetic Progressions.',
      board: 'CBSE', classLevel: '10', subject: 'Mathematics', classNum: 10, difficultyLevel: 'Intermediate',
      chapters: ['Quadratic Equations', 'Trigonometry', 'Arithmetic Progressions']
    },
    {
      title: 'CBSE Class 10 Science Foundation',
      description: 'Concept-first mastery of Chemical Reactions, Electricity, and Light with board exam practice.',
      board: 'CBSE', classLevel: '10', subject: 'Science', classNum: 10, difficultyLevel: 'Intermediate',
      chapters: ['Chemical Reactions and Equations', 'Electricity', 'Light - Reflection and Refraction']
    },
    {
      title: 'CBSE Class 12 Physics — Electrostatics',
      description: 'High-yield board and JEE foundation covering Coulomb’s Law, Gauss’s Law, and Capacitors.',
      board: 'CBSE', classLevel: '12', subject: 'Physics', classNum: 12, difficultyLevel: 'Advanced',
      chapters: ['Electrostatics']
    },
    {
      title: 'CBSE Class 9 Python Programming',
      description: 'Hands-on Python fundamentals for Class 9 CBSE Computer Science students.',
      board: 'CBSE', classLevel: '9', subject: 'Computer Science', classNum: 9, difficultyLevel: 'Beginner',
      chapters: ['Introduction to Python']
    },
    {
      title: 'ICSE Class 10 Physics Complete Course',
      description: 'Selina-aligned ICSE Physics covering Force, Work, Energy, and Current Electricity.',
      board: 'ICSE', classLevel: '10', subject: 'Physics', classNum: 10, difficultyLevel: 'Intermediate',
      chapters: ['Force, Work, Power and Energy', 'Current Electricity']
    },
    {
      title: 'ICSE Class 10 Mathematics & Chemistry Track',
      description: 'Focused ICSE board prep for GST, Recurring Deposits, and Periodic Table trends.',
      board: 'ICSE', classLevel: '10', subject: 'Mathematics', classNum: 10, difficultyLevel: 'Intermediate',
      chapters: ['GST and Banking']
    },
    {
      title: 'ICSE Class 10 Chemistry Essentials',
      description: 'Master periodic properties, bonding, and ICSE board numericals with worked solutions.',
      board: 'ICSE', classLevel: '10', subject: 'Chemistry', classNum: 10, difficultyLevel: 'Intermediate',
      chapters: ['Periodic Table']
    }
  ];

  const chapterMap = {};
  const courseDocs = [];

  for (const c of courseDefs) {
    const subjectDoc = subjectDocs[`${c.board}_${c.classLevel}_${c.subject}`];
    const course = await Course.findOneAndUpdate(
      { title: c.title },
      {
        $set: {
          title: c.title,
          description: c.description,
          board: c.board,
          classLevel: c.classLevel,
          subject: c.subject,
          teacherRef: teacher._id,
          classRef: classDocs[c.classNum]._id,
          subjectRef: subjectDoc._id,
          difficultyLevel: c.difficultyLevel,
          language: 'English',
          duration: '12h 30m',
          totalChapters: c.chapters.length,
          status: 'Published',
          published: true,
          isPublished: true
        }
      },
      { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true }
    );
    courseDocs.push(course);

    for (let i = 0; i < c.chapters.length; i += 1) {
      const chTitle = c.chapters[i];
      const chapter = await Chapter.findOneAndUpdate(
        { courseRef: course._id, title: chTitle },
        {
          $set: {
            title: chTitle,
            courseRef: course._id,
            board: c.board,
            classLevel: c.classLevel,
            subject: c.subject,
            description: `Key concepts and solved problems for ${chTitle} (${c.board} Class ${c.classLevel}).`,
            order: i + 1,
            sequenceNumber: i + 1
          }
        },
        { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true }
      );

      chapterMap[`${c.board}|${c.classLevel}|${c.subject}|${chTitle}`] = { chapter, course, subjectDoc, classDoc: classDocs[c.classNum] };

      const topic = await Topic.findOneAndUpdate(
        { chapterRef: chapter._id, title: `${chTitle} — Core Concepts` },
        {
          $set: {
            title: `${chTitle} — Core Concepts`,
            chapterRef: chapter._id,
            description: `Conceptual walkthrough and practice formulas for ${chTitle}.`,
            sequenceNumber: 1
          }
        },
        { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true }
      );

      const lesson = await Lesson.findOneAndUpdate(
        { topicRef: topic._id, title: `${chTitle} Lesson 1: Fundamentals` },
        {
          $set: {
            title: `${chTitle} Lesson 1: Fundamentals`,
            description: `Structured video notes and key exam takeaways for ${chTitle}.`,
            courseRef: course._id,
            chapterRef: chapter._id,
            topicRef: topic._id,
            sequenceNumber: 1,
            duration: '25m',
            isPreview: i === 0,
            status: 'Published'
          }
        },
        { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true }
      );

      await Topic.findByIdAndUpdate(topic._id, { $addToSet: { lessons: lesson._id } });
      await Chapter.findByIdAndUpdate(chapter._id, { $addToSet: { topics: topic._id } });
    }
  }

  // Enroll demo student into first 2 courses (idempotent)
  for (const course of courseDocs.slice(0, 2)) {
    await Enrollment.findOneAndUpdate(
      { student: student._id, course: course._id },
      { $setOnInsert: { student: student._id, course: course._id, status: 'Active', progressPercentage: 33 } },
      { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true }
    );
    await Progress.findOneAndUpdate(
      { studentRef: student._id, courseRef: course._id },
      { $setOnInsert: { studentRef: student._id, courseRef: course._id, completionPercentage: 33 } },
      { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true }
    );
    await Student.findByIdAndUpdate(student._id, { $addToSet: { enrolledCourses: course._id } });
  }

  return { classDocs, subjectDocs, courseDocs, chapterMap };
}

async function seedQuestionsAndQuizzes(teacher, curriculum) {
  const savedQuestions = [];
  for (const q of QUESTION_BANK_SEED) {
    const key = `${q.board}|${q.classLevel}|${q.subject}|${q.chapter}`;
    const ctx = curriculum.chapterMap[key];
    const doc = await Question.findOneAndUpdate(
      { board: q.board, classLevel: q.classLevel, subject: q.subject, chapter: q.chapter, questionText: q.questionText },
      {
        $set: {
          ...q,
          courseRef: ctx?.course?._id,
          chapterRef: ctx?.chapter?._id,
          subjectRef: ctx?.subjectDoc?._id,
          classRef: ctx?.classDoc?._id,
          createdBy: teacher._id,
          createdByRole: 'Teacher'
        }
      },
      { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true }
    );
    savedQuestions.push(doc);
  }

  const quizSpecs = [
    { title: 'CBSE Class 10 Mathematics Board Practice Test', board: 'CBSE', classLevel: '10', subject: 'Mathematics', chapter: 'Quadratic Equations', duration: 20, difficulty: 'Medium' },
    { title: 'CBSE Class 10 Science Rapid Revision Quiz', board: 'CBSE', classLevel: '10', subject: 'Science', chapter: 'Electricity', duration: 15, difficulty: 'Medium' },
    { title: 'ICSE Class 10 Physics Mock Quiz', board: 'ICSE', classLevel: '10', subject: 'Physics', chapter: 'Force, Work, Power and Energy', duration: 20, difficulty: 'Medium' },
    { title: 'ICSE Class 10 GST & Chemistry Mixed Challenge', board: 'ICSE', classLevel: '10', subject: 'Mathematics', chapter: 'GST and Banking', duration: 15, difficulty: 'Hard' }
  ];

  const savedQuizzes = [];
  for (const spec of quizSpecs) {
    const matching = savedQuestions.filter(
      (q) => q.board === spec.board && q.classLevel === spec.classLevel && q.subject === spec.subject
    );
    const maxMarks = matching.reduce((s, q) => s + (q.marks || 1), 0) || 10;
    const courseMatch = curriculum.courseDocs.find(
      (c) => c.board === spec.board && c.classLevel === spec.classLevel && c.subject === spec.subject
    );

    const quiz = await Quiz.findOneAndUpdate(
      { title: spec.title },
      {
        $set: {
          title: spec.title,
          description: `Curated ${spec.board} Class ${spec.classLevel} ${spec.subject} assessment with instant solutions.`,
          board: spec.board,
          classLevel: spec.classLevel,
          subject: spec.subject,
          chapter: spec.chapter,
          courseRef: courseMatch?._id,
          questionIds: matching.map((q) => q._id),
          duration: spec.duration,
          passingMarks: Math.ceil(maxMarks * 0.4),
          maximumMarks: maxMarks,
          negativeMarking: false,
          shuffleQuestions: true,
          difficulty: spec.difficulty,
          createdBy: teacher._id,
          createdByRole: 'Teacher',
          published: true,
          isPublished: true,
          status: 'Active'
        }
      },
      { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true }
    );
    savedQuizzes.push(quiz);
  }

  // Seed 2 published mock Exams
  await Exam.findOneAndUpdate(
    { title: 'CBSE Class 10 All-India Mock Exam' },
    {
      $set: {
        title: 'CBSE Class 10 All-India Mock Exam',
        description: 'Full-length board practice exam for Class 10 Mathematics & Science.',
        board: 'CBSE',
        classLevel: '10',
        subject: 'Mathematics',
        type: 'mock',
        timeLimit: 60,
        attemptsAllowed: 3,
        randomizeQuestions: true,
        passingPercentage: 40,
        status: 'published',
        createdBy: teacher._id
      }
    },
    { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true }
  );

  await Exam.findOneAndUpdate(
    { title: 'ICSE Class 10 Physics Board Simulator' },
    {
      $set: {
        title: 'ICSE Class 10 Physics Board Simulator',
        description: 'Timed ICSE Physics exam covering mechanics and current electricity.',
        board: 'ICSE',
        classLevel: '10',
        subject: 'Physics',
        type: 'mock',
        timeLimit: 45,
        attemptsAllowed: 3,
        randomizeQuestions: true,
        passingPercentage: 40,
        status: 'published',
        createdBy: teacher._id
      }
    },
    { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true }
  );

  // Seed 2 Assignments linked to enrolled courses
  const nextWeek = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  for (const course of curriculum.courseDocs.slice(0, 2)) {
    await Assignment.findOneAndUpdate(
      { title: `${course.subject} Weekly Practice Sheet`, courseRef: course._id },
      {
        $set: {
          title: `${course.subject} Weekly Practice Sheet`,
          description: `Solve the selected board-level problems from ${course.title}.`,
          courseRef: course._id,
          createdBy: teacher._id,
          maximumMarks: 20,
          passingMarks: 8,
          deadline: nextWeek,
          allowResubmission: true,
          maximumAttempts: 2,
          status: 'Published'
        }
      },
      { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true }
    );
  }

  return { savedQuestions, savedQuizzes };
}

async function seedDatabase({ verbose = true } = {}) {
  const accounts = await upsertDemoAccounts();
  const curriculum = await seedCurriculum(accounts.teacher, accounts.student);
  const testData = await seedQuestionsAndQuizzes(accounts.teacher, curriculum);

  if (verbose) {
    console.log('\nEduMentor Seed Completed (idempotent):');
    console.log(`- Demo Accounts: student@edumentor.com, teacher@edumentor.com, admin@edumentor.com`);
    console.log(`- Classes: ${Object.keys(curriculum.classDocs).length}`);
    console.log(`- Subjects: ${Object.keys(curriculum.subjectDocs).length}`);
    console.log(`- Courses: ${curriculum.courseDocs.length}`);
    console.log(`- Chapters: ${Object.keys(curriculum.chapterMap).length}`);
    console.log(`- Questions: ${testData.savedQuestions.length} (CBSE & ICSE)`);
    console.log(`- Quizzes: ${testData.savedQuizzes.length}`);
  }

  return {
    accounts,
    coursesCount: curriculum.courseDocs.length,
    chaptersCount: Object.keys(curriculum.chapterMap).length,
    questionsCount: testData.savedQuestions.length,
    quizzesCount: testData.savedQuizzes.length
  };
}

if (require.main === module) {
  require('dotenv').config({ path: path.resolve(__dirname, '../.env') });
  const isProd = process.env.NODE_ENV === 'production';
  const uri = isProd
    ? process.env.MONGODB_URI || process.env.MONGO_URI
    : process.env.MONGODB_URI_DEV || process.env.MONGO_URI || 'mongodb://localhost:27017/edumentor-dev';

  if (isProd && !uri) {
    console.error('MONGODB_URI must be set in production environment');
    process.exit(1);
  }

  mongoose
    .connect(uri)
    .then(async () => {
      await seedDatabase({ verbose: true });
      await mongoose.disconnect();
      process.exit(0);
    })
    .catch(async (err) => {
      console.error('Seed failed:', err.message);
      await mongoose.disconnect().catch(() => {});
      process.exit(1);
    });
}

module.exports = { seedDatabase, QUESTION_BANK_SEED, DEMO_ACCOUNTS };
