const mongoose = require('mongoose');

const cardSchema = new mongoose.Schema({
  title:       { type: String, required: true, trim: true },
  description: { type: String, default: '' },
  list:        { type: mongoose.Schema.Types.ObjectId, ref: 'List', required: true },
  board:       { type: mongoose.Schema.Types.ObjectId, ref: 'Board', required: true },
  position:    { type: Number, default: 0 },
  assignedTo:  [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],

  priority:    { type: String, enum: ['low', 'medium', 'high', 'urgent'], default: 'medium' },

  dueDate:     { type: Date, default: null },

  labels:      [{ text: String, color: String }],

  completed:   { type: Boolean, default: false },

  xpReward:    { type: Number, default: 10 },

}, { timestamps: true });

module.exports = mongoose.model('Card', cardSchema);