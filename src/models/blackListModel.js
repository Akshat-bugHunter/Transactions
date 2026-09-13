import mongoose from "mongoose";

const blackListSchema = new mongoose.Schema(
  {
    token: {
        type: String,
        required: true,
        unique: true,
    }
  
}, {
    timestamps: true
})
blackListSchema.index({ createdAt: 1 }, { unique: true },{expireAfterSeconds: 60*60*24*3}); //expire after 3 days

const BlackList = mongoose.model("BlackList", blackListSchema);
export default BlackList;