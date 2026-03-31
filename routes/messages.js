const express = require('express');
const router = express.Router();
const messageController = require('../controllers/messages');
const auth = require('../utils/authHandler');
const { uploadFile } = require('../utils/uploadHandler');

// GET /messages/:userID - Get all messages between current user and userID
router.get('/:userID', auth.CheckLogin, messageController.getMessagesWithUser);

// POST /messages - Send a message (text or file)
router.post('/', auth.CheckLogin, uploadFile.single('file'), messageController.sendMessage);

// GET /messages - Get last message from each user that current user has messaged with
router.get('/', auth.CheckLogin, messageController.getLastMessages);

module.exports = router;