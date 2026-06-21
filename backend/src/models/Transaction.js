const mongoose = require('mongoose');

const TransactionSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ['income', 'expense'],
      required: true
    },
    amount: {
      type: Number,
      required: true,
      min: [0, 'Amount must be >= 0']
    },
    description: {
      type: String,
      default: ''
    },
    date: {
      type: Date,
      default: () => new Date()
    }
  },
  { timestamps: true }
);

TransactionSchema.index({ date: -1 });

module.exports = mongoose.model('Transaction', TransactionSchema);

