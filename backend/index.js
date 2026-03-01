const express = require('express');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());

const userRoutes = require('./routes/userRoutes');
const topicRoutes = require('./routes/topicRoutes');
const questionRoutes = require('./routes/questionRoutes');
const studyRecordRoutes = require('./routes/studyRecordRoutes');

app.use('/api/users', userRoutes);
app.use('/api/topics', topicRoutes);
app.use('/api/questions', questionRoutes);
app.use('/api/study', studyRecordRoutes);

app.get('/', (req, res) => {
  res.send('Hello from Study Hero Backend!');
});

app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});
