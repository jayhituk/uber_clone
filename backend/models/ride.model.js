import mongoose from 'mongoose'

const rideSchema = new mongoose.Schema(
  {
    rider: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    captain: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Captain',
      default: null
    },
    ignoredBy: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Captain'
      }
    ],
    pickup: {
      type: String,
      required: true,
      trim: true,
      maxlength: 250
    },
    dropoff: {
      type: String,
      required: true,
      trim: true,
      maxlength: 250
    },
    rideName: {
      type: String,
      required: true
    },
    vehicleType: {
      type: String,
      enum: ['bike', 'auto', 'car'],
      required: true
    },
    fare: {
      type: Number,
      required: true,
      min: 0
    },
    ratePerKilometer: {
      type: Number,
      min: 0
    },
    distanceMeters: {
      type: Number,
      min: 0
    },
    durationSeconds: {
      type: Number,
      min: 0
    },
    pickupTime: {
      type: String,
      default: ''
    },
    status: {
      type: String,
      enum: ['requested', 'accepted', 'in_progress', 'completed'],
      default: 'requested',
      index: true
    },
    otpHash: {
      type: String,
      select: false
    },
    paymentId: {
      type: Number
    },
    orderId: {
      type: Number
    },
    signature: {
      type: Number
    },

    otpExpiresAt: {
      type: Date,
      default: null,
      select: false
    },
    otpAttempts: {
      type: Number,
      default: 0,
      select: false
    },
    acceptedAt: Date,
    startedAt: Date,
    completedAt: Date,
    completedBy: {
      type: String,
      enum: ['captain', 'rider'],
      default: null
    }

  },
  { timestamps: true }
)

rideSchema.index({ status: 1, createdAt: 1 })
rideSchema.index({ captain: 1, status: 1 })



export default mongoose.model('Ride', rideSchema)
