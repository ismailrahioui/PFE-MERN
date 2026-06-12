const mongoose = require('mongoose');

const boardSchema = new mongoose.Schema({
  title:       { type: String, required: true, trim: true },
  description: { type: String, default: '' },
  owner:       { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  members:     [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  color:       { type: String, default: '#0079BF' },
}, { timestamps: true });

module.exports = mongoose.model('Board', boardSchema);