import mongoose from "mongoose";
import { Room, IRoom} from "../models/Room";

class UserRepository {
    async findExistingPrivateRoom(members: string[]) {
        return await Room.findOne({
            roomType: "private",
            members: { $all: members },  
            $expr: { $eq: [{ $size: "$members" }, members.length] } 
        });
    }

    async create(roomData: Partial<IRoom>): Promise<IRoom> {
            const room = new Room(roomData);
            return await room.save();
    }

    async findAllRooms(userId: string){
        return await Room.find({ members: userId }).sort({ updatedAt: -1 }); 
    }

    async findGroupRooms(userId: string){
        return await Room.find({ roomType: "group" }); 
    }

    async findById(roomId: string) {
        return await Room.findById(roomId);
    }   
    async update(roomId: string, updateData: Partial<IRoom>) {
        return await Room.findByIdAndUpdate(roomId, updateData, { new: true });
    }
    async delete(roomId: string) {
        return await Room.findByIdAndDelete(roomId);        
    }
    async getPrivateRoomsByUser(userId: string) {
        return await Room.find({
            roomType: "private",
            members: { $in: [userId] },
        }).select("members");
    }
}

export default new UserRepository();
