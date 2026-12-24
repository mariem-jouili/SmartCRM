
import api from "./api";

const interactionService = {

    async getInteractions() {
        const response = await api.get("/interactions");
        return response.data;
    },

    async getInteractionById(id) {
        const response = await api.get(`/interactions/${id}`);
        return response.data;
    },

    async createInteraction(interactionData) {
        const response = await api.post(
            "/interactions",
            interactionData
        );
        return response.data;
    },

    async updateInteraction(id, interactionData) {
        const response = await api.patch(
            `/interactions/${id}`,
            interactionData
        );
        return response.data;
    },

    async deleteInteraction(id) {
        const response = await api.delete(`/interactions/${id}`);
        return response.data;
    },

};

export default interactionService;
