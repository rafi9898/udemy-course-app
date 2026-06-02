const express = require('express');
const {
  architectureComponents,
  businessRequirements,
  intentionalDefects,
  potentialRisks,
  riskAnalysisScenarios,
  sampleTestingScenarios
} = require('../services/trainingContent');

const router = express.Router();

router.get('/requirements', (req, res) => {
  res.render('requirements', {
    title: 'Requirements',
    businessRequirements
  });
});

router.get('/architecture', (req, res) => {
  res.render('architecture', {
    title: 'Architecture',
    architectureComponents,
    potentialRisks
  });
});

router.get('/testing', (req, res) => {
  res.render('testing', {
    title: 'Testing scenarios',
    businessRequirements,
    intentionalDefects,
    riskAnalysisScenarios,
    sampleTestingScenarios
  });
});

module.exports = router;
