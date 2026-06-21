import mongoose from 'mongoose';

const testCaseSchema = new mongoose.Schema({
  description: {
    type: String,
    required: true,
  },
  // İstemcide çalıştırılacak test kodu
  // Örn: "const btn = container.querySelector('button'); btn.click(); return container.querySelector('span').textContent === '1';"
  testCode: {
    type: String,
    required: true,
  },
});

const levelSchema = new mongoose.Schema(
  {
    levelNumber: {
      type: Number,
      required: true,
      unique: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
    },
    initialCode: {
      type: String,
      required: true,
    },
    solutionCode: {
      type: String,
      required: true,
    },
    validationTests: [testCaseSchema],
    difficulty: {
      type: String,
      enum: ['easy', 'medium', 'hard'],
      default: 'easy',
    },
    category: {
      type: String,
      required: true, // örn: 'useState', 'useEffect', 'props'
    },
    hints: [
      {
        type: String,
      },
    ],
    points: {
      type: Number,
      default: 100,
    },
  },
  {
    timestamps: true,
  }
);

const Level = mongoose.model('Level', levelSchema);
export default Level;
