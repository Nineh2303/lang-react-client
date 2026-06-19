import { httpClient } from "@/configs/httpClientConfig";
import { IDashboardData } from "@/interface/IDashboardData";

export const dashboardApi = {
    getDashboardData: () =>
        httpClient.post<IDashboardData>('/api/v1/dashboard', {}).then(res => res.data),
};


