/**
 * Mock Data for HexaAcademy.
 * Used for demo mode when backend/Firebase is not fully configured.
 */

export const MOCK_USER = {
    id: 1,
    name: 'Alex Rivera',
    email: 'alex@example.com',
    role: 'STUDENT',
    xp: 1250,
    level: 5,
    title: 'Rising Star',
    avatarUrl: null,
};

export const MOCK_TEACHER = {
    id: 2,
    name: 'Dr. Sarah Smith',
    email: 'sarah.smith@hexa.edu',
    role: 'TEACHER',
    xp: 5000,
    level: 15,
    title: 'Master Educator',
    avatarUrl: null,
};

export const MOCK_ADMIN = {
    id: 3,
    name: 'System Administrator',
    email: 'admin@hexaacademy.com',
    role: 'ADMIN',
    xp: 10000,
    level: 50,
    title: 'Architect',
    avatarUrl: null,
};

export const MOCK_COURSES = [
    {
        id: 1,
        title: 'Modern Physics: Quantum World',
        subject: 'Physics',
        grade: 10,
        modulesCount: 12,
        image: 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&q=80&w=400',
        xpReward: 500,
        description: 'Explore the fascinating quantum realm — wave-particle duality, uncertainty, and entanglement.',
    },
    {
        id: 2,
        title: 'Advanced Calculus',
        subject: 'Math',
        grade: 11,
        modulesCount: 15,
        image: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?auto=format&fit=crop&q=80&w=400',
        xpReward: 600,
        description: 'Master limits, derivatives, integrals, and real-world modelling with calculus.',
    },
    {
        id: 3,
        title: 'Organic Chemistry Basics',
        subject: 'Chemistry',
        grade: 9,
        modulesCount: 10,
        image: 'https://images.unsplash.com/photo-1532187875605-183e23241c2d?auto=format&fit=crop&q=80&w=400',
        xpReward: 450,
        description: 'From carbon bonds to functional groups — build the foundation of organic chemistry.',
    },
    {
        id: 4,
        title: 'Human Biology & Anatomy',
        subject: 'Biology',
        grade: 10,
        modulesCount: 14,
        image: 'https://images.unsplash.com/photo-1559757175-5700dde675bc?auto=format&fit=crop&q=80&w=400',
        xpReward: 520,
        description: 'Journey through every organ system — from cells to the circulatory powerhouse.',
    },
    {
        id: 5,
        title: 'Intro to Python Programming',
        subject: 'Computer Science',
        grade: 8,
        modulesCount: 18,
        image: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&q=80&w=400',
        xpReward: 700,
        description: 'Write your first programs, learn loops, functions, and build mini-projects.',
    },
    {
        id: 6,
        title: 'Earth Science: Our Planet',
        subject: 'Earth Science',
        grade: 7,
        modulesCount: 11,
        image: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&q=80&w=400',
        xpReward: 400,
        description: 'Volcanoes, tectonic plates, weather patterns — discover how our planet works.',
    },
];

export const MOCK_LEADERBOARD = [
    { id: 1, name: 'Emma Wilson', xp: 4500, level: 12, title: 'Einstein' },
    { id: 2, name: 'Liam Chen', xp: 3800, level: 10, title: 'Scholar' },
    { id: 3, name: 'Sophia Rodriguez', xp: 3200, level: 9, title: 'Scholar' },
    { id: 4, name: 'Alex Rivera (You)', xp: 1250, level: 5, title: 'Rising Star' },
    { id: 5, name: 'Noah Brown', xp: 1100, level: 4, title: 'Newcomer' },
    { id: 6, name: 'Olivia Kim', xp: 950, level: 3, title: 'Newcomer' },
    { id: 7, name: 'Ethan Patel', xp: 820, level: 3, title: 'Newcomer' },
    { id: 8, name: 'Mia Johnson', xp: 650, level: 2, title: 'Beginner' },
];

export const MOCK_ACHIEVEMENTS = [
    { id: 1, name: 'Early Bird', description: 'Complete a quiz before 8 AM', icon: '🌅', unlocked: true },
    { id: 2, name: 'Perfect Score', description: 'Get 100% on any quiz', icon: '🎯', unlocked: true },
    { id: 3, name: 'Math Wizard', description: 'Complete all Math modules in a course', icon: '🧙‍♂️', unlocked: false },
    { id: 4, name: '7-Day Streak', description: 'Login 7 days in a row', icon: '🔥', unlocked: true },
    { id: 5, name: 'Quiz Master', description: 'Complete 50 quizzes', icon: '📝', unlocked: false },
    { id: 6, name: 'Speed Demon', description: 'Finish a quiz in under 60 seconds', icon: '⚡', unlocked: false },
    { id: 7, name: 'Science Star', description: 'Earn 1,000 XP in Science courses', icon: '🔬', unlocked: false },
    { id: 8, name: 'Team Player', description: 'Join 3 different classrooms', icon: '🤝', unlocked: false },
    { id: 9, name: 'Night Owl', description: 'Study for 2 hours after 9 PM', icon: '🦉', unlocked: false },
    { id: 10, name: 'Bookworm', description: 'Complete 10 courses', icon: '📚', unlocked: false },
    { id: 11, name: 'XP Legend', description: 'Earn a total of 10,000 XP', icon: '💎', unlocked: false },
    { id: 12, name: '30-Day Streak', description: 'Login 30 days in a row', icon: '🏅', unlocked: false },
];

export const MOCK_PROGRESS_HISTORY = [
    { date: 'Mon', xp: 50 },
    { date: 'Tue', xp: 120 },
    { date: 'Wed', xp: 80 },
    { date: 'Thu', xp: 250 },
    { date: 'Fri', xp: 180 },
    { date: 'Sat', xp: 320 },
    { date: 'Sun', xp: 260 },
];

export const MOCK_CLASSROOMS = [
    {
        id: '1',
        name: 'AP Physics — Period 3',
        code: 'PHY3A',
        subject: 'Physics',
        memberCount: 28,
        teacherName: 'Dr. Sarah Smith',
    },
    {
        id: '2',
        name: 'Calculus BC — Morning',
        code: 'CALC2',
        subject: 'Math',
        memberCount: 22,
        teacherName: 'Mr. James Lin',
    },
];

export const MOCK_CLASSROOM_POSTS = [
    {
        id: 1,
        authorName: 'Dr. Sarah Smith',
        content: 'Welcome to the unit on Relativity! Please check the resources folder for the reading materials. Our next quiz is scheduled for Friday.',
        createdAt: new Date(Date.now() - 86400000).toISOString(),
        attachments: [{ name: 'Relativity_Intro.pdf', url: '#' }],
    },
    {
        id: 2,
        authorName: 'System',
        content: 'New module released: "Time Dilation and Length Contraction"',
        createdAt: new Date(Date.now() - 172800000).toISOString(),
    },
    {
        id: 3,
        authorName: 'Alex Rivera',
        content: 'Does anyone have notes on the Lorentz transformation from last class? I missed part of the lecture.',
        createdAt: new Date(Date.now() - 43200000).toISOString(),
    },
    {
        id: 4,
        authorName: 'Dr. Sarah Smith',
        content: 'Reminder: Quiz 3 on Special Relativity is now live. You have 30 minutes. Good luck! 🚀',
        createdAt: new Date(Date.now() - 7200000).toISOString(),
        attachments: [{ name: 'Quiz 3 — Special Relativity', url: '/quiz/1' }],
    },
];

export const MOCK_CLASSROOM_MEMBERS = [
    { id: 1, name: 'Alex Rivera', role: 'STUDENT', xp: 1250 },
    { id: 2, name: 'Emma Wilson', role: 'STUDENT', xp: 4500 },
    { id: 3, name: 'Liam Chen', role: 'STUDENT', xp: 3800 },
    { id: 4, name: 'Sophia Rodriguez', role: 'STUDENT', xp: 3200 },
    { id: 5, name: 'Noah Brown', role: 'STUDENT', xp: 1100 },
    { id: 6, name: 'Dr. Sarah Smith', role: 'TEACHER', xp: 5000 },
];

export const MOCK_COURSE_MODULES = {
    1: [
        { id: 'm1-1', title: 'Introduction to Quantum Mechanics', description: 'Overview of the quantum world and its key principles.', xp: 40, completed: true },
        { id: 'm1-2', title: 'Wave-Particle Duality', description: 'Understanding how particles exhibit both wave and particle properties.', xp: 45, completed: true },
        { id: 'm1-3', title: 'The Uncertainty Principle', description: 'Heisenberg\'s principle and its implications for measurement.', xp: 50, completed: false },
        { id: 'm1-4', title: 'Quantum Entanglement', description: 'Exploring "spooky action at a distance" and its applications.', xp: 55, completed: false },
        { id: 'm1-5', title: 'Quantum Computing Basics', description: 'Qubits, superposition, and the future of computing.', xp: 60, completed: false },
    ],
    2: [
        { id: 'm2-1', title: 'Limits and Continuity', description: 'Foundations of calculus — approaching values and smooth functions.', xp: 35, completed: true },
        { id: 'm2-2', title: 'Derivatives and Differentiation', description: 'Rules and applications of derivatives.', xp: 45, completed: true },
        { id: 'm2-3', title: 'Applications of Derivatives', description: 'Optimization, related rates, and curve sketching.', xp: 50, completed: false },
        { id: 'm2-4', title: 'Integration Fundamentals', description: 'Definite and indefinite integrals.', xp: 55, completed: false },
        { id: 'm2-5', title: 'Real-World Modelling', description: 'Using calculus to model physics and economics problems.', xp: 60, completed: false },
    ],
    3: [
        { id: 'm3-1', title: 'Carbon and Bonding', description: 'Why carbon is the backbone of organic chemistry.', xp: 30, completed: true },
        { id: 'm3-2', title: 'Functional Groups', description: 'Alcohols, aldehydes, ketones, and more.', xp: 40, completed: false },
        { id: 'm3-3', title: 'Naming Conventions (IUPAC)', description: 'How to systematically name organic compounds.', xp: 45, completed: false },
        { id: 'm3-4', title: 'Reactions & Mechanisms', description: 'SN1, SN2, and elimination reactions explained.', xp: 55, completed: false },
    ],
    4: [
        { id: 'm4-1', title: 'Cell Biology', description: 'The building blocks of life — organelles and cell processes.', xp: 35, completed: true },
        { id: 'm4-2', title: 'Skeletal & Muscular System', description: 'Bones, joints, and how muscles produce movement.', xp: 40, completed: true },
        { id: 'm4-3', title: 'Cardiovascular System', description: 'The heart, blood flow, and the circulatory network.', xp: 45, completed: false },
        { id: 'm4-4', title: 'Nervous System', description: 'How the brain and nerves transmit signals.', xp: 50, completed: false },
    ],
    5: [
        { id: 'm5-1', title: 'Variables & Data Types', description: 'Storing and manipulating data in Python.', xp: 25, completed: true },
        { id: 'm5-2', title: 'Control Flow', description: 'If-else, loops, and logical operators.', xp: 30, completed: true },
        { id: 'm5-3', title: 'Functions & Modules', description: 'Writing reusable code blocks.', xp: 40, completed: true },
        { id: 'm5-4', title: 'Lists & Dictionaries', description: 'Working with collections of data.', xp: 45, completed: false },
        { id: 'm5-5', title: 'Mini-Projects', description: 'Build a calculator, to-do app, and quiz game.', xp: 60, completed: false },
    ],
    6: [
        { id: 'm6-1', title: 'Layers of the Earth', description: 'Crust, mantle, and core explained.', xp: 30, completed: true },
        { id: 'm6-2', title: 'Plate Tectonics', description: 'How continents drift and earthquakes happen.', xp: 40, completed: false },
        { id: 'm6-3', title: 'Volcanoes & Earthquakes', description: 'Why the Earth shakes and erupts.', xp: 45, completed: false },
        { id: 'm6-4', title: 'Weather & Climate', description: 'Atmospheric patterns and climate change.', xp: 40, completed: false },
    ],
};

export const MOCK_NOTIFICATIONS = [
    { id: 1, type: 'quiz', message: 'Special Relativity Quiz due in 2 days', time: '2h ago', read: false },
    { id: 2, type: 'achievement', message: '🎉 Achievement Unlocked: Perfect Score!', time: '5h ago', read: false },
    { id: 3, type: 'module', message: 'New module available: Quantum Entanglement', time: '1d ago', read: true },
    { id: 4, type: 'classroom', message: 'Dr. Smith posted in AP Physics — Period 3', time: '1d ago', read: true },
    { id: 5, type: 'xp', message: 'You earned 50 XP yesterday! Keep it up 🔥', time: '2d ago', read: true },
];

export const MOCK_QUIZ_QUESTIONS = [
    {
        id: 1,
        question: 'What is the speed of light in a vacuum?',
        options: [
            '3 × 10⁶ m/s',
            '3 × 10⁸ m/s',
            '3 × 10¹⁰ m/s',
            '3 × 10⁴ m/s',
        ],
        correctIndex: 1,
        explanation: 'The speed of light in a vacuum is approximately 3 × 10⁸ m/s (299,792,458 m/s), a fundamental constant in physics denoted by "c".',
        xpReward: 25,
    },
    {
        id: 2,
        question: 'Which equation represents Einstein\'s mass-energy equivalence?',
        options: [
            'F = ma',
            'E = mc²',
            'PV = nRT',
            'E = hf',
        ],
        correctIndex: 1,
        explanation: 'E = mc² states that energy equals mass multiplied by the speed of light squared, showing that mass and energy are interchangeable.',
        xpReward: 25,
    },
    {
        id: 3,
        question: 'Time dilation occurs when an observer is moving at speeds close to:',
        options: [
            'The speed of sound',
            'Terminal velocity',
            'The speed of light',
            'Escape velocity',
        ],
        correctIndex: 2,
        explanation: 'Time dilation becomes significant at relativistic speeds — a moving clock ticks slower relative to a stationary observer, as predicted by Special Relativity.',
        xpReward: 30,
    },
    {
        id: 4,
        question: 'Which particle is the carrier of the electromagnetic force?',
        options: [
            'Gluon',
            'W boson',
            'Photon',
            'Graviton',
        ],
        correctIndex: 2,
        explanation: 'The photon is the massless gauge boson that mediates the electromagnetic force between charged particles.',
        xpReward: 25,
    },
    {
        id: 5,
        question: 'What happens to the wavelength of light as its source moves toward an observer?',
        options: [
            'It increases (redshift)',
            'It stays the same',
            'It decreases (blueshift)',
            'It becomes invisible',
        ],
        correctIndex: 2,
        explanation: 'When a light source moves toward an observer, the wavelength is compressed (blueshifted) due to the Doppler effect for electromagnetic waves.',
        xpReward: 30,
    },
];
