import { create } from 'zustand'
import { userApi } from "@/apis/userApi"
import { encryptPayload } from "@/services/crypto"
import { ISchoolItem } from "@/interface/ISchool"
import { IRegisterUserRequest } from "@/stores/models/auth/request/IRegisterUserRequest"
import { ILoginUserRequest } from "@/stores/models/auth/request/ILoginUserRequest"

export interface AppStateProps {
    email: string | null;
    fullName: string | null;
    phoneNumber: string | null;
    schoolName: string | null;
    schoolGrade: string | null;
    role: string | null;
    isLoading: boolean;
    schools: ISchoolItem[];
    isModal: boolean;
    modalMessage: string;
    isAuthenticated: boolean;
    
    // Getters / Computed
    isAdmin: boolean;
    isStudent: boolean;

    // Actions
    register: (request: IRegisterUserRequest) => Promise<void>;
    login: (request: ILoginUserRequest) => Promise<void>;
    getCurrentUser: () => Promise<void>;
    closeModal: () => void;
    logout: () => void;
    getSchools: () => Promise<void>;
}

export const useAppStore = create<AppStateProps>((set, get) => ({
    email: null,
    fullName: null,
    phoneNumber: null,
    schoolName: null,
    schoolGrade: null,
    role: null,
    schools: [],
    isLoading: false,
    isModal: false,
    modalMessage: "",
    isAuthenticated: false,
    isAdmin: false,
    isStudent: false,

    register: async (request: IRegisterUserRequest) => {
        set({ isLoading: true });
        try {
            const response = await userApi.register(request);
            if (!response.isError) {
                const responseData = response?.object;

                if (responseData?.role && responseData.role !== 'student') {
                    set({ 
                        modalMessage: "Tài khoản admin không thể đăng nhập tại đây. Vui lòng dùng trang quản trị.", 
                        isModal: true 
                    });
                    return;
                }

                const role = responseData?.role || 'student'
                set({
                    email: responseData?.email,
                    fullName: responseData?.fullName,
                    phoneNumber: responseData?.phoneNumber,
                    schoolName: responseData?.schoolName,
                    schoolGrade: responseData?.schoolGrade,
                    role,
                    isAdmin: role === 'admin',
                    isStudent: role === 'student',
                    isAuthenticated: true
                });
                localStorage.setItem('langspace_token', encryptPayload(responseData?.accessToken));
                window.location.href = '/';
            }
        } catch (error: any) {
            console.log(error.response?.data);
            set({
                modalMessage: error.response?.data?.error?.message || "Lỗi đăng ký",
                isModal: true
            });
        } finally {
            set({ isLoading: false });
        }
    },

    login: async (request: ILoginUserRequest) => {
        set({ isLoading: true });
        try {
            const response = await userApi.login({
                ...request,
                expected_role: 'student',
            });
            if (!response.isError) {
                const responseData = response?.object;
                const role = responseData?.role || 'student'
                set({
                    email: responseData?.email,
                    fullName: responseData?.fullName,
                    phoneNumber: responseData?.phoneNumber,
                    schoolName: responseData?.schoolName,
                    schoolGrade: responseData?.schoolGrade,
                    role,
                    isAdmin: role === 'admin',
                    isStudent: role === 'student',
                    isAuthenticated: true,
                    modalMessage: "Đăng nhập thành công!!",
                    isModal: true
                });
                localStorage.setItem('langspace_token', encryptPayload(responseData?.accessToken));
            }
        } catch (error: any) {
            console.log(error.response?.data);
            set({
                modalMessage: error.response?.data?.error?.message || "Sai tài khoản hoặc mật khẩu",
                isModal: true
            });
        } finally {
            set({ isLoading: false });
        }
    },

    getCurrentUser: async () => {
        set({ isLoading: true });
        try {
            const response = await userApi.getCurrentUser();
            if (!response.isError) {
                const responseData = response?.object;
                const role = responseData?.role || 'student'
                set({
                    email: responseData?.email,
                    fullName: responseData?.fullName,
                    phoneNumber: responseData?.phoneNumber,
                    schoolName: responseData?.schoolName,
                    schoolGrade: responseData?.schoolGrade,
                    role,
                    isAdmin: role === 'admin',
                    isStudent: role === 'student',
                    isAuthenticated: true
                });
            }
        } catch (error) {
            get().logout();
        } finally {
            set({ isLoading: false });
        }
    },

    closeModal: () => {
        set({ isModal: false, modalMessage: "" });
    },

    logout: () => {
        localStorage.removeItem('langspace_token');
        set({
            isAuthenticated: false,
            email: null,
            fullName: null,
            role: null,
            isAdmin: false,
            isStudent: false,
            isLoading: false
        });
        window.location.href = '/';
    },

    getSchools: async () => {
        set({ isLoading: true });
        try {
            const response = await userApi.getSchools();
            if (!response.isError && response?.object) {
                set({ schools: response.object });
            }
        } catch (error) {
            // Ignore error
        } finally {
            set({ isLoading: false });
        }
    }
}));

