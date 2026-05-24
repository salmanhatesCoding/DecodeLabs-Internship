const Message = require("../models/Message");

// POST API
const submitMessage = async (req, res) => {
  try {
    const { name, email, message } = req.body;

    // Mongoose will validate using the rules in Message schema
    const newMessage = await Message.create({ name, email, message });

    res.status(201).json({
      success: true,
      message: `Thank you ${name}! Your message has been received. We'll get back to you soon.`,
      data: newMessage,
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      const messages = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({
        success: false,
        error: messages,
      });
    }
    res.status(500).json({
      success: false,
      error: "Server error. Could not send message.",
    });
  }
};

// GET API
const getAllMessages = async (req, res) => {
  try {
    // .sort({ createdAt: -1 }) = newest messages first
    const messages = await Message.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: messages.length,
      data: messages,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: "Server error. Could not fetch messages.",
    });
  }
};

module.exports = { submitMessage, getAllMessages };