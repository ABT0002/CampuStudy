
import db from '../data-management/database.js';

// Search study groups using the supplied filters.
const searchStudyGroups = (filters = {}) => {
    if (
        typeof filters !== 'object' ||
        filters === null ||
        Array.isArray(filters)
    ) {
        throw new Error('Search filters must be a valid object.');
    }

    const conditions = [];
    const params = [];

    // Search by subject (partial match).
    if (filters.subject !== undefined && filters.subject.trim() !== '') {
        conditions.push('subject LIKE ?');
        params.push(`%${filters.subject.trim()}%`);
    }

    // Search by meeting time (partial match).
    if (filters.meetingTime !== undefined && filters.meetingTime.trim() !== '') {
        conditions.push('meeting_time LIKE ?');
        params.push(`%${filters.meetingTime.trim()}%`);
    }

    // Search by location (partial match).
    if (filters.location !== undefined && filters.location.trim() !== '') {
        conditions.push('location LIKE ?');
        params.push(`%${filters.location.trim()}%`);
    }

    // Search by maximum group size (exact match).
    if (filters.maxSize !== undefined && filters.maxSize !== '') {
        const maxSize = Number(filters.maxSize);

        if (!Number.isInteger(maxSize) || maxSize <= 1) {
            throw new Error('Maximum group size must be an integer greater than 1.');
        }

        conditions.push('max_size = ?');
        params.push(maxSize);
    }

    // Search by expertise level.
    if (filters.expertiseLevel !== undefined && filters.expertiseLevel.trim() !== '') {
        const validLevels = ['beginner', 'intermediate', 'advanced'];
        const level = filters.expertiseLevel.trim().toLowerCase();

        if (!validLevels.includes(level)) {
            throw new Error('Invalid expertise level.');
        }

        conditions.push('expertise_level = ?');
        params.push(level);
    }

    // Search by study preference.
    if (filters.studyPreference !== undefined && filters.studyPreference.trim() !== '') {
        conditions.push('study_preference = ?');
        params.push(filters.studyPreference.trim());
    }

    let query = 'SELECT * FROM study_groups';

    if (conditions.length > 0) {
        query += ' WHERE ' + conditions.join(' AND ');
    }

    query += ' ORDER BY created_at DESC';

    return db.prepare(query).all(...params);
};

export {
    searchStudyGroups
};
