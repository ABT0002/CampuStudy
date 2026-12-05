
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';

// Use an in-memory database for testing.
process.env.DB_PATH = ':memory:';

// Import after setting DB_PATH.
const { default: db } = await import(
    '../subsystems/data-management/database.js'
);

const searchService = await import(
    '../subsystems/group-search/searchService.js'
);

// Test study groups.
const groups = [
    {
        subject: 'Algorithms and Data Structures',
        meetingTime: 'Wednesday, 3:00 PM',
        location: 'Hillman Library',
        maxSize: 4,
        expertiseLevel: 'beginner',
        studyPreference: 'Collaborative'
    },
    {
        subject: 'Web Development',
        meetingTime: 'Monday, 2:00 PM',
        location: 'Sennott Square',
        maxSize: 6,
        expertiseLevel: 'intermediate',
        studyPreference: 'Collaborative'
    },
    {
        subject: 'Python Programming',
        meetingTime: 'Tuesday, 4:00 PM',
        location: 'Cathedral of Learning',
        maxSize: 3,
        expertiseLevel: 'beginner',
        studyPreference: 'Independent'
    },
    {
        subject: 'Linear Algebra',
        meetingTime: 'Friday, 1:00 PM',
        location: 'Hillman Library',
        maxSize: 8,
        expertiseLevel: 'advanced',
        studyPreference: 'Collaborative'
    },
    {
        subject: 'Database Systems',
        meetingTime: 'Thursday, 5:00 PM',
        location: 'Hillman Library',
        maxSize: 5,
        expertiseLevel: 'intermediate',
        studyPreference: 'Collaborative'
    }
];

// Reset the database and insert test groups before each test.
beforeEach(() => {
    db.prepare('DELETE FROM invitations').run();
    db.prepare('DELETE FROM group_memberships').run();
    db.prepare('DELETE FROM study_groups').run();
    db.prepare('DELETE FROM users').run();

    const insertGroup = db.prepare(`
        INSERT INTO study_groups (
            subject,
            meeting_time,
            location,
            max_size,
            expertise_level,
            study_preference,
            created_by
        )
        VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    for (const group of groups) {
        insertGroup.run(
            group.subject,
            group.meetingTime,
            group.location,
            group.maxSize,
            group.expertiseLevel,
            group.studyPreference,
            null
        );
    }
});

// Helper to get the IDs of returned groups.
const getIds = (results) =>
    results.map(group => group.id).sort((a, b) => a - b);

test('Searches study groups by partial subject', () => {
    const results = searchService.searchStudyGroups({
        subject: 'Database'
    });

    assert.equal(results.length, 1);
    assert.equal(results[0].subject, 'Database Systems');
    assert.equal(results[0].id, 5);
});

test('Searches study groups by partial meeting time', () => {
    const results = searchService.searchStudyGroups({
        meetingTime: 'Tuesday'
    });

    assert.equal(results.length, 1);
    assert.equal(results[0].subject, 'Python Programming');
    assert.equal(results[0].meeting_time, 'Tuesday, 4:00 PM');
});

test('Searches study groups by partial location', () => {
    const results = searchService.searchStudyGroups({
        location: 'Hillman'
    });

    assert.deepEqual(getIds(results), [1, 4, 5]);
    assert.equal(results.length, 3);
});

test('Searches study groups by exact maximum group size', () => {
    const results = searchService.searchStudyGroups({
        maxSize: 4
    });

    assert.equal(results.length, 1);
    assert.equal(results[0].subject, 'Algorithms and Data Structures');
    assert.equal(results[0].max_size, 4);
});

test('Searches study groups by beginner expertise level', () => {
    const results = searchService.searchStudyGroups({
        expertiseLevel: 'beginner'
    });

    assert.deepEqual(getIds(results), [1, 3]);
});

test('Searches study groups by intermediate expertise level', () => {
    const results = searchService.searchStudyGroups({
        expertiseLevel: 'intermediate'
    });

    assert.deepEqual(getIds(results), [2, 5]);
});

test('Searches study groups by advanced expertise level', () => {
    const results = searchService.searchStudyGroups({
        expertiseLevel: 'advanced'
    });

    assert.deepEqual(getIds(results), [4]);
});

test('Searches study groups by study preference', () => {
    const results = searchService.searchStudyGroups({
        studyPreference: 'Independent'
    });

    assert.equal(results.length, 1);
    assert.equal(results[0].subject, 'Python Programming');
    assert.equal(results[0].study_preference, 'Independent');
});

test('Combines multiple search filters', () => {
    const results = searchService.searchStudyGroups({
        location: 'Hillman',
        expertiseLevel: 'advanced'
    });

    assert.equal(results.length, 1);
    assert.equal(results[0].subject, 'Linear Algebra');
    assert.equal(results[0].location, 'Hillman Library');
    assert.equal(results[0].expertise_level, 'advanced');
});

test('Returns all study groups when no filters are provided', () => {
    const results = searchService.searchStudyGroups({});

    assert.equal(results.length, 5);
    assert.deepEqual(getIds(results), [1, 2, 3, 4, 5]);
});

test('Returns an empty array when no study groups match', () => {
    const results = searchService.searchStudyGroups({
        subject: 'Biology'
    });

    assert.deepEqual(results, []);
});

test('Rejects an invalid maximum group size', () => {
    assert.throws(() => {
        searchService.searchStudyGroups({
            maxSize: 'abc'
        });
    }, /Maximum group size must be an integer greater than 1/);
});

test('Rejects a maximum group size of 1', () => {
    assert.throws(() => {
        searchService.searchStudyGroups({
            maxSize: 1
        });
    }, /Maximum group size must be an integer greater than 1/);
});

test('Rejects an invalid expertise level', () => {
    assert.throws(() => {
        searchService.searchStudyGroups({
            expertiseLevel: 'expert'
        });
    }, /Invalid expertise level/);
});

test('Rejects null search filters', () => {
    assert.throws(() => {
        searchService.searchStudyGroups(null);
    }, /Search filters must be a valid object/);
});

test('Rejects array search filters', () => {
    assert.throws(() => {
        searchService.searchStudyGroups([]);
    }, /Search filters must be a valid object/);
});
