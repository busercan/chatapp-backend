import mongoose, { Document, Schema, Types } from "mongoose";

export interface IRoom extends Document {
    _id: mongoose.Types.ObjectId;
    name: string,
    roomType: 'private' | 'group' | 'protected';
    pin?: string;
    members: Types.ObjectId[];
    createdBy:Types.ObjectId;
    roles: Map<string, 'admin' | 'member' | 'moderator'>;
    createdAt: Date;
    updatedAt: Date;   
}

const RoomSchema = new mongoose.Schema<IRoom>({
    name: {type: String},
    roomType: {type: String,enum: ['private', 'group', 'protected' ], required: true},
    pin: {type: String},
    members: [{type: Schema.Types.ObjectId, ref: "User", default: []}],
    createdBy:{type: Schema.Types.ObjectId, required: true, ref: "User"},
    roles: {type: Map, of: {type: String, enum: ['admin', 'member', 'moderator' ]}, default: {}},
},{timestamps: true});

export const Room = mongoose.model<IRoom>("Room", RoomSchema);