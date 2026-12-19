import mongoose from "mongoose";

export const TASK_CATEGORIES = ["Work", "Study", "Personal", "Other"];
export const TASK_PRIORITIES = ["Low", "Medium", "High"];
export const TASK_STATUSES = ["Todo", "In Progress", "Completed"];
export const MAX_TAGS = 10;
export const MAX_TAG_LENGTH = 24;

const taskSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, "Task title is required."],
    trim: true,
    minlength: [2, "Title must contain at least 2 characters."],
    maxlength: [100, "Title cannot exceed 100 characters."]
  },
  description: {
    type: String,
    trim: true,
    maxlength: [1000, "Description cannot exceed 1000 characters."],
    default: ""
  },
  category: {
    type: String,
    trim: true,
    enum: {
      values: TASK_CATEGORIES,
      message: `Category must be one of: ${TASK_CATEGORIES.join(", ")}.`
    },
    default: "Personal"
  },
  priority: {
    type: String,
    enum: {
      values: TASK_PRIORITIES,
      message: `Priority must be one of: ${TASK_PRIORITIES.join(", ")}.`
    },
    default: "Medium"
  },
  status: {
    type: String,
    enum: {
      values: TASK_STATUSES,
      message: `Status must be one of: ${TASK_STATUSES.join(", ")}.`
    },
    default: "Todo"
  },
  dueDate: {
    type: Date,
    default: null
  },
  tags: {
    type: [{
      type: String,
      trim: true,
      maxlength: [MAX_TAG_LENGTH, `Each tag cannot exceed ${MAX_TAG_LENGTH} characters.`]
    }],
    default: [],
    validate: {
      validator: (arr) => arr.length <= MAX_TAGS,
      message: `You can add at most ${MAX_TAGS} tags per task.`
    }
  }
}, { timestamps: true });

taskSchema.index({ title: "text", description: "text" });
export default mongoose.model("Task", taskSchema);
