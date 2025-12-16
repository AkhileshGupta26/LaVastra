import api from "./api";

export const registerUser = (data) => {
    return api.post("/auth/register", data);
};

export const loginUser = (data) => {
    return api.post("/auth/login", data);
};

export const updateUserProfile = (data) => {
    return api.patch("/auth/update-profile", data);
};
