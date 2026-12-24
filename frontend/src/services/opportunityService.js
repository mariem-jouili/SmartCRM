
import api from "./api";

const opportunityService = {

    async getOpportunities() {
        const response = await api.get("/opportunities");
        return response.data;
    },

    async getOpportunityById(id) {
        const response = await api.get(`/opportunities/${id}`);
        return response.data;
    },

    async createOpportunity(opportunityData) {
        const response = await api.post(
            "/opportunities",
            opportunityData
        );
        return response.data;
    },

    async updateOpportunity(id, opportunityData) {
        const response = await api.patch(
            `/opportunities/${id}`,
            opportunityData
        );
        return response.data;
    },

    async deleteOpportunity(id) {
        const response = await api.delete(`/opportunities/${id}`);
        return response.data;
    },

};

export default opportunityService;
