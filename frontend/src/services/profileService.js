import api from "./api";

const profileService = {
    async getMyProfile() {
        try {
            const { data } = await api.get("/profiles/me");
            return data;
        } catch (error) {
            if (error.response?.status === 404) return null;
            throw error;
        }
    },

    async createProfile(fields) {
        const { data } = await api.post("/profiles", fields);
        return data.profile;
    },

    async updateMyProfile(fields) {
        const { data } = await api.patch("/profiles/me", fields);
        return data.profile;
    },

    async deleteMyProfile() {
        await api.delete("/profiles/me");
    },
};

export default profileService;
