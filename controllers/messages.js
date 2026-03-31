const Message = require('../schemas/messages');
const User = require('../schemas/users');
const mongoose = require('mongoose');

// get"/userID" - ( lấy toàn toàn bộ message from: user hiện tại, to :userID và from: userID và to:user hiện tại )
exports.getMessagesWithUser = async (req, res) => {
  try {
    const currentUser = req.user._id;
    const userID = req.params.userID;

    const messages = await Message.find({
      $or: [
        { from: currentUser, to: userID },
        { from: userID, to: currentUser }
      ]
    })
    .sort({ createdAt: 1 })
    .populate('from to', 'name email');

    res.json(messages);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// post: post nội dung bao gồm:
// - nếu có chứa file thì type là file, text là path dẫn đến file, nếu là text thì type là text và text là nội dung gửi
// - to: userID sẽ gửi đến
exports.sendMessage = async (req, res) => {
  try {
    const { to, text } = req.body;
    const from = req.user._id;
    let messageType = 'text';
    let messageText = text;

    if (req.file) {
      messageType = 'file';
      messageText = req.file.path; // Or req.file.filename depending on preference
    }

    const message = new Message({
      from,
      to,
      messageContent: {
        type: messageType,
        text: messageText
      }
    });

    await message.save();
    res.status(201).json(message);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// get "/" - lấy message cuối cùng của mỗi user mà user hiện tại nhắn tin hoặc user khác nhắn cho user hiện tại
exports.getLastMessages = async (req, res) => {
  try {
    const currentUser = req.user._id;

    const lastMessages = await Message.aggregate([
      {
        $match: {
          $or: [{ from: currentUser }, { to: currentUser }]
        }
      },
      {
        $sort: { createdAt: -1 }
      },
      {
        $group: {
          _id: {
            $cond: [
              { $eq: ["$from", currentUser] },
              "$to",
              "$from"
            ]
          },
          lastMessage: { $first: "$$ROOT" }
        }
      },
      {
        $replaceRoot: { newRoot: "$lastMessage" }
      },
      {
        $sort: { createdAt: -1 }
      }
    ]);

    // Optional: populate after aggregation if needed (Mongoose 5+)
    const populatedMessages = await Message.populate(lastMessages, [
        { path: 'from', select: 'name email' },
        { path: 'to', select: 'name email' }
    ]);

    res.json(populatedMessages);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};