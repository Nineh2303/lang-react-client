import { httpClient } from "@/configs/httpClientConfig";
import { ApiResponse } from "@/interface/ApiResponse";
import { IRegisterUserResponse } from "@/stores/models/auth/response/IRegisterUserResponse";
import { IRegisterUserRequest } from "@/stores/models/auth/request/IRegisterUserRequest";
import type { ILoginUserRequest } from "@/stores/models/auth/request/ILoginUserRequest";
import type { ICurrentUserRequest } from "@/stores/models/auth/request/AuthRequest";
import { ISchoolItem } from "@/interface/ISchool";

export const userApi = {
    getCurrentUser: () =>
        httpClient.post<ApiResponse<IRegisterUserResponse>>('/api/v1/users/current-user', {} as ICurrentUserRequest).then(res => res.data),

    register: (request: IRegisterUserRequest) =>
        httpClient.post<ApiResponse<IRegisterUserResponse>>('/api/v1/users/register', request).then(res => res.data),

    login: (request: ILoginUserRequest) =>
        httpClient.post<ApiResponse<IRegisterUserResponse>>('/api/v1/users/login', request).then(res => res.data),

    getSchools: () =>
        httpClient.post<ApiResponse<ISchoolItem[]>>('/api/v1/schools', {}).then(res => res.data),
};


