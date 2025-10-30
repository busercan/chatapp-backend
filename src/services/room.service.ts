import roomRepository from "../repositories/room.repository";
import mongoose from "mongoose";
import { ServiceResponse } from "../utils/ServiceResponse"; 
import bcrypt from "bcrypt";

const allowedTypes = ["private", "group", "protected"];

export class RoomService {
    async createRoom(
        userId: string,
        name: string,
        roomType: "private" | "group" | "protected",
        members: string[],
        pin: string | undefined,
    ): Promise<ServiceResponse<any>> {
        try {
            if (!allowedTypes.includes(roomType)) {
                return new ServiceResponse(true, "Invalid room type", null);
            }
            if(!name || name.trim() === ""){
                if(roomType === "group" || roomType === "protected"){
                    return new ServiceResponse(true, "Room name is required for group and protected rooms", null);      
                } else {
                    name = "Private Room";
                }
            }
            if (roomType === "protected" && (!pin || pin.trim() === "")) {
                return new ServiceResponse(true, "Pin is required for protected rooms", null);
            }   
            if(roomType === "protected" && pin){
                pin = pin.trim();
            }
            let room;
            if (roomType === "private") {
                room = await roomRepository.findExistingPrivateRoom([...members, userId]);
            }
            if (room) return new ServiceResponse(true, "Private room between these members already exists", null);

            const membersObjectIds = members.map(id => new mongoose.Types.ObjectId(id));

            const savedRoom = await roomRepository.create({
                name,
                roomType,
                members: membersObjectIds,
                createdBy: new mongoose.Types.ObjectId(userId),
                pin: pin ? await bcrypt.hash(pin, 10) : undefined,
                roles: new Map(
                membersObjectIds.map(memberId => [
                memberId.toString(),
                memberId.toString() === userId ? "admin" : "member"
                ])
            )
            });
            const roomResponse = savedRoom.toObject();
            delete roomResponse.pin;
            return new ServiceResponse(false, "Room created successfully", roomResponse);
        } catch (err: any) {
            return new ServiceResponse(true, err.message, null);
        }
    }

    async getRooms(userId: string): Promise<ServiceResponse<any>> {
        try {
            const rooms = await roomRepository.findAllRooms(userId);
            if (!rooms) return new ServiceResponse(true, "Rooms not found", null);
            return new ServiceResponse(false, "Rooms retrieved successfully", rooms);
        } catch (err: any) {
            return new ServiceResponse(true, err.message, null);
        }
    }

    async getGroupRooms(userId: string): Promise<ServiceResponse<any>> {
        try {
            const rooms = await roomRepository.findGroupRooms(userId);
            if (!rooms) return new ServiceResponse(true, "Group rooms not found", null);
            return new ServiceResponse(false, "Group rooms retrieved successfully", rooms);
        } catch (err: any) {
            return new ServiceResponse(true, err.message, null);
        }
    }

    async updateRoom(
        userId: string,
        roomId: string,
        name?: string,
        members?: string[],
        roles?: Record<string, "admin" | "member" | "moderator">
    ): Promise<ServiceResponse<any>> {
        try {
            const room = await roomRepository.findById(roomId);
            if (!room) return new ServiceResponse(true, "Room not found", null);
            
            const userRole = room.roles.get(userId.toString());
            const isOwner = room.createdBy.toString() === userId;
            if (!isOwner && userRole !== "admin") {
                return new ServiceResponse(true, "Only owner or admin can update this room", null);
            }
            const updateData: any = {};
            if (name) updateData.name = name;
            if (members) {
            updateData.members = members.map(id => new mongoose.Types.ObjectId(id));

            // Mevcut rollerden eksik üyeleri sil
            for (const existingUserId of Array.from(room.roles.keys())) {
                if (!members.includes(existingUserId)) {
                    room.roles.delete(existingUserId);
                }
            }

            // Yeni gelen üyeleri varsayılan member olarak ekle
            members.forEach(id => {
                if (!room.roles.has(id)) {
                    room.roles.set(id, "member");
                }
            });
            }

            // 🔹 Roller güncelleme
            if (roles && Object.keys(roles).length > 0) {
            for (const [memberId, role] of Object.entries(roles)) {
                if (!["admin", "moderator", "member"].includes(role))
                continue;
                if (room.roles.has(memberId)) {
                room.roles.set(memberId, role);
                }
            }
            updateData.roles = room.roles;
            }
            const updatedRoom = await roomRepository.update(roomId, updateData);
            return new ServiceResponse(false, "Room updated successfully", updatedRoom);
        } catch (err: any) {
            return new ServiceResponse(true, err.message, null);
        }
    }
    
    async deleteRoom(userId: string, roomId: string): Promise<ServiceResponse<any>> {
        try {
            const room = await roomRepository.findById(roomId);
            if (!room) return new ServiceResponse(true, "Room not found", null);
            if (room.createdBy.toString() !== userId) return new ServiceResponse(true, "Only the creator can delete this room", null);
            await roomRepository.delete(roomId);
            return new ServiceResponse(false, "Room deleted successfully", null);
        } catch (err: any) {
            return new ServiceResponse(true, err.message, null);
        }   
    }
}

export default new RoomService();
