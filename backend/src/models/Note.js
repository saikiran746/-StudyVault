import mongoose from 'mongoose'

function isPositiveInteger(value) {
  return Number.isInteger(value) && value > 0
}

const noteSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: [150, 'Title cannot exceed 150 characters'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
    },
    subjectId: {
      type: Number,
      required: [true, 'subjectId is required'],
      validate: {
        validator: isPositiveInteger,
        message: 'subjectId must be a positive integer',
      },
    },
    uploadedBy: {
      type: Number,
      required: [true, 'uploadedBy is required'],
      validate: {
        validator: isPositiveInteger,
        message: 'uploadedBy must be a positive integer',
      },
    },
    uploaderRole: {
      type: String,
      enum: {
        values: ['student', 'admin'],
        message: 'uploaderRole must be student or admin',
      },
      default: 'student',
    },
    fileName: {
      type: String,
      default: null,
    },
    storedFileName: {
      type: String,
      default: null,
    },
    filePath: {
      type: String,
      default: null,
    },
    fileType: {
      type: String,
      enum: {
        values: ['PDF', 'DOCX', 'PPT', 'PPTX'],
        message: 'fileType must be PDF, DOCX, PPT, or PPTX',
      },
      default: undefined,
    },
    mimeType: {
      type: String,
      default: null,
    },
    fileSize: {
      type: Number,
      min: [1, 'fileSize must be a positive number'],
      default: undefined,
    },
    fileStatus: {
      type: String,
      enum: {
        values: ['pending_upload', 'uploaded', 'failed'],
        message: 'fileStatus must be pending_upload, uploaded, or failed',
      },
      default: 'pending_upload',
    },
    tags: [
      {
        type: String,
        trim: true,
      },
    ],
    downloadCount: {
      type: Number,
      default: 0,
      min: [0, 'downloadCount cannot be negative'],
    },
    approvalStatus: {
      type: String,
      enum: {
        values: ['pending', 'approved', 'rejected'],
        message: 'approvalStatus must be pending, approved, or rejected',
      },
      default: 'pending',
    },
    reviewedBy: {
      type: Number,
      default: null,
    },
    reviewedAt: {
      type: Date,
      default: null,
    },
    moderationNote: {
      type: String,
      trim: true,
      maxlength: [500, 'moderationNote cannot exceed 500 characters'],
      default: null,
    },
    isDeleting: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  },
)

noteSchema.index({ title: 1 })
noteSchema.index({ subjectId: 1 })
noteSchema.index({ uploadedBy: 1 })
noteSchema.index({ approvalStatus: 1 })
noteSchema.index({ fileStatus: 1 })
noteSchema.index({ createdAt: -1 })
noteSchema.index({ title: 'text', description: 'text', tags: 'text' })

const Note = mongoose.models.Note || mongoose.model('Note', noteSchema)

export default Note
