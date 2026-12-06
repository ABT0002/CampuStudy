const API_URL = 'http://localhost:5000/api/study-groups'; //this is the global setup file for frontend tests

//this file generates 4 test groups for the frontend tests!
const testGroups = [
    {
        subject: 'CS 1530',
        meetingTime: 'Thursday 5:00 PM',
        location: 'Hillman Library',
        maxSize: 6,
        expertiseLevel: 'intermediate',
        studyPreference: 'collaborative',
    },
    {
        subject: 'CS 1501',
        meetingTime: 'Monday 10:00 AM',
        location: 'Hillman Library',
        maxSize: 4,
        expertiseLevel: 'beginner',
        studyPreference: 'independent',
    },
    {
        subject: 'CS 1501',
        meetingTime: 'Wednesday 2:00 PM',
        location: 'Cathedral of Learning',
        maxSize: 5,
        expertiseLevel: 'intermediate',
        studyPreference: 'collaborative',
    },
    {
        subject: 'Algorithms Exam Review',
        meetingTime: 'Friday 6:00 PM',
        location: 'Hillman Library',
        maxSize: 6,
        expertiseLevel: 'advanced',
        studyPreference: 'collaborative',
    },
];

async function globalSetup() {
    //first, run a check to see if the database is populated
    console.log('Preparing test database...');

    // Dynamically import the backend database.
    const { default: db } = await import('../../backend/src/subsystems/data-management/database.js');

    // Clear existing study groups --> will cause errors with creation of groups if not cleared firsts
    db.prepare('DELETE FROM study_groups').run();
    console.log('Existing study groups cleared.');
    db.close();

    // Send the group information to the API and get the response (success or failure)
    for (const group of testGroups) {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(group),
        });

        if (!response.ok) {
            const error = await response.text();

            throw new Error(`Failed to create test group "${group.subject}": ${error}`);
        }
        console.log(`Created test group: ${group.subject}`);
    }
    console.log('Test database preparation complete!');
}

module.exports = globalSetup;
