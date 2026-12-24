
import api from "./api";

const userService = {

    async getUsers() {
        const response = await api.get("/users");
        return response.data;
    },

    async getUserById(id) {
        const response = await api.get(`/users/${id}`);
        return response.data;
    },

    async updateUserRole(id, role) {
        const response = await api.patch(
            `/users/${id}/role`,
            { role }
        );
        return response.data;
    },

    async deleteUser(id) {
        const response = await api.delete(`/users/${id}`);
        return response.data;
    },

};

export default userService;
