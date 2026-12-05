
import express from 'express';
import * as searchController from './searchController.js';

const router = express.Router();

//Search study groups using query parameters.
router.get('/', searchController.searchStudyGroups);

export default router;
