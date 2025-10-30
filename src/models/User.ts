import mongoose, { Document, Schema, Types } from "mongoose";

export interface IUser extends Document {
    _id: mongoose.Types.ObjectId;
    email: string;
    userName: string;
    password: string;
    fullName: string;
    //for reset password
    resetPasswordToken?: string | null;
    resetPasswordExpires?: Date | null;
    //for add friend 
    pendingRequests: Types.ObjectId[];
    sentRequests: Types.ObjectId[];
    friends: Types.ObjectId[];
    //for verified
    isVerified?: boolean;               
    verificationCode?: string;          
    verificationExpires?: Date;   
    privacyAccepted?: boolean;     
    lastSeen: Date; 
    fcmToken?: string;
    agoraUid?: number;
    createdAt: Date;
    updatedAt: Date;   
}

const UserSchema = new mongoose.Schema<IUser>({
    email: { type: String, required: true, unique: true},
    userName: {type: String,required: true, unique: true, minlength: 3, maxlength: 50, sparse: true},
    password: { type: String, requried: true },
    fullName: {type: String, requried: true, maxlength:50 },
    resetPasswordToken: { type: String},
    resetPasswordExpires: { type: Date },
    pendingRequests: [{type: Schema.Types.ObjectId, ref: "User", default: []}],
    sentRequests: [{type: Schema.Types.ObjectId, ref: "User", default: []}],
    friends: [{type: Schema.Types.ObjectId, ref: "User", default: []}],
    isVerified: { type: Boolean, default: false },
    verificationCode: { type: String },
    verificationExpires: { type: Date },
    privacyAccepted: { type: Boolean, default: false, required: true },
    agoraUid: { type: Number, unique: true, default: null },
    lastSeen: { type: Date, default: Date.now},
    fcmToken: { type: String, default: null },
},
{timestamps: true}
);

export const User = mongoose.model<IUser>("User", UserSchema);