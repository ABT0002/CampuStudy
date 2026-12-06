import * as searchService from './searchService.js';

const searchStudyGroups = (req, res) => {
    const filters = req.query;

    //Validate text filters.
    const textFields = [
        'subject',
        'meetingTime',
        'location',
        'expertiseLevel',
        'studyPreference'
    ];

    for (const field of textFields) {
        if (
            filters[field] !== undefined &&
            typeof filters[field] !== 'string'
        ) {
            return res.status(400).json({
                error: `${field} must be a valid string.`
            });
        }
    }

    //Validate maximum group size.
    if (filters.maxSize !== undefined) {
        if (typeof filters.maxSize !== 'string') {
            return res.status(400).json({
                error: 'Maximum group size must be a valid number.'
            });
        }

        const maxSize = Number(filters.maxSize);

        if (!Number.isInteger(maxSize) || maxSize <= 1) {
            return res.status(400).json({
                error: 'Maximum group size must be an integer greater than 1.'
            });
        }
    }

    //Validate expertise level.
    if (filters.expertiseLevel !== undefined) {
        const validLevels = ['beginner', 'intermediate', 'advanced'];

        if (
            !validLevels.includes(filters.expertiseLevel.trim().toLowerCase()) &&
            filters.expertiseLevel.trim() !== ''
        ) {
            return res.status(400).json({
                error: 'Invalid expertise level.'
            });
        }
    }

    try {
        const studyGroups = searchService.searchStudyGroups(filters);

        return res.status(200).json({
            studyGroups
        });
    } catch (error) {
        console.error('Error searching study groups:', error);

        return res.status(500).json({
            error: 'Unable to search study groups.'
        });
    }
};

export {
    searchStudyGroups
};
