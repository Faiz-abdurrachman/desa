'use strict';

const dashboardRepository = require('./dashboard.repository');

const getSummary = () => dashboardRepository.getSummary();

const getTrends = (months = 12) => dashboardRepository.getTrends(months);

const getLetterStats = (months = 12) => dashboardRepository.getLetterStats(months);

module.exports = { getSummary, getTrends, getLetterStats };
