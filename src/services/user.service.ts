import userRepository from "../repositories/user.repository";
import bcrypt from "bcrypt";
import { IUser } from "../models/User";
import { ServiceResponse } from "../utils/ServiceResponse";
import roomRepository from "../repositories/room.repository";
import { redis } from "../config/redis";

export class UserService {
        
    async getAllUsers() {
        try {
            const users = await userRepository.findAll();
            return ServiceResponse.success(users, "All users fetched");
        } catch (err) {
            return ServiceResponse.fail("Failed to fetch users");
        }
    }

    async getUserById(id: string) {
        const user = await userRepository.findById(id);
        if (!user) return ServiceResponse.fail("User not found");
        return ServiceResponse.success(user, "User fetched successfully");
    }

    async updateUser(id: string, data: Partial<IUser>) {
        if (data.userName) {
            const existingUserName = await userRepository.findByUsername(data.userName);
            if (existingUserName && existingUserName._id.toString() !== id) {
                return ServiceResponse.fail("Username already taken");
            }
        }

        if (data.password) {
            data.password = await bcrypt.hash(data.password, 10);
        }

        const allowedFields = ["userName", "fullName", "password"];
        const filteredData: Partial<IUser> = {};
        for (const key of allowedFields) {
            if (data[key as keyof IUser] !== undefined) filteredData[key as keyof IUser] = data[key as keyof IUser];
        }

        const updated = await userRepository.updateById(id, filteredData);
        if (!updated) return ServiceResponse.fail("User not found or update failed");
        return ServiceResponse.success(updated, "User updated successfully");
    }

    async deleteUser(id: string) {
        const deleted = await userRepository.deleteById(id);
        if (!deleted) return ServiceResponse.fail("User not found or delete failed");

        await userRepository.removeUserReferences(id);
        return ServiceResponse.success(deleted, "User deleted successfully");
    }

    async getFriends(id: string){
        const user = await userRepository.findById(id);
        if (!user) return ServiceResponse.fail("User not found");

        await user.populate("friends", "userName email");
        return ServiceResponse.success(user.friends, "Friends list fetched");
    }

    async searchFriend(myid: string, query:String){
        const user = await userRepository.findById(myid);
        if (!user) return ServiceResponse.fail("User not found");

        const friendUser = await userRepository.searchFriend(myid, query);
        return ServiceResponse.success(friendUser, "Friend search result");
    }
    
    async sendRequest (myid: string, targetid: string ){
        const currentUser = await userRepository.findById(myid);
        const targetUser = await userRepository.findById(targetid);

        if (!currentUser) return ServiceResponse.fail("User not found");
        if (!targetUser) return ServiceResponse.fail("Friend not found");

        if (myid === targetid) return ServiceResponse.fail("Cannot send request to yourself");
        if (currentUser.friends.includes(targetUser._id)) return ServiceResponse.fail("Already friends");
        if (currentUser.sentRequests.includes(targetUser._id)) return ServiceResponse.fail("Request already sent");
        if (targetUser.pendingRequests.includes(currentUser._id)) return ServiceResponse.fail("Request already sent");

        currentUser.sentRequests.push(targetUser._id);
        targetUser.pendingRequests.push(currentUser._id);

        await currentUser.save();
        await targetUser.save();

        return ServiceResponse.success(null, "Friend request sent");
    }

    async acceptRequest(myid: string, targetid: string){
        const currentUser = await userRepository.findById(myid);
        const targetUser = await userRepository.findById(targetid);

        if (!currentUser) return ServiceResponse.fail("User not found");
        if (!targetUser) return ServiceResponse.fail("Friend not found");

        if (!currentUser.pendingRequests.includes(targetUser._id))
            return ServiceResponse.fail("No pending request from this user");

        currentUser.pendingRequests = currentUser.pendingRequests.filter(
            (id: any) => id.toString() !== targetUser._id.toString()
        );

        targetUser.sentRequests = targetUser.sentRequests.filter(
            (id: any) => id.toString() !== currentUser._id.toString()
        );

        currentUser.friends.push(targetUser._id);
        targetUser.friends.push(currentUser._id);

        await currentUser.save();
        await targetUser.save();

        return ServiceResponse.success(null, "Friend request accepted");
    }

    async rejectRequest(myid: string, targetid: string){
        const currentUser = await userRepository.findById(myid);
        const targetUser = await userRepository.findById(targetid);

        if (!currentUser) return ServiceResponse.fail("User not found");
        if (!targetUser) return ServiceResponse.fail("Friend not found");

        if (!currentUser.pendingRequests.includes(targetUser._id))
            return ServiceResponse.fail("No pending request from this user");

        currentUser.pendingRequests = currentUser.pendingRequests.filter(
            (id: any) => id.toString() !== targetUser._id.toString()
        );

        targetUser.sentRequests = targetUser.sentRequests.filter(
            (id: any) => id.toString() !== currentUser._id.toString()
        );

        await currentUser.save();
        await targetUser.save();

        return ServiceResponse.success(null, "Friend request rejected");
    }

    async getIncomingRequests(userId: string) {
        const user = await userRepository.findById(userId);
        if (!user) return ServiceResponse.fail("User not found");

        const populatedUser = await user.populate("pendingRequests", "userName email _id");
        return ServiceResponse.success(populatedUser.pendingRequests || [], "Pending requests fetched");
    }

    async getChatList(userId: string) {
        try{
            const privateRooms = await roomRepository.getPrivateRoomsByUser(userId);

            const chatPartnerIds = privateRooms
            .flatMap((r) => r.members)
            .filter((id) => id.toString() !== userId);

            const friendIds = await userRepository.getFriends(userId);

            const uniqueIds = Array.from(new Set([
                ...chatPartnerIds.map(id => id.toString()),
                ...friendIds.map(id => id.toString())
            ]));

            const users = await userRepository.getUsersByIds(uniqueIds);

            const withStatus = await Promise.all(
            users.map(async (u) => {
                const isOnline = await redis.exists(`online:${u._id}`);
                return {
                _id: u._id,
                fullName: u.fullName,
                email: u.email,
                lastSeen: u.lastSeen,
                isOnline: !!isOnline,
                };
            })
            );
            return ServiceResponse.success(withStatus, "Chat list fetched successfully");
        } catch (error) {
            return ServiceResponse.fail("Failed to fetch chat list");
        }
    }

    async updateFcmToken(userId: string, fcmToken: string) {
        const user = await userRepository.findById(userId);
        if (!user) return ServiceResponse.fail("User not found");
        user.fcmToken = fcmToken;
        await user.save();
        return ServiceResponse.success(user, "FCM token updated successfully");
    }
}    

export default new UserService();
