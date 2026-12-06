import express from 'express';
import cors from 'cors';
import studyGroupRoutes from './subsystems/study-group-management/studyGroupRoutes.js';
import searchRoutes from './subsystems/group-search/searchRoutes.js';

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

//Health-Check Endpoint 
app.get('/api/health', (req, res) => {
    res.status(200).json({
        status: 'UP',
        message: 'CampuStudy backend server is running successfully'
    });
});

//endpoints for study group
app.use('/api/study-groups', studyGroupRoutes);

//Search study groups
app.use('/api/search/study-groups', searchRoutes);

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`)
}); 