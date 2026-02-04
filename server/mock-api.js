// Mock API Server for MVP
const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

// Mock data
const mockQuestions = [
  {
    id: 1,
    topic: "Education",
    question: "Do you think university education is necessary for success?",
    difficulty: "medium",
    type: "speaking"
  },
  {
    id: 2,
    topic: "Technology", 
    question: "How has technology changed the way people communicate?",
    difficulty: "easy",
    type: "speaking"
  },
  {
    id: 3,
    topic: "Environment",
    question: "What can individuals do to help protect the environment?",
    difficulty: "hard",
    type: "speaking"
  }
];

const mockAnswers = [
  {
    id: 1,
    questionId: 1,
    answer: "While university education provides valuable knowledge and skills, it's not the only path to success. Many successful entrepreneurs and professionals have achieved great things through practical experience and self-learning.",
    score: 7.5,
    feedback: "Good structure and vocabulary. Consider adding more specific examples."
  }
];

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'healthy', timestamp: new Date().toISOString() });
});

// Get IELTS questions
app.get('/ielts-questions', (req, res) => {
  res.json({ questions: mockQuestions });
});

// Get question by ID
app.get('/ielts-questions/:id', (req, res) => {
  const question = mockQuestions.find(q => q.id === parseInt(req.params.id));
  if (!question) return res.status(404).json({ error: 'Question not found' });
  res.json({ question });
});

// Get answers for question
app.get('/ielts-questions/:id/answers', (req, res) => {
  const answers = mockAnswers.filter(a => a.questionId === parseInt(req.params.id));
  res.json({ answers });
});

// AI chat endpoint
app.post('/chat', async (req, res) => {
  const { message, questionId } = req.body;
  
  // Simulate AI response delay
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  const responses = [
    "That's an interesting perspective. Let me help you improve your answer.",
    "Great start! Here are some vocabulary suggestions for your response.",
    "I notice you're using good sentence structures. Let's work on fluency.",
    "Your answer shows good understanding of the topic. Let's enhance it further."
  ];
  
  const randomResponse = responses[Math.floor(Math.random() * responses.length)];
  
  res.json({
    response: randomResponse,
    suggestions: [
      "Try using more advanced vocabulary",
      "Consider adding specific examples",
      "Work on sentence variety and complexity"
    ],
    score: Math.random() * 2 + 6 // Random score between 6-8
  });
});

// User authentication (mock)
app.post('/auth/login', (req, res) => {
  const { email, password } = req.body;
  
  if (email === 'demo@ragbot.com' && password === 'demo123') {
    res.json({
      user: {
        id: 1,
        email: 'demo@ragbot.com',
        name: 'Demo User'
      },
      token: 'demo-token-123'
    });
  } else {
    res.status(401).json({ error: 'Invalid credentials' });
  }
});

// User registration
app.post('/auth/register', (req, res) => {
  const { email, password, name } = req.body;
  
  res.json({
    user: {
      id: Date.now(),
      email,
      name
    },
    token: `demo-token-${Date.now()}`
  });
});

// Admin setup endpoint
app.post('/admin/setup', (req, res) => {
  const { adminKey } = req.body;
  
  // Check if the admin key is correct
  if (adminKey === 'duckielts2024') {
    res.json({
      success: true,
      message: 'Admin access granted',
      isAdmin: true
    });
  } else {
    res.status(401).json({
      success: false,
      error: 'Invalid admin key'
    });
  }
});

// Admin check endpoint
app.get('/admin/check', (req, res) => {
  const authHeader = req.headers.authorization;
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ isAdmin: false });
  }
  
  // For demo purposes, accept any valid token format
  // In production, you would validate the JWT token properly
  const token = authHeader.substring(7);
  if (token && token.length > 10) {
    res.json({ isAdmin: true });
  } else {
    res.status(401).json({ isAdmin: false });
  }
});

// Admin users management
app.get('/admin/users', (req, res) => {
  // Mock users data with more realistic entries
  const users = [
    {
      id: 1,
      email: 'demo@ragbot.com',
      name: 'Demo User',
      created_at: new Date().toISOString(),
      last_sign_in_at: new Date().toISOString()
    },
    {
      id: 2,
      email: 'student@example.com',
      name: 'Alice Wang',
      created_at: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
      last_sign_in_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      id: 3,
      email: 'john.doe@test.com',
      name: 'John Doe',
      created_at: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
      last_sign_in_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
    }
  ];
  
  console.log('Sending users:', JSON.stringify(users, null, 2));
  res.json({ users });
});

// Delete user
app.delete('/admin/users/:id', (req, res) => {
  const userId = req.params.id;
  console.log(`Deleting user with ID: ${userId}`);
  
  // In a real implementation, you would delete from database
  // For mock, we just return success
  res.json({
    success: true,
    message: `User ${userId} deleted successfully`
  });
});

// Update user
app.put('/admin/users/:id', (req, res) => {
  const userId = req.params.id;
  const { profile } = req.body;
  console.log(`Updating user ${userId} with:`, profile);
  
  // In a real implementation, you would update in database
  // For mock, we just return success
  res.json({
    success: true,
    message: `User ${userId} updated successfully`,
    user: {
      id: userId,
      ...profile,
      updated_at: new Date().toISOString()
    }
  });
});

// Admin questions management
app.get('/admin/questions', (req, res) => {
  res.json({ questions: mockQuestions });
});

app.post('/admin/questions', (req, res) => {
  const newQuestion = {
    id: Date.now(),
    ...req.body,
    created_at: new Date().toISOString()
  };
  mockQuestions.push(newQuestion);
  res.json({ question: newQuestion });
});

// Admin answers management  
app.get('/admin/answers', (req, res) => {
  res.json({ answers: mockAnswers });
});

app.post('/admin/answers', (req, res) => {
  const newAnswer = {
    id: Date.now(),
    ...req.body,
    created_at: new Date().toISOString()
  };
  mockAnswers.push(newAnswer);
  res.json({ answer: newAnswer });
});

app.listen(PORT, () => {
  console.log(`Mock API Server running on http://localhost:${PORT}`);
  console.log('Endpoints available:');
  console.log('- GET  /health');
  console.log('- GET  /ielts-questions');
  console.log('- GET  /ielts-questions/:id');
  console.log('- POST /chat');
  console.log('- POST /auth/login');
  console.log('- POST /auth/register');
  console.log('- POST /admin/setup');
  console.log('- GET  /admin/check');
  console.log('- GET  /admin/users');
  console.log('- GET  /admin/questions');
  console.log('- POST /admin/questions');
  console.log('- GET  /admin/answers');
  console.log('- POST /admin/answers');
});