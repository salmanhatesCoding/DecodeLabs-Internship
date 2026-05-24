const express = require('express');
const router = express.Router();

const {submitMessage, getAllMessages} = require('../controllers/contactController');

router.post('/',submitMessage);
router.get('/messages',getAllMessages);

module.exports = router;