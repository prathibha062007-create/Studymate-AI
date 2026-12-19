import type {
  SubjectCategoryGroup,
  SubjectCategoryId,
  SubjectDefinition,
} from '../types/studymate';

function makeSubject(
  name: string,
  categoryId: SubjectCategoryId,
  categoryLabel: string,
  accentColor: string,
  description: string,
  keyTopics: string[],
  suggestedQuestions: string[]
): SubjectDefinition {
  const id = `${categoryId}-${name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')}`;
  return {
    id,
    name,
    shortName: name.length > 26 ? name.split('(')[0].trim() : name,
    categoryId,
    categoryLabel,
    description,
    accentColor,
    keyTopics,
    suggestedQuestions,
  };
}

export const SUBJECT_CATEGORIES: SubjectCategoryGroup[] = [
  {
    id: 'school',
    label: 'School Education',
    educationLevel: 'School',
    summary:
      'Foundational concepts, NCERT/State board topics, step-by-step problem solving, and visual analogies.',
    accentColor: '#6D5DFC',
    subjects: [
      makeSubject(
        'Mathematics',
        'school',
        'School Education',
        '#6D5DFC',
        'Arithmetic, Algebra, Geometry, Trigonometry, Mensuration, Calculus, and Statistics.',
        ['Algebra & Quadratics', 'Trigonometry', 'Calculus Basics', 'Coordinate Geometry'],
        [
          'Solve 2x^2 - 7x + 3 = 0 step by step using the quadratic formula.',
          'Explain the Pythagorean theorem with a real-world construction example.',
          'Explain derivatives from the absolute basics using speed and distance.',
        ]
      ),
      makeSubject(
        'Physics',
        'school',
        'School Education',
        '#2563EB',
        'Motion, Force, Optics, Electricity, Magnetism, Sound, and Heat.',
        ['Laws of Motion', 'Light & Optics', 'Electricity', 'Work & Energy'],
        [
          'Explain Newton’s Second Law from scratch with a cricket ball example.',
          'How does refraction of light work in lenses and eyeglasses?',
        ]
      ),
      makeSubject(
        'Chemistry',
        'school',
        'School Education',
        '#0284C7',
        'Atoms, Periodic Table, Acids & Bases, Chemical Reactions, and Carbon Compounds.',
        ['Periodic Trends', 'Acids, Bases & Salts', 'Chemical Equations', 'Carbon Compounds'],
        [
          'How do I balance chemical equations quickly without guessing?',
          'Explain ionic vs covalent bonding with everyday examples like salt and water.',
        ]
      ),
      makeSubject(
        'Biology',
        'school',
        'School Education',
        '#059669',
        'Cell Biology, Genetics, Human Physiology, Photosynthesis, Ecology, and Evolution.',
        ['Cell Structure', 'Photosynthesis', 'Human Circulatory System', 'Genetics & DNA'],
        [
          'Explain photosynthesis step by step with its balanced equation and diagram.',
          'How do mitosis and meiosis differ in cell division?',
        ]
      ),
      makeSubject(
        'English',
        'school',
        'School Education',
        '#0EA5E9',
        'Grammar, Comprehension, Essay & Letter Writing, Literature, and Vocabulary.',
        ['Tenses & Grammar', 'Essay Writing', 'Active & Passive Voice', 'Comprehension'],
        [
          'Explain all 12 English tenses in a simple comparison table with examples.',
          'How do I structure a persuasive academic essay?',
        ]
      ),
      makeSubject(
        'Telugu',
        'school',
        'School Education',
        '#7C3AED',
        'తెలుగు వ్యాకరణం, సంధులు, సమాసాలు, పద్య భావాలు, మరియు వ్యాస రచన.',
        ['సంధులు', 'సమాసాలు', 'అలంకారాలు', 'వ్యాస రచన'],
        [
          'సవర్ణదీర్ఘ సంధి మరియు గుణ సంధిని సులభమైన ఉదాహరణలతో వివరించండి.',
          'తెలుగులో అలంకారాలు (ఉపమా, రూపక) గురించి వివరించండి.',
        ]
      ),
      makeSubject(
        'Hindi',
        'school',
        'School Education',
        '#4F46E5',
        'हिंदी व्याकरण, संधि, समास, मुहावरे, निबंध लेखन और साहित्य।',
        ['संधि और समास', 'कारक और काल', 'मुहावरे', 'निबंध लेखन'],
        [
          'समास के भेद (तत्पुरुष, द्वंद्व, बहुव्रीहि) आसान उदाहरणों के साथ समझाइए।',
          'औपचारिक पत्र लिखने का सही प्रारूप क्या है?',
        ]
      ),
      makeSubject(
        'Social Studies',
        'school',
        'School Education',
        '#6366F1',
        'Society, Culture, Governance, Map Skills, and Contemporary World Issues.',
        ['Democratic Institutions', 'Indian Heritage', 'Resources & Society'],
        ['Explain how local self-government (Panchayati Raj) works in India.']
      ),
      makeSubject(
        'History',
        'school',
        'School Education',
        '#8B5CF6',
        'Ancient, Medieval, Modern Indian & World History with timelines and cause-effect links.',
        ['Indus Valley', 'Freedom Movement', 'Industrial Revolution', 'World Wars'],
        ['Summarize the key turning points of the Indian National Movement (1885–1947).']
      ),
      makeSubject(
        'Geography',
        'school',
        'School Education',
        '#0284C7',
        'Physical Geography, Climate, Monsoon Systems, Rivers, Soils, and Resource Maps.',
        ['Plate Tectonics', 'Indian Monsoon', 'River Systems', 'Climate Zones'],
        ['Why does India experience southwest and northeast monsoons? Explain simply.']
      ),
      makeSubject(
        'Civics',
        'school',
        'School Education',
        '#3B82F6',
        'Constitution, Fundamental Rights, Parliament, Judiciary, and Citizen Duties.',
        ['Fundamental Rights', 'Parliament Structure', 'Federalism', 'Electoral System'],
        ['Explain the 6 Fundamental Rights in the Indian Constitution with examples.']
      ),
      makeSubject(
        'Economics',
        'school',
        'School Education',
        '#4F46E5',
        'Demand & Supply, GDP, Inflation, Banking, Fiscal Policy, and Trade.',
        ['Supply & Demand', 'GDP & National Income', 'Money & Banking', 'Inflation'],
        ['Explain the Law of Demand and Elasticity with a real-world price example.']
      ),
      makeSubject(
        'Environmental Science',
        'school',
        'School Education',
        '#10B981',
        'Ecosystems, Biodiversity, Climate Change, Renewable Energy, and Sustainability.',
        ['Food Webs', 'Carbon Cycle', 'Biodiversity Conservation', 'Clean Energy'],
        ['Explain the greenhouse effect vs global warming with practical solutions.']
      ),
      makeSubject(
        'Computer Science',
        'school',
        'School Education',
        '#5B4DF0',
        'Number Systems, Logic, Algorithms, Python/SQL basics, and Cyber Safety.',
        ['Binary & Hexadecimal', 'Python Basics', 'SQL Queries', 'Computer Networks'],
        ['How do you convert a decimal number to binary and hexadecimal step by step?']
      ),
    ],
  },
  {
    id: 'engineering',
    label: 'Engineering & Technology',
    educationLevel: 'Engineering',
    summary:
      'University engineering core courses, circuit analysis, derivations, algorithms, and system design.',
    accentColor: '#3B82F6',
    subjects: [
      makeSubject(
        'Electronics and Communication Engineering (ECE)',
        'engineering',
        'Engineering & Technology',
        '#7C3AED',
        'Semiconductor Devices, Analog Circuits, Op-Amps, EM Waves, and Embedded Systems.',
        ['BJT & MOSFET', 'Op-Amp Circuits', 'Waveguides', 'Microcontrollers'],
        ['Derive the voltage gain of an inverting Op-Amp with a circuit diagram.']
      ),
      makeSubject(
        'Electrical Engineering (EEE)',
        'engineering',
        'Engineering & Technology',
        '#2563EB',
        'Electrical Machines, Power Systems, Control Systems, Transformers, and Power Electronics.',
        ['Transformers', 'Induction Motors', 'Load Flow Analysis', 'PID Controllers'],
        ['Explain how a 3-phase induction motor produces a rotating magnetic field.']
      ),
      makeSubject(
        'Computer Science Engineering (CSE)',
        'engineering',
        'Engineering & Technology',
        '#4F46E5',
        'DSA, Operating Systems, DBMS, Compiler Design, Computer Architecture, and Networks.',
        ['DSA & Graphs', 'OS Deadlocks', 'DBMS BCNF', 'TCP/IP & Routing'],
        ['Explain database normalization (1NF to BCNF) with a clear table example.']
      ),
      makeSubject(
        'Mechanical Engineering',
        'engineering',
        'Engineering & Technology',
        '#0284C7',
        'Thermodynamics, Fluid Mechanics, Strength of Materials, Kinematics, and Heat Transfer.',
        ['Carnot Cycle', 'Bernoulli Equation', 'Bending Moment Diagrams', 'Heat Exchangers'],
        ['Explain the four processes of a Carnot cycle with a P-V diagram and efficiency formula.']
      ),
      makeSubject(
        'Civil Engineering',
        'engineering',
        'Engineering & Technology',
        '#0EA5E9',
        'Structural Analysis, Geotechnical Engineering, Concrete Technology, Surveying, and Hydraulics.',
        ['Shear Force & Bending', 'Soil Mechanics', 'RCC Beam Design', 'Surveying'],
        ['How do you draw Shear Force and Bending Moment diagrams for a simply supported beam?']
      ),
      makeSubject(
        'Information Technology',
        'engineering',
        'Engineering & Technology',
        '#6366F1',
        'Web Architecture, Cloud Computing, Cybersecurity, Distributed Systems, and DevOps.',
        ['REST & GraphQL', 'Cloud Architecture', 'TLS & Encryption', 'Containers'],
        ['Explain how HTTPS TLS handshake keeps web traffic secure step by step.']
      ),
      makeSubject(
        'Artificial Intelligence and Machine Learning',
        'engineering',
        'Engineering & Technology',
        '#6D5DFC',
        'Linear Regression, Gradient Descent, Neural Networks, Transformers, and Evaluation Metrics.',
        ['Gradient Descent', 'Backpropagation', 'CNNs & Transformers', 'Bias-Variance Tradeoff'],
        ['Explain gradient descent and learning rate with a clear intuition and formula.']
      ),
      makeSubject(
        'Data Science',
        'engineering',
        'Engineering & Technology',
        '#3B82F6',
        'Statistical Inference, Feature Engineering, Hypothesis Testing, Clustering, and Visualization.',
        ['Hypothesis Testing', 'PCA & Dimensionality', 'Random Forests', 'A/B Testing'],
        ['Explain p-value and statistical significance using a simple real-world experiment.']
      ),
      makeSubject(
        'VLSI Design',
        'engineering',
        'Engineering & Technology',
        '#7C3AED',
        'CMOS Inverter, Stick Diagrams, Static Timing Analysis, Verilog HDL, and Low-Power Design.',
        ['CMOS Fabrication', 'Static Timing Analysis', 'Verilog RTL', 'Scaling & Leakage'],
        ['Explain setup time, hold time, and clock skew in VLSI Static Timing Analysis.']
      ),
      makeSubject(
        'Digital Electronics',
        'engineering',
        'Engineering & Technology',
        '#6366F1',
        'Boolean Algebra, K-Maps, Combinational Logic, Flip-Flops, Counters, and FSMs.',
        ['K-Map Simplification', 'Multiplexers', 'JK & D Flip-Flops', 'Synchronous Counters'],
        ['Simplify F(A,B,C,D) = Σm(0,1,2,5,8,9,10) using a 4-variable Karnaugh Map.']
      ),
      makeSubject(
        'Network Theory',
        'engineering',
        'Engineering & Technology',
        '#2563EB',
        'KVL/KCL, Nodal & Mesh Analysis, Thevenin/Norton, Transient Response, and Two-Port Networks.',
        ['Thevenin Theorem', 'RLC Transients', 'Laplace Circuit Analysis', 'Z & Y Parameters'],
        ['Solve an RLC series circuit transient response step by step using Laplace transforms.']
      ),
      makeSubject(
        'Signals and Systems',
        'engineering',
        'Engineering & Technology',
        '#4F46E5',
        'LTI Systems, Convolution, Fourier Series/Transform, Laplace, Z-Transform, and Sampling.',
        ['Convolution Integral', 'Fourier Transform', 'Z-Transform & ROC', 'Nyquist Theorem'],
        ['Explain the Region of Convergence (ROC) in Z-transforms and how it determines stability.']
      ),
      makeSubject(
        'Communication Systems',
        'engineering',
        'Engineering & Technology',
        '#0284C7',
        'AM/FM Modulation, PCM, BPSK/QAM, Information Theory, Channel Capacity, and Noise Analysis.',
        ['AM & FM Equations', 'PCM & Quantization', 'Shannon Capacity', 'QPSK & BER'],
        ['Derive Shannon’s channel capacity theorem C = B log2(1 + S/N) and its practical meaning.']
      ),
      makeSubject(
        'Programming and Software Development',
        'engineering',
        'Engineering & Technology',
        '#5B4DF0',
        'C, C++, Java, Python, OOP Design Patterns, Git, Testing, and Clean Architecture.',
        ['C Pointers & Memory', 'C++ OOP & STL', 'Java Concurrency', 'Python & Algorithms'],
        ['Explain pointers vs references in C/C++ with a clear memory layout diagram.']
      ),
    ],
  },
  {
    id: 'degree',
    label: 'Degree & Higher Education',
    educationLevel: 'Degree & Higher Ed',
    summary:
      'Undergraduate & postgraduate tracks across Engineering, Science, Commerce, Management, Humanities, and Health.',
    accentColor: '#7C3AED',
    subjects: [
      makeSubject(
        'B.Tech & M.Tech Subjects',
        'degree',
        'Degree & Higher Ed',
        '#5B4DF0',
        'Advanced Engineering Mathematics, Research Methodology, Optimization, and Specialization Core.',
        ['Engineering Mathematics', 'Optimization Methods', 'Research Design', 'Core Electives'],
        ['Explain linear programming simplex method steps with a clear optimization problem.']
      ),
      makeSubject(
        'B.Sc & M.Sc Subjects',
        'degree',
        'Degree & Higher Ed',
        '#2563EB',
        'Real Analysis, Quantum Mechanics, Organic Synthesis, Molecular Biology, and Statistics.',
        ['Real & Complex Analysis', 'Quantum Mechanics', 'Spectroscopy', 'Biostatistics'],
        ['Explain the Schrödinger wave equation and physical meaning of |ψ|^2.']
      ),
      makeSubject(
        'B.Com & M.Com Subjects',
        'degree',
        'Degree & Higher Ed',
        '#0284C7',
        'Financial Accounting, Corporate Law, Taxation, Cost Accounting, Auditing, and Finance.',
        ['Balance Sheet & P&L', 'Cost Accounting', 'GST & Direct Tax', 'Auditing Standards'],
        ['Explain the difference between Trial Balance, Income Statement, and Balance Sheet with examples.']
      ),
      makeSubject(
        'BBA & MBA Subjects',
        'degree',
        'Degree & Higher Ed',
        '#7C3AED',
        'Organizational Behavior, Marketing Strategy, Corporate Finance, Operations, and Supply Chain.',
        ['Porter Five Forces', 'NPV & IRR', 'Marketing Mix (4Ps)', 'Operations Management'],
        ['How do you calculate Net Present Value (NPV) and decide whether to invest in a project?']
      ),
      makeSubject(
        'BA & MA Subjects',
        'degree',
        'Degree & Higher Ed',
        '#6366F1',
        'Political Science, Sociology, Psychology, Public Administration, Literature, and Philosophy.',
        ['Political Theory', 'Cognitive Psychology', 'Social Research Methods', 'Literary Criticism'],
        ['Compare classical conditioning and operant conditioning in psychology with real examples.']
      ),
      makeSubject(
        'Pharmacy',
        'degree',
        'Degree & Higher Ed',
        '#059669',
        'Pharmacology, Pharmaceutics, Medicinal Chemistry, Pharmacokinetics, and Dosage Forms.',
        ['ADME Pharmacokinetics', 'Mechanism of Action', 'Bioavailability', 'Drug Formulations'],
        ['Explain first-pass metabolism and how it affects oral drug bioavailability.']
      ),
      makeSubject(
        'Agriculture',
        'degree',
        'Degree & Higher Ed',
        '#10B981',
        'Agronomy, Soil Science, Plant Breeding, Crop Protection, Irrigation, and Agri-Economics.',
        ['Soil Fertility & NPK', 'Crop Rotation', 'Integrated Pest Mgmt', 'Drip Irrigation'],
        ['Explain nitrogen fixation in leguminous crops and its role in sustainable farming.']
      ),
      makeSubject(
        'Law',
        'degree',
        'Degree & Higher Ed',
        '#4F46E5',
        'Constitutional Law, Contract Act, Criminal Law, Jurisprudence, Tort Law, and IPR.',
        ['Elements of a Contract', 'Constitutional Writs', 'Tort Liability', 'Intellectual Property'],
        ['Explain the 5 Constitutional Writs (Habeas Corpus, Mandamus, etc.) with practical cases.']
      ),
      makeSubject(
        'Nursing',
        'degree',
        'Degree & Higher Ed',
        '#0EA5E9',
        'Anatomy, Nursing Foundations, Pharmacology Basics, Community Health, and Patient Care Plans.',
        ['Vital Signs Assessment', 'Infection Control', 'Fluid & Electrolytes', 'Care Planning'],
        ['Explain the nursing process (ADPIE) step by step with an educational clinical scenario.']
      ),
      makeSubject(
        'Medical & Allied Health Sciences',
        'degree',
        'Degree & Higher Ed',
        '#0284C7',
        'Educational foundations in Human Anatomy, Physiology, Biochemistry, Pathology, and Microbiology.',
        ['Human Physiology', 'Metabolic Pathways', 'Immunology Basics', 'Microbiology'],
        ['Explain the cardiac cycle (systole, diastole, and ECG P-QRS-T waves) for medical study.']
      ),
    ],
  },
  {
    id: 'competitive',
    label: 'Competitive Examinations',
    educationLevel: 'Competitive Exams',
    summary:
      'Exam-oriented shortcuts, previous-year concepts, formula sheets, and timed mock problem strategies.',
    accentColor: '#4F46E5',
    subjects: [
      makeSubject(
        'GATE',
        'competitive',
        'Competitive Exams',
        '#5B4DF0',
        'GATE CS, ECE, EE, ME, CE core syllabus, Engineering Maths, and General Aptitude.',
        ['GATE Core Concepts', 'Engineering Maths', 'Numerical Ability', 'Previous Year Patterns'],
        ['Give me a GATE-level explanation and trick to solve pipelining speedup & hazard questions.']
      ),
      makeSubject(
        'EAMCET / EAPCET',
        'competitive',
        'Competitive Exams',
        '#2563EB',
        'MPC & BiPC speed techniques, key Physics/Chemistry/Maths formulas, and elimination tips.',
        ['Quick Maths Shortcuts', 'Physics Formula Drills', 'Organic Name Reactions', 'BiPC Biology'],
        ['Share high-weightage EAPCET Physics formulas and shortcuts for Electrostatics.']
      ),
      makeSubject(
        'JEE',
        'competitive',
        'Competitive Exams',
        '#4F46E5',
        'JEE Main & Advanced Mechanics, Electrodynamics, Calculus, Coordinate Geometry, and Organic.',
        ['JEE Mechanics', 'Definite Integration', 'Organic Mechanisms', 'Chemical Equilibrium'],
        ['Solve a JEE Advanced level rotational mechanics rolling-without-slipping problem step by step.']
      ),
      makeSubject(
        'NEET',
        'competitive',
        'Competitive Exams',
        '#059669',
        'NCERT Line-by-Line Biology, Human Physiology, Genetics, Organic Chemistry, and Physics.',
        ['Human Physiology', 'Plant Physiology', 'NCERT Genetics', 'Biomolecules'],
        ['Explain the counter-current mechanism in kidney nephrons for NEET Biology in simple steps.']
      ),
      makeSubject(
        'UPSC',
        'competitive',
        'Competitive Exams',
        '#7C3AED',
        'Indian Polity, Economy, Modern History, Geography, Environment, Ethics, and Answer Writing.',
        ['Polity & Governance', 'Macroeconomics', 'Environment & Ecology', 'Mains Answer Structure'],
        ['How do I structure a balanced 150-word UPSC Mains answer on Federalism?']
      ),
      makeSubject(
        'SSC',
        'competitive',
        'Competitive Exams',
        '#0284C7',
        'SSC CGL/CHSL Quantitative Aptitude, Reasoning, General Awareness, and English.',
        ['Percentage & Ratios', 'Geometry Tricks', 'Syllogism', 'Idioms & Error Spotting'],
        ['Teach me fast percentage-to-fraction shortcuts for SSC CGL Quantitative Aptitude.']
      ),
      makeSubject(
        'Banking',
        'competitive',
        'Competitive Exams',
        '#3B82F6',
        'IBPS/SBI PO Data Interpretation, Puzzles, Seating Arrangement, Simplification, and Banking Awareness.',
        ['Data Interpretation', 'Circular Puzzles', 'Compound Interest', 'Repo & Monetary Policy'],
        ['How do I solve circular seating arrangement puzzles quickly in Banking Prelims?']
      ),
      makeSubject(
        'CAT',
        'competitive',
        'Competitive Exams',
        '#6366F1',
        'VARC Reading Comprehension, DILR Caselets, and QA Number Systems & Permutations.',
        ['RC Inference', 'DILR Sets', 'Number Systems', 'Time, Speed & Distance'],
        ['Explain Remainder Theorem and Euler totient tricks for CAT Quantitative Ability.']
      ),
      makeSubject(
        'GRE',
        'competitive',
        'Competitive Exams',
        '#6D5DFC',
        'GRE Quantitative Comparison, Text Completion, Sentence Equivalence, and Analytical Writing.',
        ['Quant Comparison', 'Data Analysis', 'High-Frequency Vocab', 'Issue Essay Structure'],
        ['Walk through GRE Quantitative Comparison traps with negative numbers and fractions.']
      ),
      makeSubject(
        'IELTS',
        'competitive',
        'Competitive Exams',
        '#0EA5E9',
        'IELTS Academic/General Writing Task 1 & 2, Speaking Part 1–3, Reading, and Band 8+ vocabulary.',
        ['Task 2 Essay Coherence', 'Task 1 Graph Reports', 'Speaking Fluency', 'True/False/Not Given'],
        ['Show me a Band 8 structure and vocabulary upgrade for IELTS Writing Task 2.']
      ),
      makeSubject(
        'TOEFL',
        'competitive',
        'Competitive Exams',
        '#0284C7',
        'TOEFL iBT Reading Inference, Integrated Writing, Academic Discussion, and Speaking Templates.',
        ['Integrated Writing', 'Academic Discussion', 'Speaking Templates', 'Listening Notes'],
        ['Give me a crisp 45-second speaking template for TOEFL Independent Speaking.']
      ),
      makeSubject(
        'Other Competitive Examinations',
        'competitive',
        'Competitive Exams',
        '#4F46E5',
        'CLAT, NDA, CDS, RRB, State PSCs, UGC NET, and Olympiad preparation.',
        ['General Studies', 'Logical Reasoning', 'Legal & Current Affairs', 'Olympiad Problem Solving'],
        ['Build a high-yield revision strategy for State PSC General Studies and Current Affairs.']
      ),
    ],
  },
  {
    id: 'professional',
    label: 'Professional Skills',
    educationLevel: 'Professional Skills',
    summary:
      'Career-ready programming, communication, interview mastery, data analysis, and business acumen.',
    accentColor: '#0EA5E9',
    subjects: [
      makeSubject(
        'Programming',
        'professional',
        'Professional Skills',
        '#3B82F6',
        'Production C, C++, Java, Python, TypeScript, SQL, and coding interview patterns.',
        ['Sliding Window & DP', 'System Coding', 'Clean Code', 'SQL Optimization'],
        ['Explain the Sliding Window pattern in Python with a maximum subarray example.']
      ),
      makeSubject(
        'Communication Skills',
        'professional',
        'Professional Skills',
        '#0EA5E9',
        'Structured speaking, active listening, persuasive presentations, and workplace emails.',
        ['Executive Clarity', 'Email Writing', 'Presentation Flow', 'Conflict Resolution'],
        ['How do I write a concise, polite follow-up email after a project meeting?']
      ),
      makeSubject(
        'English Speaking',
        'professional',
        'Professional Skills',
        '#0284C7',
        'Daily spoken fluency, pronunciation tips, sentence phrasing, and confidence building.',
        ['Daily Conversation', 'Common Mistakes', 'Fluency Drills', 'Polite Phrasing'],
        ['Give me 10 natural phrases to sound more fluent and polite in daily English conversations.']
      ),
      makeSubject(
        'Aptitude and Reasoning',
        'professional',
        'Professional Skills',
        '#6366F1',
        'Placement aptitude: Permutations, Probability, Time & Work, Blood Relations, and Series.',
        ['Time & Work', 'Probability', 'Logical Puzzles', 'Number Series'],
        ['Solve a Pipes & Cisterns placement aptitude problem using the LCM efficiency method.']
      ),
      makeSubject(
        'Interview Preparation',
        'professional',
        'Professional Skills',
        '#5B4DF0',
        'HR behavioral answers (STAR method), technical round prep, and project storytelling.',
        ['Tell Me About Yourself', 'STAR Behavioral', 'Technical Deep Dive', 'Questions to Ask'],
        ['Help me craft a strong 60-second "Tell me about yourself" answer for a fresher interview.']
      ),
      makeSubject(
        'Resume Preparation',
        'professional',
        'Professional Skills',
        '#7C3AED',
        'ATS-friendly bullet points, action verbs, quantifying impact, and fresher/experienced layouts.',
        ['Action-Impact Bullets', 'ATS Keywords', 'Project Framing', 'Summary Statement'],
        ['Rewrite a weak project bullet point into an impactful ATS-ready achievement bullet.']
      ),
      makeSubject(
        'Data Analysis',
        'professional',
        'Professional Skills',
        '#2563EB',
        'Excel/Sheets formulas, SQL joins & aggregations, Python Pandas, and KPI dashboards.',
        ['SQL Window Functions', 'Pandas Dataframes', 'Pivot Tables', 'Storytelling with Data'],
        ['Explain SQL INNER JOIN vs LEFT JOIN vs GROUP BY with a concrete sales table example.']
      ),
      makeSubject(
        'Digital Marketing',
        'professional',
        'Professional Skills',
        '#4F46E5',
        'SEO fundamentals, content funnels, paid acquisition metrics (CAC/ROAS), and analytics.',
        ['On-Page SEO', 'Conversion Funnels', 'CTR, CPC & ROAS', 'Content Strategy'],
        ['Explain CAC, LTV, and ROAS with a simple e-commerce campaign calculation.']
      ),
      makeSubject(
        'Business Management',
        'professional',
        'Professional Skills',
        '#6D5DFC',
        'Strategic planning, OKRs, Agile/Scrum project execution, and team leadership.',
        ['OKRs & KPIs', 'Agile & Scrum', 'SWOT Analysis', 'Stakeholder Mgmt'],
        ['Explain how OKRs work with a realistic quarterly example for a product team.']
      ),
      makeSubject(
        'Financial Literacy',
        'professional',
        'Professional Skills',
        '#059669',
        'Budgeting, Compound Interest, Mutual Funds, Risk vs Return, Taxes, and Credit Health.',
        ['Compounding Math', 'Emergency Fund', 'Asset Allocation', 'Inflation Impact'],
        ['Explain the Rule of 72 and compound interest with a 10-year monthly savings example.']
      ),
    ],
  },
];

export const ALL_SUBJECTS: SubjectDefinition[] = SUBJECT_CATEGORIES.flatMap(
  (c) => c.subjects
);

// Keep SUBJECTS exported for backward compatibility and dashboard progress tracking
export const SUBJECTS: SubjectDefinition[] = [
  ALL_SUBJECTS.find((s) => s.name === 'Mathematics')!,
  ALL_SUBJECTS.find((s) => s.name === 'Physics')!,
  ALL_SUBJECTS.find((s) => s.name === 'Chemistry')!,
  ALL_SUBJECTS.find((s) => s.name === 'Computer Science')!,
  ALL_SUBJECTS.find(
    (s) => s.name === 'Electronics and Communication Engineering (ECE)'
  )!,
  ALL_SUBJECTS.find(
    (s) => s.name === 'Programming and Software Development'
  )!,
  ALL_SUBJECTS.find((s) => s.name === 'Digital Electronics')!,
  ALL_SUBJECTS.find((s) => s.name === 'English')!,
];

export const AUTO_DETECT_SUBJECT: SubjectDefinition = {
  id: 'auto-detect',
  name: 'Auto-Detect (Any Subject)',
  shortName: 'Auto-Detect',
  categoryId: 'school',
  categoryLabel: 'Universal AI',
  description:
    'Ask a question from ANY academic field, competitive exam, or skill—StudyMate AI automatically detects the subject and adapts the explanation.',
  accentColor: '#5B4DF0',
  keyTopics: [
    'All School & College Subjects',
    'Engineering & Sciences',
    'Competitive Exams',
    'Any Custom Topic',
  ],
  suggestedQuestions: [
    'Explain Newton’s Second Law from absolute basics with a cricket ball example.',
    'What is the difference between Fiscal Policy and Monetary Policy in UPSC Economics?',
    'Explain CMOS inverter power dissipation (static vs dynamic) in VLSI.',
    'How do I answer "Tell me about a time you solved a hard problem" using the STAR method?',
  ],
};

export function createCustomSubject(customName: string): SubjectDefinition {
  const clean = customName.trim().slice(0, 80) || 'General Studies';
  return {
    id: `custom-${clean.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
    name: clean,
    shortName: clean,
    categoryId: 'degree',
    categoryLabel: 'Custom Subject',
    description: `Dedicated AI tutor, notes, quizzes, and study support for ${clean}.`,
    accentColor: '#5B4DF0',
    keyTopics: [`Core Concepts in ${clean}`, 'Formulas & Examples', 'Exam Practice'],
    suggestedQuestions: [
      `Introduce ${clean} from the absolute basics with a practical real-world example.`,
      `What are the most important foundational concepts and formulas in ${clean}?`,
      `Give me 3 practice questions with step-by-step solutions in ${clean}.`,
    ],
  };
}

export const GENERAL_SUGGESTED_QUESTIONS: string[] =
  AUTO_DETECT_SUBJECT.suggestedQuestions;
