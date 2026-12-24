
import api from "./api";

const clientService = {

    async getClients() {
        const response = await api.get("/clients");
        return response.data;
    },

    async getClientById(id) {
        const response = await api.get(`/clients/${id}`);
        return response.data;
    },

    async createClient(clientData) {
        const response = await api.post("/clients", clientData);
        return response.data;
    },

    async updateClient(id, clientData) {
        const response = await api.patch(`/clients/${id}`, clientData);
        return response.data;
    },

    async deleteClient(id) {
        const response = await api.delete(`/clients/${id}`);
        return response.data;
    },

    async assignSalesAgents(id, salesAgents) {
        const response = await api.patch(
            `/clients/${id}/sales-agents`,
            { salesAgents }
        );
        return response.data;
    },

};

export default clientService;
